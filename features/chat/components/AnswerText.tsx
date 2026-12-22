import { Fragment, type ReactNode } from 'react';

/**
 * The answer's text: paragraphs, "- " bullet points (indented ones nested a step), pipe tables, **bold**, and [n]
 * citations shown as small numbers. Plain React elements only, never HTML from the answer.
 */
export function AnswerText({ text }: { text: string }) {
  const blocks: ReactNode[] = [];
  let items: { depth: number; text: string }[] = [];
  const flush = () => {
    if (items.length === 0) return;
    const list = items;
    blocks.push(
      <ul key={`ul${blocks.length}`}>
        {list.map((item, i) => <li key={i} className={item.depth > 0 ? 'chat-sub' : undefined}>{inline(item.text)}</li>)}
      </ul>,
    );
    items = [];
  };
  const lines = text.split('\n');
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    // A table is a row of headings with a |---|---| line under it, and the rows that follow.
    if (line.includes('|') && isDivider(lines[i + 1])) {
      flush();
      const head = cells(line);
      const rows: string[][] = [];
      for (i += 2; i < lines.length && lines[i].includes('|'); i++) rows.push(cells(lines[i]));
      i--;
      blocks.push(
        <div key={`t${blocks.length}`} className="chat-table">
          <table>
            <thead><tr>{head.map((c, n) => <th key={n}>{inline(c)}</th>)}</tr></thead>
            <tbody>
              {rows.map((row, r) => (
                <tr key={r}>
                  {Array.from({ length: Math.max(head.length, row.length) }, (_, n) => <td key={n}>{inline(row[n] ?? '')}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>,
      );
      continue;
    }
    const bullet = /^(\s*)[-*•]\s+(.*)$/.exec(line);
    if (bullet) {
      items.push({ depth: bullet[1].length >= 2 ? 1 : 0, text: bullet[2] });
    } else if (line.trim()) {
      flush();
      blocks.push(<p key={`p${blocks.length}`}>{inline(line.trim())}</p>);
    } else {
      flush();
    }
  }
  flush();
  return <div className="chat-text">{blocks}</div>;
}

function isDivider(line?: string) {
  return !!line && line.includes('|') && cells(line).every((c) => /^:?-+:?$/.test(c));
}

/** The cells of a table row, without the outer pipes; "\|" is a pipe within a cell. */
function cells(line: string) {
  return line.trim().replace(/^\||(?<!\\)\|$/g, '').split(/(?<!\\)\|/).map((c) => c.trim().replace(/\\\|/g, '|'));
}

function inline(text: string): ReactNode[] {
  return text.split(/(\*\*[^*]+\*\*|\[\d{1,2}\])/).map((part, i) => {
    if (/^\*\*[^*]+\*\*$/.test(part)) return <strong key={i}>{part.slice(2, -2)}</strong>;
    if (/^\[\d{1,2}\]$/.test(part)) return <sup key={i} className="chat-cite">{part.slice(1, -1)}</sup>;
    return <Fragment key={i}>{part}</Fragment>;
  });
}

