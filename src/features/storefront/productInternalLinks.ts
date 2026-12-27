import type { D1Database } from '@cloudflare/workers-types';
import { VISIBLE_CATEGORIES, collectionPath, type Category } from '../categories/db';
import { englishCategoryText } from '../categories/translationCopy';
import type { Product } from '../products/db';
import { productDetailPath } from '../products/slug';
import type { ContextualProductLink } from '../products/contextualLinks';

interface ZipLink {
  path: string;
  anchor: string;
}

interface RankedProduct extends Product {
  position: number;
  contextual_title: string | null;
  contextual_alias: string | null;
  requested_slugs: string;
}

const catalogPathPattern = /^\/(products|collections)\/([a-z0-9]+(?:-[a-z0-9]+)*)\/?$/u;
const productPrefix = '/products/';

function readZipLinks(json: string | null | undefined, origin: string): ZipLink[] {
  let values: unknown;
  try { values = JSON.parse(json ?? 'null'); } catch { return []; }
  if (!Array.isArray(values)) return [];
  return values.slice(0, 30).flatMap(value => {
    const { href, anchor } = value ?? {};
    if (typeof href !== 'string' || !href.startsWith('/') || href.startsWith('//') ||
      /[\s\\%?#]/u.test(href) || typeof anchor !== 'string') return [];
    const url = new URL(href, origin);
    const match = href.match(catalogPathPattern);
    if (url.origin !== origin || !match) return [];
    return [{ path: match[1] === 'products' ? productDetailPath(match[2]) : collectionPath(match[2]), anchor }];
  });
}

export function indexableLinkCategory(category: Category): boolean {
  return category.robots_index !== 0 && Boolean(englishCategoryText(category.name));
}

// Reject clear mismatches when falling back to same-team, nearby-season links.
// This uses the saved type as a read-only signal and creates no new taxonomy.
const comparableType = (column: 'source_types.type_key' | 'candidate_types.type_key') => `CASE
  WHEN instr(${column},'windbreaker')>0 OR instr(${column},'jacket')>0 OR ${column}='outerwear' THEN 'outerwear'
  WHEN instr(${column},'jersey')>0 THEN 'jersey'
  WHEN instr(${column},'vest')>0 THEN 'vest'
  WHEN instr(${column},'crop top')>0 THEN 'crop top'
  WHEN instr(${column},'shirt')>0 THEN 'shirt'
  END`;

// Materialize reused expressions so SQLite does not expand the ranking and
// normalized-name checks for each window, predicate and related link.
// Match against checked-in catalog fields only. Generic version tags such as
// Replica and Fan Version give no evidence that two designs are in a series.
const rankedProducts = `WITH RECURSIVE ${VISIBLE_CATEGORIES},
  source_types AS (
    SELECT id,catalog_category_id,release_year,product_tags,sleeve_type,lower(trim(coalesce(team,''))) AS team_key,
      lower(trim(coalesce(product_type,''))) AS type_key
    FROM products WHERE id=?1 AND active=1
  ),
  source AS MATERIALIZED (SELECT *,${comparableType('source_types.type_key')} AS kind FROM source_types),
  candidate_types AS MATERIALIZED (
    SELECT id,slug,created_at,team,release_year,catalog_category_id,product_tags,sleeve_type,
      lower(trim(coalesce(product_type,''))) AS type_key
    FROM products WHERE active=1 AND id<>?1 AND public_id IS NOT NULL
      AND slug<>'' AND slug NOT GLOB '*[^a-z0-9-]*'
      AND slug NOT LIKE '-%' AND slug NOT LIKE '%-' AND slug NOT LIKE '%--%'
  ),
  candidates AS (SELECT *,${comparableType('candidate_types.type_key')} AS kind FROM candidate_types),
  source_categories AS (
    SELECT catalog_category_id AS id FROM source
    UNION SELECT category_id FROM product_categories WHERE product_id=?1
  ),
  public_source_categories AS (
    SELECT id FROM source_categories WHERE id IN (SELECT id FROM visible)
  ),
  category_family AS (
    SELECT id FROM public_source_categories
    UNION
    SELECT candidate.id FROM categories candidate
    JOIN categories assigned ON candidate.parent_id=assigned.parent_id
    WHERE assigned.id IN (SELECT id FROM public_source_categories)
      AND candidate.id IN (SELECT id FROM visible)
  ),
  source_series AS (
    SELECT lower(trim(j.value)) AS name FROM source,
      json_each(CASE WHEN json_valid(source.product_tags) THEN source.product_tags ELSE '[]' END) j
    WHERE j.type='text' AND (lower(j.value) LIKE '% series%' OR lower(j.value) LIKE '% collection%'
      OR lower(j.value) LIKE '% anniversary%' OR lower(j.value) LIKE '% edition%' OR lower(j.value) LIKE '% pattern%')
    AND lower(trim(j.value)) NOT IN ('special edition','limited edition','anniversary edition')
  ),
  matches AS MATERIALIZED (
    SELECT p.id,p.slug,p.created_at,
      (s.team_key<>'' AND lower(trim(coalesce(p.team,'')))=s.team_key) AS same_team,
      (s.type_key<>'' AND p.type_key=s.type_key) AS same_type,
      (s.type_key='' OR p.type_key='') AS unknown_type,
      (s.kind IS NULL OR p.kind IS NULL OR p.kind=s.kind) AS compatible_type,
      (trim(coalesce(s.sleeve_type,''))<>'' AND trim(p.sleeve_type)=trim(s.sleeve_type) COLLATE NOCASE) AS same_sleeve,
      coalesce(abs(s.release_year-p.release_year),999) AS year_distance,
      CASE WHEN p.catalog_category_id=s.catalog_category_id
          AND p.catalog_category_id IN (SELECT id FROM public_source_categories) THEN 2
        WHEN p.catalog_category_id IN (SELECT id FROM category_family) OR EXISTS (
          SELECT 1 FROM product_categories pc WHERE pc.product_id=p.id
            AND pc.category_id IN (SELECT id FROM category_family)) THEN 1 ELSE 0 END AS category_match,
      CASE WHEN EXISTS (SELECT 1 FROM source_series) THEN EXISTS (
        SELECT 1 FROM json_each(CASE WHEN json_valid(p.product_tags) THEN p.product_tags ELSE '[]' END) j
        WHERE j.type='text' AND lower(trim(j.value)) IN (SELECT name FROM source_series)) ELSE 0 END AS same_series
    FROM candidates p CROSS JOIN source s
    -- Every positive rank requires either the same team or a category match.
    -- Filter before computing series, garment compatibility and window ranks.
    WHERE (s.team_key<>'' AND lower(trim(coalesce(p.team,'')))=s.team_key)
      OR p.catalog_category_id IN (SELECT id FROM category_family)
      OR p.id IN (SELECT product_id FROM product_categories WHERE category_id IN (SELECT id FROM category_family))
  ),
  eligible AS (
    SELECT *, CASE
      WHEN same_team AND same_type THEN 5
      WHEN same_team AND compatible_type AND year_distance<=2 THEN 4
      WHEN category_match>0 AND same_type THEN 3
      WHEN same_series AND (same_team OR category_match>0) THEN 2
      WHEN same_team AND category_match>0 AND unknown_type THEN 1
      ELSE 0 END AS relevance
    FROM matches
  ),
  cohorts AS (
    SELECT *, row_number() OVER (
      PARTITION BY relevance ORDER BY CASE WHEN year_distance<=2 OR year_distance=999 THEN 0 ELSE 1 END, created_at DESC,id DESC
    ) AS newest
    FROM eligible WHERE relevance>0
  ),
  ranked AS (
    SELECT *, row_number() OVER (
      ORDER BY relevance DESC,
        CASE WHEN newest=1 AND (year_distance<=2 OR year_distance=999) THEN 0 ELSE 1 END,
        category_match DESC, year_distance, same_series DESC, same_sleeve DESC, abs(id-?1), id
    ) AS position
    FROM cohorts
  ),
  public_names AS MATERIALIZED (
    SELECT id, lower(trim(name)) AS title,
      lower(trim(CASE WHEN trim(name) GLOB '[12][09][0-9][0-9]* *'
        THEN substr(trim(name),instr(trim(name),' ')+1) ELSE name END)) AS alias
    FROM products WHERE active=1
  ),
  requested_products AS (
    SELECT p.id, j.value AS requested_slug FROM json_each(?2) j
    JOIN products p ON p.slug=j.value
    UNION ALL
    SELECT redirects.product_id, j.value FROM json_each(?2) j
    JOIN product_slug_redirects redirects ON redirects.old_slug=j.value
    WHERE NOT EXISTS (SELECT 1 FROM products current WHERE current.slug=j.value)
  )
  SELECT p.*,r.position,
    CASE WHEN NOT EXISTS (SELECT 1 FROM public_names other WHERE other.id<>p.id AND other.title=n.title)
      THEN p.name END AS contextual_title,
    CASE WHEN NOT EXISTS (SELECT 1 FROM public_names other WHERE other.id<>p.id AND (other.alias=n.alias OR other.title=n.alias))
      THEN n.alias END AS contextual_alias,
    (SELECT json_group_array(requested_slug) FROM requested_products WHERE id=r.id) AS requested_slugs
  FROM ranked r JOIN products p ON p.id=r.id JOIN public_names n ON n.id=r.id
  WHERE r.position<=4 OR r.id IN (SELECT id FROM requested_products)
  ORDER BY r.position`;

export async function loadProductInternalLinks(db: D1Database, productId: number, origin: string) {
  const row = await db.prepare(`SELECT CASE WHEN json_valid(source_json)
    THEN json_extract(source_json,'$.package.links') END AS links
    FROM ai_product_jobs WHERE product_id=? AND status='done'`).bind(productId).first<{ links: string | null }>();
  const zip = readZipLinks(row?.links, origin);
  const slugs = [...new Set(zip.filter(link => link.path.startsWith(productPrefix)).map(link => link.path.slice(productPrefix.length)))];
  const classificationSlugs = zip.filter(link => link.path.startsWith('/collections/')).map(link => link.path.slice('/collections/'.length, -1));
  const ranked = db.prepare(rankedProducts).bind(productId, JSON.stringify(slugs));
  const targetAliases = db.prepare(`SELECT r.slug AS old_slug, c.slug FROM category_slug_redirects r
    JOIN categories c ON c.id=r.category_id WHERE r.slug IN (SELECT value FROM json_each(?))`).bind(JSON.stringify(classificationSlugs));
  const [related, collectionAliases] = await Promise.all([
    ranked.all<RankedProduct>(),
    classificationSlugs.length ? targetAliases.all<{ old_slug: string; slug: string }>() : null,
  ]);
  const redirects = new Map(collectionAliases?.results.map(category => [collectionPath(category.old_slug), collectionPath(category.slug)]));
  for (const product of related.results) {
    const requested = JSON.parse(product.requested_slugs) as string[];
    for (const slug of requested) redirects.set(productDetailPath(slug), productDetailPath(product.slug));
  }
  return { products: related.results, zip: zip.map(link => ({ ...link, path: redirects.get(link.path) ?? link.path })) };
}

function phraseKey(value: string): string {
  return value.normalize('NFKC').toLowerCase().match(/[\p{L}\p{N}]+/gu)?.join(' ') ?? '';
}

function productPhrases(product: RankedProduct): string[] {
  // Preserve the qualifiers that separate similar designs, and use a
  // seasonless title only when it identifies one public product.
  const title = product.contextual_title?.trim() ?? '';
  const alias = product.contextual_alias ?? '';
  return [...new Set([title, ...(phraseKey(title) === phraseKey(alias) ? [] : [alias])])]
    .filter(phrase => phraseKey(phrase).split(' ').length >= 3 && phrase.length <= 180);
}

function collectionPhrases(category: Category): string[] {
  const name = englishCategoryText(category.name).trim();
  return category.slug === 'national-teams'
    ? [name, 'national team jerseys', 'national team kits', 'national team collection', 'national team collections', 'national team merchandise']
    : [name];
}

export function contextualProductLinks(
  data: Awaited<ReturnType<typeof loadProductInternalLinks>>,
  categories: Category[],
  origin: string,
): ContextualProductLink[] {
  const options = new Map<string, string[]>();
  const titles = new Map<string, string[]>();
  for (const product of data.products) options.set(productDetailPath(product.slug), productPhrases(product));
  for (const product of data.products) {
    if (product.contextual_title) titles.set(productDetailPath(product.slug), [product.contextual_title.trim()]);
  }
  for (const category of categories.filter(indexableLinkCategory)) {
    options.set(collectionPath(category.slug), collectionPhrases(category));
  }
  const links = new Map<string, string[]>();
  for (const hint of data.zip) {
    const phrases = options.get(hint.path);
    // The supplied anchor must identify the checked target. Do not turn an
    // arbitrary keyword or a label for a different product into a link.
    if (phrases?.some(phrase => phraseKey(phrase) === phraseKey(hint.anchor))) links.set(hint.path, phrases);
  }
  const automaticPaths = [...data.products.filter(product => product.position <= 4).map(product => productDetailPath(product.slug)),
    ...categories.filter(indexableLinkCategory).map(category => collectionPath(category.slug))];
  for (const path of automaticPaths) if (!links.has(path)) links.set(path, options.get(path)!);
  const owners = new Map<string, Set<string>>();
  for (const [path, phrases] of options) for (const phrase of phrases) {
    const key = phraseKey(phrase);
    if (!owners.has(key)) owners.set(key, new Set());
    owners.get(key)!.add(path);
  }
  return [...links].map(([path, phrases]) => ({
    href: new URL(path, origin).href,
    phrases: phrases.filter(phrase => phraseKey(phrase) && owners.get(phraseKey(phrase))?.size === 1),
    titles: titles.get(path),
  })).filter(link => link.phrases.length > 0);
}
