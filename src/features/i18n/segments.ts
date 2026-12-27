import punctuation from './pilotPunctuation.json' with { type: 'json' };
import { dictionary, signature, type Target } from './lexicon.ts';
export const boundary = '⟪inline⟫';
// Size labels are standalone tokens. ASCII word boundaries split München and Italian elisions.
const protectedParts =
  /⟪inline⟫|https?:\/\/[^\s<>"'⟪]+|\{[^{}]*\}|&(?:#?\w+);|\b(?:FXFSource|WhatsApp|USD|EUR|BRL|MOQ|[A-Z]+-?\d+[A-Z0-9-]*)\b|(?<![\p{L}\p{M}\p{N}_])(?!L['’]\p{L})\d?X{0,4}[SML](?![\p{L}\p{M}\p{N}_])|[\p{N}$€£¥%]+(?:[.,/:–-][\p{N}]+)*|[|*\[\]`#<>]/gu;
export function mask(text: string) {
  const parts: string[] = [];
  const masked = text.replace(protectedParts, (v) => '⟦' + (parts.push(v) - 1) + '⟧');
  return {
    masked,
    parts,
    restore(answer: string) {
      if (
        !answer.trim() ||
        answer.length > text.length * 5 + 100 ||
        /[<>]|https?:|www\.|javascript:|\bon\w+\s*=|[\u0000-\u0008]/i.test(answer)
      )
        throw Error('unsafe');
      let index = 0;
      const output = answer.replace(/⟦(\d+)⟧/gu, (_, i) => {
        if (+i !== index || index >= parts.length) throw Error('placeholder');
        return parts[index++];
      });
      if (
        index !== parts.length ||
        JSON.stringify(output.match(protectedParts)) !== JSON.stringify(text.match(protectedParts))
      )
        throw Error('facts');
      return output;
    },
  };
}
// A team link moves as a single unit. Keep the original anchor in the DOM,
// so no model output ever supplies element names, attributes or URLs.
export function paragraphMask(text: string, anchors: number[] = [], labels: Record<string, string> = {}) {
  const parts = text.split(boundary);
  // Keep a catalog season prefix out of model output. Only match standalone
  // short catalog lines. Exclude punctuation-delimited prose and rich-text groups.
  const title =
    !anchors.length &&
    !text.includes(boundary) &&
    /^((?:19|20)\d{2}(?:\/\d{2})?) ([\p{Lu}][\p{L}0-9 '’&-]{1,156})$/u.exec(text);
  if (title) {
    const body = mask(title[2]);
    return {
      ...body,
      team: null,
      restore(answer: string) {
        if (/[⟦⟧]/u.test(answer.replace(/⟦\d+⟧/g, ''))) throw Error('placeholder-extra');
        const value = body.restore(answer).trim();
        if (!/\p{L}/u.test(value)) throw Error('unsafe');
        return title[1] + ' ' + value;
      },
    };
  }
  const plain = mask(text);
  if (
    parts.length !== 3 ||
    anchors.length !== 1 ||
    anchors[0] !== 1 ||
    !/^The (?:19|20)\d\d(?:\/\d\d)?$/i.test(parts[0]) ||
    !/^[\p{L} .'-]{1,70}$/u.test(parts[1]) ||
    /\{(?:TEAM|YEAR)\}/.test(text)
  )
    return { ...plain, team: null };
  const team = parts[1];
  const season = parts[0].slice(4);
  const tail = mask(parts[2]);
  return {
    masked: 'The {YEAR} {TEAM} ' + tail.masked,
    parts: tail.parts,
    team,
    restore(answer: string) {
      for (const token of ['YEAR', 'TEAM']) {
        const count = answer.split('{' + token + '}').length - 1;
        if (count !== 1)
          throw Error('placeholder-' + token.toLowerCase() + (count === 0 ? '-missing' : '-duplicate'));
      }
      if (answer.includes(boundary)) throw Error('placeholder-boundary');
      const name = Object.hasOwn(labels, team) ? labels[team] : team;
      if (/[\uE000\uE001]/u.test(text + answer)) throw Error('placeholder-reserved');
      const insert = (v: string) =>
        v.replace(/(\p{L})?\{YEAR\}(\p{L})?/u, (_, a, b) => (a ? a + ' ' : '') + season + (b ? ' ' + b : ''));
      // Check every other protected token in the original order.
      const restored = tail.restore(answer.replace('{YEAR}', '\uE000').replace('{TEAM}', '\uE001'));
      const [left, right] = restored.replace('\uE000', '{YEAR}').split('\uE001');
      if (!left.trim()) throw Error('placeholder-empty-left');
      if (!right.trim()) throw Error('placeholder-empty-right');
      if (/[⟦⟧]/.test(restored)) throw Error('placeholder-extra');
      return [insert(left).trim(), name, insert(right).trim()].join(boundary);
    },
  };
}
// The rewriter exposes encoded source text. Decode these display symbols once
// and keep the default HTMLRewriter escaping for all translated text.
export function displayText(text: string) {
  return text.replaceAll('&larr;', '←').replaceAll('&copy;', '©').replaceAll('&amp;', '&');
}

// Only normalize machine copy where the English colour term actually occurs.
export function kitTerms(code: Target, source: string, translated: string) {
  if (code !== 'nl' || !/\btonal effect\b/i.test(source) || /https?:\/\//i.test(source)) return translated;
  return translated.replace(/\bhet tonal effect\b/g, 'het spel van kleurtinten');
}

export function inlineText(buffer: string, translated: string, followsTeam: boolean) {
  // A Dutch compound such as Argentinië-uitshirt spans the team link.
  const text = followsTeam && /^-\p{L}/u.test(translated) ? buffer.trimStart() : buffer;
  return text.replace(buffer.trim(), () => displayText(translated));
}

export interface Snapshot {
  faq?: string[][];
  anchors?: Record<string, number[]>;
  groups?: { start: number; key: string }[];
  contexts?: Record<string, string>;
  title: string;
  seo: string;
  meta: string;
  segments: string[];
  message: string;
  missingAlt: boolean;
  links: string[];
}
export function plan(snapshot: Snapshot, code: Target, previous: Record<string, string> = {}) {
  const labels: Record<string, string> = Object.create(null);
  const known = dictionary(code);
  const todo: string[] = [];
  for (const key of new Set([
    snapshot.title,
    snapshot.seo,
    snapshot.meta,
    snapshot.message,
    ...snapshot.segments,
  ])) {
    if (!key) continue;
    if (Object.hasOwn(known, key)) labels[key] = known[key];
    else if (Object.hasOwn(previous, key)) labels[key] = previous[key];
    else if (!/[A-Za-z]/.test(mask(key).masked)) labels[key] = key;
    else todo.push(key);
  }
  return { todo, labels };
}
// Match garment phrases, not words such as "extérieur" in a seam description.
const awayGarment: Partial<Record<Target, RegExp>> = {
  es: /camiseta (?:de )?visitante\b/i,
  pt: /camisa (?:de )?visitante\b/i,
  fr: /maillot(?: supporter)? extérieur\b/i,
  it: /maglia da trasferta\b/i,
  de: /auswärts-?(?:fan)?trikot/i,
  nl: /uitshirt\b/i,
  pl: /koszulk\p{L}* wyjazdow/iu,
};

// Review only visible copy. Product slugs and URLs are deliberately English.
export function fieldWarnings(code: Target, src: string, dest: string) {
  const warnings: string[] = [];
  const visible = (s: string) => s.replace(/https?:\/\/\S+/gi, '');
  const original = visible(src);
  const value = visible(dest);
  if (/\bthird (?:player |fan |long sleeve )?(?:jersey|shirt|kit|shorts)\b/i.test(original) &&
      !/\baway\b/i.test(original) && awayGarment[code]?.test(value))
    warnings.push('third-as-away');
  if (/(?:19|20)\d{2}(?:\/\d\d)?[\p{L}]/u.test(value) && !/(?:19|20)\d{2}(?:\/\d\d)?[\p{L}]/u.test(original))
    warnings.push('year-spacing');
  if (code === 'de' || code === 'nl' || code === 'pl') {
    for (const name of ['France', 'Brazil', 'Germany']) {
      const team = new RegExp('\\b' + name + '\\b');
      if (team.test(original) && team.test(value)) {
        warnings.push('team-language');
        break;
      }
    }
  }
  // Multiword descriptions only. Single colours, brands and model codes are ambiguous.
  const phrase = /\b(?:navy gold button collar|navy blue horizontal stripe|white gold tricolor edge|dark graphic gold script|royal blue peach|half-zip training set|long sleeve goalkeeper|kids navy gold|home player jersey|away fan jersey)\b/gi;
  const retained = new Set(value.toLowerCase().match(phrase));
  if (original.toLowerCase().match(phrase)?.some((v) => retained.has(v))) warnings.push('mixed-copy');
  for (const mark of original.match(/\b(?:Jumpman|Swoosh|FedEx|DHL|DDP|WhatsApp|FXFSource)\b/g) ?? []) {
    if (!value.toLowerCase().includes(mark.toLowerCase())) warnings.push('brand');
  }
  if (original.includes('DDP') && /\bmost\b/i.test(original) &&
      !(code === 'pl' && /większoś(?:ć|ci|cią)/i.test(value)) &&
      !/mayor[ií]a|maioria|plupart|معظم|غالبية|meisten|maggior parte|meeste|größte Teil/i.test(value))
    warnings.push('delivery-scope');
  return warnings;
}
export function review(s: Snapshot, code: Target, labels: Record<string, string>) {
  const issues = new Set<string>();
  const all = [s.title, s.seo, s.meta, s.message, ...s.segments];
  if (!s.segments.length || all.some((k) => !k || !Object.hasOwn(labels, k) || !labels[k].trim()))
    issues.add('incomplete');
  if (s.missingAlt) issues.add('alt');
  if (!signature[code].test(all.map((k) => labels[k]).join(' '))) issues.add('language');
  const known = dictionary(code);
  const seen = new Map<string, string>();
  const sources = new Set(all);
  for (const src of all) {
    const dest = labels[src] || '';
    for (const warning of fieldWarnings(code, src, dest)) issues.add(warning);
    if (Object.hasOwn(known, src) && known[src] !== dest)
      issues.add(src.includes('WhatsApp') ? 'inquiry' : 'terminology');
    if (code === 'nl' && /\btonal effect\b/i.test(dest)) issues.add('terminology');
    if (code === 'ar') {
      if (/\bEU\b/.test(src) && !/(?:\bEU\b|الاتحاد\s+الأوروبي)/u.test(dest)) issues.add('facts');
      if (src === s.title && dest.includes('لجمهور المشجعين')) issues.add('title');
    }
    if (s.title && src.includes('\nProduct: ' + s.title + '\nProduct URL: ') &&
        !dest.split('\n').some(line => line.endsWith(': ' + labels[s.title]))) issues.add('inquiry-title');
    if (src.includes('WhatsApp') && /sobre WhatsApp|about WhatsApp/i.test(dest)) issues.add('inquiry');
    if (src.includes(boundary)) {
      if (/(?:19|20)\d{2}\p{L}/u.test(dest) && !/(?:19|20)\d{2}\p{L}/u.test(src)) issues.add('year-spacing');
      const chunks = dest.split(boundary);
      if (code === 'es' && /^(La|El)\s+\d{4}$/i.test(chunks[0].trim())) issues.add('sentence');
      for (const idx of s.anchors?.[src] ?? []) {
        const name = src.split(boundary)[idx];
        const translated = chunks[idx]?.trim();
        if (!translated || translated !== (labels[name] || name)) issues.add('anchor');
      }
      if (chunks.some((t) => !t.trim()) || chunks.length !== src.split(boundary).length)
        issues.add('sentence');
      src.split(boundary).forEach((t, i) => {
        if (Object.hasOwn(known, t) && known[t] !== chunks[i]?.trim()) issues.add('terminology');
      });
    }
    if (src.length > 70 && dest.length < src.length * 0.35) issues.add('truncated');
    if (src === s.title && /jersey/i.test(src) && /\bjersey\b/i.test(dest)) issues.add('title');

    // Related product cards can contain the same name in a decoded attribute
    // and an encoded text node. Only coalesce literal twins with identical copy.
    const plain = src.replaceAll('&#39;', "'");
    const identity = plain !== src && sources.has(plain) && Object.hasOwn(labels, plain) &&
      labels[plain] === dest ? plain : src;
    const pair = (punctuation as Record<string, Record<string, string>>)[code];
    const checked = pair && Object.hasOwn(pair, src) && pair[src] === dest
      ? src.replaceAll('&#39;', '').replaceAll('Supply &amp; Quality', 'Supply Quality')
      : identity;
    if (
      JSON.stringify(dest.match(protectedParts)?.filter((v) => v !== boundary) ?? []) !==
      JSON.stringify(
        (Object.hasOwn(known, src) && known[src] === dest ? src.replaceAll('&amp;', '') : checked)
          .match(protectedParts)
          ?.filter((v) => v !== boundary) ?? [],
      )
    )
      issues.add('facts');
    if (
      src === dest &&
      /\b(the|your|order|jerseys?|shirts?|with|shipping|wholesale|available|sizes?|training set|half-zip|home kit|away kit|shorts)\b/i.test(dest)
    )
      issues.add('english');
    if (/<script|javascript:|\bon\w+\s*=/i.test(dest)) issues.add('unsafe');
    if (src.length > 55 && seen.has(dest) && seen.get(dest) !== identity) issues.add('duplicate');
    seen.set(dest, identity);
  }
  return [...issues];
}
// Work on rendered text only. Tags, Markdown delimiters and href/src never go to the model.
export async function snapshot(res: Response, linkOrigin?: string): Promise<Snapshot> {
  if (res.status !== 200 || !res.headers.get('content-type')?.includes('text/html')) throw Error('source');
  const result: Snapshot = {
    title: '',
    seo: '',
    meta: '',
    segments: [],
    message: 'Please send a wholesale quote for this item.',
    missingAlt: false,
    links: [],
  };
  let avatar = 0,
    labeledThumbnail = 0,
    skip = 0,
    buf = '',
    h1 = false;
  const contexts: Record<string, string> = Object.create(null);
  result.contexts = contexts;
  let scope = '';
  const add = (v: string | null, context = '') => {
    const k = v?.trim();
    if (k) contexts[k] = Object.hasOwn(contexts, k) && contexts[k] !== context ? '' : context;
    if (v?.trim() && /[A-Za-z]/.test(v)) result.segments.push(v.trim());
  };
  let index = 0;
  const anchors: Record<string, number[]> = (result.anchors = Object.create(null));
  let teamLink = 0;
  const groups: NonNullable<Snapshot['groups']> = (result.groups = []);
  let block: { links: number[]; start: number; nodes: string[]; scope: string } | undefined;
  let faqPart: string[] | undefined;
  await new HTMLRewriter()
    .on('#home-faq-title, #faq details', {
      element(el) {
        faqPart = [];
        (result.faq ??= []).push(faqPart);
        el.onEndTag(() => { faqPart = undefined; });
      },
    })
    .on('p,.markdown-content li', {
      element(e) {
        if (skip || block || scope === 'header' || scope === 'footer' || scope === 'privacy') return;
        const item = { links: [] as number[], start: index, nodes: [] as string[], scope };
        block = item;
        e.onEndTag(() => {
          block = undefined;
          const key = item.nodes.join(boundary);
          if (
            item.nodes.length > 1 &&
            item.nodes.every((x) => /[a-z]/i.test(x)) &&
            /[a-z]/i.test(key) &&
            key.length <= 4500
          ) {
            groups.push({ start: item.start, key });
            if (item.links.length) anchors[key] = item.links;
            add(key);
          } else for (const node of item.nodes) add(node, item.scope);
        });
      },
    })
    .on('script,style,svg,template,noscript', {
      element(e) {
        skip++;
        e.onEndTag(() => {
          skip--;
        });
      },
    })
    .on('header.sticky,footer,[data-consent-panel],.product-detail-section-copy,.quote-note,table', {
      element(e) {
        const old = scope;
        scope = e.hasAttribute('data-consent-panel')
          ? 'privacy'
          : e.tagName === 'div'
            ? e.getAttribute('class')?.includes('quote-note')
              ? 'quote'
              : 'terms'
            : e.tagName;
        e.onEndTag(() => {
          scope = old;
        });
      },
    })
    .on('title', {
      text(t) {
        result.seo += t.text;
      },
    })
    .on('h1', {
      element(e) {
        h1 = true;
        e.onEndTag(() => {
          h1 = false;
        });
      },
    })
    .on('meta[name="description"]', {
      element(e) {
        result.meta = e.getAttribute('content') || '';
      },
    })
    .on('a[href]', {
      element(e) {
        const href = e.getAttribute('href')!;
        if (href.includes('/collections/')) {
          teamLink++;
          e.onEndTag(() => {
            teamLink--;
          });
        }
        if (href.startsWith('/')) result.links.push(href);
        else if (linkOrigin && href.startsWith(linkOrigin + '/')) result.links.push(href.slice(linkOrigin.length));
        if (href.startsWith('https://wa.me/')) add(new URL(href).searchParams.get('text'));
      },
    })
    // Repeated thumbnails use their parent control's accessible name.
    .on('a[href^="#pi-"][aria-label],button[data-preview-index][aria-label]', {
      element(e) {
        if (!e.getAttribute('aria-label')?.trim()) return;
        labeledThumbnail++;
        e.onEndTag(() => {
          labeledThumbnail--;
        });
      },
    })
    .on('span.review-avatar', {
      element(e) {
        avatar++;
        e.onEndTag(() => {
          avatar--;
        });
      },
    })
    .on('img', {
      element(e) {
        const alt = e.getAttribute('alt');
        if (
          alt === null ||
          (!avatar && !labeledThumbnail && !alt.trim() && e.getAttribute('src')?.includes('/images/'))
        )
          result.missingAlt = true;
        add(alt);
      },
    })
    .on('[aria-label],[placeholder],[title]', {
      element(e) {
        for (const k of ['aria-label', 'placeholder', 'title'])
          add(e.getAttribute(k), scope ? scope + '-' + k : '');
      },
    })
    .on('body', {
      text(t) {
        if (skip) return;
        buf += t.text;
        if (t.lastInTextNode) {
          if (h1) result.title += buf;
          else if (buf.trim()) {
            faqPart?.push(buf.trim());
            if (buf.includes(boundary)) throw Error('reserved marker');
            if (block) {
              if (teamLink) block.links.push(block.nodes.length);
              block.nodes.push(buf.trim());
            } else add(buf, scope);
            index++;
          }
          buf = '';
        }
      },
    })
    .transform(res)
    .arrayBuffer();
  result.title = result.title.trim();
  result.seo = result.seo.trim();
  result.segments = [...new Set(result.segments)];
  if (JSON.stringify(result).length > 150000) throw Error('oversize');
  return result;
}
