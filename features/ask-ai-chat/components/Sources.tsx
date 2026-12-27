'use client';

import Link from 'next/link';
import { useI18n } from '@/common/i18n/i18n';
import type { ChatSource } from '../model/types';

/**
 * The cited passages. Passages from the same part of a booklet, and points of one bulletin for the same crop, show as
 * one source, with all their numbers.
 */
function citedSources(sources: ChatSource[]) {
  const cited: { numbers: number[]; source: ChatSource }[] = [];
  for (const s of sources.filter((x) => x.cited)) {
    const same = cited.find((c) => sourceKey(c.source) === sourceKey(s));
    if (same) same.numbers.push(s.n);
    else cited.push({ numbers: [s.n], source: s });
  }
  return cited;
}

/** What makes two sources read the same in the list. */
function sourceKey(s: ChatSource) {
  return s.kind === 'bulletin' ? `bulletin ${s.issued} ${s.path}` : s.sectionId;
}

/**
 * Where an answer comes from. The farmer's chat shows the list open and short; the Ask AI page (collapsible) keeps it
 * folded, with each passage's full path in its booklet.
 */
export function Sources({ sources, collapsible = false }: { sources: ChatSource[]; collapsible?: boolean }) {
  const { t, dateWithYear } = useI18n();
  const cited = citedSources(sources);
  if (cited.length === 0) return null;
  const list = (
    <ul>
      {cited.map(({ numbers, source: s }) => {
        const marks = numbers.map((n) => <sup key={n} className="chat-cite">{n}</sup>);
        if (s.kind === 'bulletin') {
          return (
            <li key={s.n}>
              {marks}{' '}
              <Link className="link" href="/bulletins">
                {[t('blNoticeFrom'), dateWithYear(s.issued), s.path].filter(Boolean).join(' · ')}
              </Link>
            </li>
          );
        }
        const pages = s.pageLabel ?? (s.pageTo > s.pageFrom ? `${s.pageFrom}–${s.pageTo}` : String(s.pageFrom));
        return (
          <li key={s.n}>
            {marks}{' '}
            <strong>{s.documentTitle}</strong>, {t('chatPage', { page: collapsible ? pages : s.pageLabel ?? String(s.pageFrom) })}
            <span className="muted"> · {collapsible ? s.path : s.path.split(' › ').slice(-2).join(' › ')}</span>
          </li>
        );
      })}
    </ul>
  );
  if (collapsible) {
    return (
      <details className="chat-sources ask-sources">
        <summary>{t('askSources', { n: cited.length })}</summary>
        {list}
      </details>
    );
  }
  return (
    <div className="chat-sources">
      <span className="muted">{t('chatSources')}:</span>
      {list}
    </div>
  );
}
