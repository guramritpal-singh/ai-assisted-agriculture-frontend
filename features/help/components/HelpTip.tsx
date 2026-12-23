'use client';

import Link from 'next/link';
import { useEffect, useLayoutEffect, useRef, useState, type MouseEvent } from 'react';
import { useI18n, type Lang } from '@/common/i18n/i18n';
import { GUIDE_NAMES, type Block, type Guide, type Guides } from '@/features/help/model/guide';
import { Blocks } from '@/features/help/components/GuideText';
import styles from '@/features/help/help.module.css';

type Entry = { title?: string; blocks: Block[] };

// Each language's guide is loaded once per page load, when the first "?" is opened.
const loading: Partial<Record<Lang, Promise<Map<string, Entry>>>> = {};

function index(guides: Guides) {
  const entries = new Map<string, Entry>();
  const all = GUIDE_NAMES.flatMap((name) => (guides[name] ? [guides[name] as Guide] : []));
  for (const s of all.flatMap((g) => g.sections)) {
    for (const t of s.topics) {
      // A topic opens with its first block, so the box stays short; the Help page has the rest.
      entries.set(t.id, { title: t.title, blocks: t.blocks.slice(0, 1) });
      for (const b of t.blocks) {
        if (b.kind === 'ol' || b.kind === 'ul') {
          for (const item of b.items) if (item.id) entries.set(item.id, { blocks: [{ kind: 'p', text: item.text }] });
        }
      }
    }
  }
  return entries;
}

function load(lang: Lang) {
  loading[lang] ??= fetch(`/help/content/${lang}`)
    .then((r) => { if (!r.ok) throw new Error(String(r.status)); return r.json() as Promise<Guides>; })
    .then(index)
    .catch((e) => { delete loading[lang]; throw e; });
  return loading[lang]!;
}

/**
 * A "?" that opens what a field or screen means, from the help guides, with a link to the whole topic.
 * It stops its own clicks, so it can sit inside a label or a summary without focusing the input or folding the section.
 * Given a title and text instead of a guide id, it shows those, loads nothing and has no link.
 */
export function HelpTip(props: { id: string } | { title: string; text: string }) {
  const id = 'id' in props ? props.id : undefined;
  const { lang, t } = useI18n();
  const [open, setOpen] = useState(false);
  const [entry, setEntry] = useState<Entry | null>();
  const box = useRef<HTMLSpanElement>(null);
  const panel = useRef<HTMLSpanElement>(null);

  // Keep the box on screen: a "?" near the right edge opens it leftwards.
  useLayoutEffect(() => {
    const el = panel.current;
    if (!el) return;
    el.style.left = '';
    const r = el.getBoundingClientRect();
    const room = document.documentElement.clientWidth - 8;
    const shift = r.right > room ? r.right - room : r.left < 8 ? r.left - 8 : 0;
    // Moved with left, not a transform: a transformed box still widens the page as if it had not moved.
    if (shift) el.style.left = `${el.offsetLeft - shift}px`;
  }, [open, entry]);

  useEffect(() => {
    if (!open) return;
    let live = true;
    if (id !== undefined) {
      setEntry(undefined);
      load(lang).then((all) => { if (live) setEntry(all.get(id) ?? null); }).catch(() => { if (live) setEntry(null); });
    }
    const outside = (e: PointerEvent) => { if (!box.current?.contains(e.target as Node)) setOpen(false); };
    const escape = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('pointerdown', outside);
    document.addEventListener('keydown', escape);
    return () => { live = false; document.removeEventListener('pointerdown', outside); document.removeEventListener('keydown', escape); };
  }, [open, lang, id]);

  const toggle = (e: MouseEvent) => { e.preventDefault(); e.stopPropagation(); setOpen((o) => !o); };
  // Clicks inside the box must not reach a surrounding label or summary; its link still works.
  const keep = (e: MouseEvent) => { if (!(e.target as HTMLElement).closest('a')) e.preventDefault(); e.stopPropagation(); };

  return (
    <span className={styles.tip} ref={box}>
      <button type="button" className={styles.mark} onClick={toggle} aria-expanded={open} aria-label={'title' in props ? props.title : t('helpWhat')}>?</button>
      {open && (
        <span className={styles.box} role="dialog" onClick={keep} ref={panel}>
          {'text' in props ? (
            <>
              <strong className={styles.boxTitle}>{props.title}</strong>
              <p>{props.text}</p>
            </>
          ) : (
            <>
              {entry === undefined && <span className="muted">{t('loading')}</span>}
              {entry === null && <span className="muted">{t('helpMissing')}</span>}
              {entry && (
                <>
                  {entry.title && <strong className={styles.boxTitle}>{entry.title}</strong>}
                  <Blocks blocks={entry.blocks} />
                </>
              )}
              <Link href={`/help#${id}`} className={styles.more} onClick={() => setOpen(false)}>{t('helpMore')}</Link>
            </>
          )}
        </span>
      )}
    </span>
  );
}
