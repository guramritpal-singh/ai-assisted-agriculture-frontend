import type { ReactNode } from 'react';
import type { Block } from '@/features/help/model/guide';
import styles from '@/features/help/help.module.css';

/** A line of guide text with its **bold** and *italic* marks, built as elements: no HTML is injected. */
export function Inline({ text }: { text: string }) {
  const parts: ReactNode[] = [];
  const marks = /\*\*(.+?)\*\*|\*(.+?)\*/g;
  let at = 0;
  for (let m = marks.exec(text); m; m = marks.exec(text)) {
    if (m.index > at) parts.push(text.slice(at, m.index));
    parts.push(m[1] !== undefined ? <strong key={m.index}>{m[1]}</strong> : <em key={m.index}>{m[2]}</em>);
    at = m.index + m[0].length;
  }
  if (at < text.length) parts.push(text.slice(at));
  return <>{parts}</>;
}

/** A topic's paragraphs, lists and notes. */
export function Blocks({ blocks, highlight }: { blocks: Block[]; highlight?: string }) {
  return (
    <>
      {blocks.map((b, i) => {
        if (b.kind === 'p') return <p key={i}><Inline text={b.text} /></p>;
        if (b.kind === 'note') return <p key={i} className={styles.note}><Inline text={b.text} /></p>;
        const List = b.kind;
        return (
          <List key={i}>
            {b.items.map((item, j) => (
              <li key={j} id={item.id} className={item.id && item.id === highlight ? styles.here : undefined}>
                <Inline text={item.text} />
              </li>
            ))}
          </List>
        );
      })}
    </>
  );
}
