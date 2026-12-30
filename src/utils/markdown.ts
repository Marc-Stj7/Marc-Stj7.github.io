/** Analyseur Markdown minimal et sûr : il produit un arbre, jamais du HTML. */

export type Inline =
  | { t: 'text'; v: string }
  | { t: 'code'; v: string }
  | { t: 'strong'; c: Inline[] }
  | { t: 'em'; c: Inline[] }
  | { t: 'link'; href: string; c: Inline[] };

export interface ListNode { ordered: boolean; c: Inline[]; children: ListNode[] }

export type Block =
  | { t: 'heading'; level: 1 | 2 | 3 | 4; id: string; c: Inline[] }
  | { t: 'p'; c: Inline[] }
  | { t: 'quote'; c: Inline[] }
  | { t: 'list'; ordered: boolean; items: ListNode[] }
  | { t: 'code'; lang: string; v: string }
  | { t: 'table'; head: Inline[][]; rows: Inline[][][] }
  | { t: 'hr' };

const INLINE = /(`[^`]+`)|(\*\*[^*]+\*\*)|(!?\[[^\]]+\]\([^)\s]+\))|(\*[^*\s][^*]*\*)/;

export function parseInline(source: string): Inline[] {
  const out: Inline[] = [];
  let rest = source;
  while (rest) {
    const m = INLINE.exec(rest);
    if (!m) { out.push({ t: 'text', v: rest }); break; }
    if (m.index > 0) out.push({ t: 'text', v: rest.slice(0, m.index) });
    const token = m[0];
    if (m[1]) out.push({ t: 'code', v: token.slice(1, -1) });
    else if (m[2]) out.push({ t: 'strong', c: parseInline(token.slice(2, -2)) });
    else if (m[3]) {
      const close = token.indexOf('](');
      // Les images ne sont pas reprises : leur description les remplace.
      if (token.startsWith('!')) out.push({ t: 'em', c: [{ t: 'text', v: `Image : ${token.slice(2, close)}` }] });
      else out.push({ t: 'link', href: token.slice(close + 2, -1), c: parseInline(token.slice(1, close)) });
    } else out.push({ t: 'em', c: parseInline(token.slice(1, -1)) });
    rest = rest.slice(m.index + token.length);
  }
  return out;
}

export const plainText = (nodes: Inline[]): string =>
  nodes.map((n) => (n.t === 'text' || n.t === 'code' ? n.v : plainText(n.c))).join('');

export function slugify(text: string): string {
  return text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'section';
}

export type LinkTarget = { type: 'external'; url: string } | { type: 'doc'; file: string } | { type: 'none' };

/** Seuls https et les fichiers .md sont suivis ; d'un chemin relatif, seul le nom du fichier est gardé. Tout le reste (javascript:, data:, chemins) devient du texte. */
export function classifyLink(href: string): LinkTarget {
  if (/^https:\/\/[^\s]+$/i.test(href)) return { type: 'external', url: href };
  const file = /^(?:[A-Za-z0-9._-]+\/)*([A-Za-z0-9._-]+\.md)(?:#.*)?$/.exec(href);
  if (file?.[1]) return { type: 'doc', file: file[1] };
  return { type: 'none' };
}

const TABLE_SEPARATOR = /^\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)*\|?\s*$/;
const LIST_ITEM = /^(\s*)([-*]|\d+\.)\s+(.*)$/;

const splitRow = (line: string): string[] => line.trim().replace(/^\||\|$/g, '').split(/(?<!\\)\|/).map((c) => c.trim().replace(/\\\|/g, '|'));

function isBlockStart(line: string, next: string | undefined): boolean {
  return /^\s*```/.test(line) || /^#{1,6}\s/.test(line) || /^---+\s*$/.test(line) || /^>/.test(line) || LIST_ITEM.test(line)
    || (line.trimStart().startsWith('|') && next !== undefined && TABLE_SEPARATOR.test(next));
}

export function parseMarkdown(source: string): Block[] {
  const lines = source.replace(/\r\n?/g, '\n').split('\n');
  const blocks: Block[] = [];
  const seen = new Map<string, number>();
  let i = 0;

  while (i < lines.length) {
    const line = lines[i] ?? '';
    if (!line.trim()) { i++; continue; }

    const fence = /^(\s*)```\s*([\w-]*)/.exec(line);
    if (fence) {
      const indent = (fence[1] ?? '').length;
      const body: string[] = [];
      i++;
      while (i < lines.length && !/^\s*```\s*$/.test(lines[i] ?? '')) { body.push((lines[i] ?? '').slice(Math.min(indent, (lines[i] ?? '').length - (lines[i] ?? '').trimStart().length))); i++; }
      i++;
      blocks.push({ t: 'code', lang: fence[2] ?? '', v: body.join('\n') });
      continue;
    }

    const heading = /^(#{1,6})\s+(.*?)\s*#*\s*$/.exec(line);
    if (heading) {
      const c = parseInline(heading[2] ?? '');
      const base = slugify(plainText(c));
      const n = seen.get(base) ?? 0;
      seen.set(base, n + 1);
      blocks.push({ t: 'heading', level: Math.min((heading[1] ?? '#').length, 4) as 1 | 2 | 3 | 4, id: n ? `${base}-${n}` : base, c });
      i++;
      continue;
    }

    if (/^---+\s*$/.test(line)) { blocks.push({ t: 'hr' }); i++; continue; }

    if (line.startsWith('>')) {
      const body: string[] = [];
      while (i < lines.length && (lines[i] ?? '').startsWith('>')) { body.push((lines[i] ?? '').replace(/^>\s?/, '')); i++; }
      blocks.push({ t: 'quote', c: parseInline(body.map((l, n) => (n > 0 && l.startsWith('**') ? '\n' : ' ') + l).join('').trim()) });
      continue;
    }

    if (line.trimStart().startsWith('|') && TABLE_SEPARATOR.test(lines[i + 1] ?? '')) {
      const head = splitRow(line).map(parseInline);
      const rows: Inline[][][] = [];
      i += 2;
      while (i < lines.length && (lines[i] ?? '').trimStart().startsWith('|')) { rows.push(splitRow(lines[i] ?? '').map(parseInline)); i++; }
      blocks.push({ t: 'table', head, rows });
      continue;
    }

    if (LIST_ITEM.test(line)) {
      const root: ListNode[] = [];
      // Un niveau par retrait croissant : un item plus décalé que le précédent devient son enfant.
      const levels: { indent: number; items: ListNode[] }[] = [];
      let last: ListNode | null = null;
      while (i < lines.length) {
        const current = lines[i] ?? '';
        const m = LIST_ITEM.exec(current);
        if (m) {
          const indent = (m[1] ?? '').length;
          const top = levels.at(-1);
          if (!top || !last) levels.push({ indent, items: root });
          else if (indent > top.indent) levels.push({ indent, items: last.children });
          else while (levels.length > 1 && indent < (levels.at(-1)?.indent ?? 0)) levels.pop();
          const node: ListNode = { ordered: /\d/.test(m[2] ?? ''), c: parseInline(m[3] ?? ''), children: [] };
          (levels.at(-1)?.items ?? root).push(node);
          last = node;
          i++;
        } else if (current.trim() && /^\s+\S/.test(current) && !/^\s*```/.test(current) && last) {
          last.c.push({ t: 'text', v: ` ${current.trim()}` });
          i++;
        } else break;
      }
      blocks.push({ t: 'list', ordered: root[0]?.ordered ?? false, items: root });
      continue;
    }

    const body: string[] = [];
    while (i < lines.length && (lines[i] ?? '').trim() && (body.length === 0 || !isBlockStart(lines[i] ?? '', lines[i + 1]))) { body.push((lines[i] ?? '').trim()); i++; }
    blocks.push({ t: 'p', c: parseInline(body.join(' ')) });
  }
  return blocks;
}

export const headingsOf = (blocks: Block[]): { id: string; level: number; text: string }[] =>
  blocks.flatMap((b) => (b.t === 'heading' && (b.level === 2 || b.level === 3) ? [{ id: b.id, level: b.level, text: plainText(b.c) }] : []));
