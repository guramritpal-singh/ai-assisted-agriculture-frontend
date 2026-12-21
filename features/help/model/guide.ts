/**
 * A help guide, read from the small Markdown subset its files use:
 *   # Title, an intro paragraph, then ## sections of ### topics, each with an anchor: ### Add a field {#add-field}
 *   paragraphs, numbered (1.) and bulleted (-) lists, notes (>), **bold** and *italic*.
 * A list item can carry its own anchor after its term, as the word list does: - **Sowing date** {#sowing-date}: ...
 */
export type Block =
  | { kind: 'p'; text: string }
  | { kind: 'note'; text: string }
  | { kind: 'ol' | 'ul'; items: Item[] };

export type Item = { id?: string; text: string };
export type Topic = { id: string; title: string; blocks: Block[] };
export type Section = { id: string; title: string; topics: Topic[] };
export type Guide = { title: string; intro: string; sections: Section[] };

/** The guides, one per role, in the order the Help page shows them. Anchors are unique across all of them. */
export const GUIDE_NAMES = ['farmer', 'expert', 'admin'] as const;
export type GuideName = (typeof GUIDE_NAMES)[number];
export type Guides = Partial<Record<GuideName, Guide>>;

/** The guide that holds an anchor, if any. */
export function guideOf(guides: Guides, id: string): GuideName | undefined {
  return GUIDE_NAMES.find((name) => {
    const g = guides[name];
    return g?.sections.some((s) => s.id === id || s.topics.some((t) => t.id === id || t.blocks.some(
      (b) => (b.kind === 'ol' || b.kind === 'ul') && b.items.some((i) => i.id === id))));
  });
}

const ANCHOR = /\s*\{#([a-z0-9-]+)\}/;

function heading(line: string, level: number) {
  const text = line.slice(level + 1).trim();
  const m = text.match(ANCHOR);
  const id = m?.[1] ?? text.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  return { id, title: text.replace(ANCHOR, '').trim() };
}

function item(text: string): Item {
  const m = text.match(ANCHOR);
  return m ? { id: m[1], text: text.replace(ANCHOR, '') } : { text };
}

export function parseGuide(source: string): Guide {
  const guide: Guide = { title: '', intro: '', sections: [] };
  let section: Section | undefined;
  let topic: Topic | undefined;
  let para: string[] = [];

  const blocks = () => topic?.blocks;
  const flush = () => {
    if (para.length === 0) return;
    const text = para.join(' ');
    if (blocks()) blocks()!.push({ kind: 'p', text });
    else guide.intro = guide.intro ? `${guide.intro} ${text}` : text;
    para = [];
  };
  const addItem = (kind: 'ol' | 'ul', text: string) => {
    const list = blocks();
    if (!list) return;
    const last = list[list.length - 1];
    if (last && last.kind === kind) last.items.push(item(text));
    else list.push({ kind, items: [item(text)] });
  };

  for (const raw of source.replace(/\r\n/g, '\n').split('\n')) {
    const line = raw.trim();
    if (line === '') { flush(); continue; }
    if (line.startsWith('### ')) {
      flush();
      topic = { ...heading(line, 3), blocks: [] };
      section?.topics.push(topic);
    } else if (line.startsWith('## ')) {
      flush();
      section = { ...heading(line, 2), topics: [] };
      topic = undefined;
      guide.sections.push(section);
    } else if (line.startsWith('# ')) {
      flush();
      guide.title = line.slice(2).trim();
    } else if (/^\d+\.\s/.test(line)) {
      flush();
      addItem('ol', line.replace(/^\d+\.\s+/, ''));
    } else if (line.startsWith('- ')) {
      flush();
      addItem('ul', line.slice(2));
    } else if (line.startsWith('> ')) {
      flush();
      blocks()?.push({ kind: 'note', text: line.slice(2) });
    } else {
      para.push(line);
    }
  }
  flush();
  return guide;
}

/** The plain words of a line, without its marks, for searching. */
export function plain(text: string) {
  return text.replace(/\*\*|\*/g, '');
}

/** The guide cut down to what matches a search: whole topics whose title matches, otherwise the matching lines. */
export function search(guide: Guide, query: string): Section[] {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  if (words.length === 0) return guide.sections;
  const hit = (text: string) => { const t = plain(text).toLowerCase(); return words.every((w) => t.includes(w)); };
  return guide.sections.map((s) => ({
    ...s,
    topics: s.topics.flatMap((t) => {
      if (hit(t.title)) return [t];
      const blocks = t.blocks.flatMap((b): Block[] => {
        if (b.kind === 'p' || b.kind === 'note') return hit(b.text) ? [b] : [];
        const items = b.items.filter((i) => hit(i.text));
        return items.length ? [{ ...b, items }] : [];
      });
      return blocks.length ? [{ ...t, blocks }] : [];
    }),
  })).filter((s) => s.topics.length > 0);
}
