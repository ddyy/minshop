import type { D1Database } from '@cloudflare/workers-types';
import { collectionPath, type Category } from '../categories/db';

const leagues = ['premier-league', 'la-liga', 'serie-a', 'bundesliga', 'ligue-1'];

// The caller supplies the visible tree only. Keep the original root links for other stores.
export function homeSections(categories: Category[]) {
  const root = categories.find(c => c.parent_id === null && c.slug === 'football-leagues');
  const national = categories.find(c => c.parent_id === null && c.slug === 'national-teams');
  const divisions = root ? leagues.flatMap(slug =>
    categories.filter(c => c.parent_id === root.id && c.slug === slug)) : [];
  return [ ...(national ? [national] : []), ...divisions,
    ...categories.filter(c => c.parent_id === null && c !== national && (c !== root || !divisions.length)) ];
}

// Same active memberships as collection pages. UNION deduplicates products linked to
// both a club and its league, or through both legacy and primary assignments.
export const homeCountSql = `WITH RECURSIVE sub(root,id) AS (
  SELECT value,value FROM json_each(?)
  UNION SELECT sub.root,c.id FROM sub JOIN categories c ON c.parent_id=sub.id WHERE c.enabled=1
), members(root,id) AS (
  SELECT sub.root,p.id FROM sub JOIN products p ON p.catalog_category_id=sub.id
  UNION SELECT sub.root,pc.product_id FROM sub JOIN product_categories pc ON pc.category_id=sub.id
)
SELECT m.root,COUNT(*) AS total FROM members m JOIN products p ON p.id=m.id
WHERE p.active=1 GROUP BY m.root`;

// Cache only resolved public counts, never request-bound promises or localized text.
const snapshots = new WeakMap<D1Database, { key: string; until: number; totals: Map<number, number> }>();

export async function homeCards(db: D1Database, categories: Category[], title: (c: Category) => string) {
  const sections = homeSections(categories);
  if (!sections.length) return [];
  const key = JSON.stringify(categories.map(c => [c.id, c.parent_id, c.slug]));
  const previous = snapshots.get(db);
  let totals = previous?.key === key && previous.until > Date.now() ? previous.totals : null;
  if (!totals) {
    const counts = await db.prepare(homeCountSql).bind(JSON.stringify(sections.map(c => c.id)))
      .all<{ root: number; total: number }>();
    totals = new Map(counts.results.map(row => [row.root, row.total]));
    snapshots.set(db, { key, until: Date.now() + 60_000, totals });
  }
  return sections.flatMap(c => {
    const total = totals.get(c.id);
    return total ? [{ href: collectionPath(c.slug), text: title(c), slug: c.slug, total }] : [];
  });
}
