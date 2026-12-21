'use client';

import { useEffect, useMemo, useState } from 'react';
import { useI18n, type Lang } from '@/common/i18n/i18n';
import { search, type Guide } from '@/features/help/model/guide';
import { Blocks, Inline } from '@/features/help/components/GuideText';
import styles from '@/features/help/help.module.css';

/** The farmer guide: contents, search, and every topic. A link to /help#id opens at that topic or word. */
export default function HelpPage({ guides }: { guides: Record<Lang, Guide> }) {
  const { lang, t } = useI18n();
  const guide = guides[lang];
  const [query, setQuery] = useState('');
  const [here, setHere] = useState<string>();
  const shown = useMemo(() => search(guide, query), [guide, query]);

  // Follow the address's #id: clear the search so the entry is on the page, then bring it into view and mark it.
  useEffect(() => {
    const go = () => {
      const id = decodeURIComponent(window.location.hash.slice(1));
      if (!id) return;
      setQuery('');
      setHere(id);
      requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView({ block: 'center' }));
    };
    go();
    window.addEventListener('hashchange', go);
    return () => window.removeEventListener('hashchange', go);
  }, [lang]);

  return (
    <div className={styles.page}>
      <header className={styles.head}>
        <h1>{guide.title}</h1>
        <p className="muted"><Inline text={guide.intro} /></p>
        <input type="search" className={styles.search} value={query} onChange={(e) => setQuery(e.target.value)}
          placeholder={t('helpSearch')} aria-label={t('helpSearch')} />
      </header>

      <div className={styles.layout}>
        <nav className={styles.contents} aria-label={t('helpContents')}>
          <strong>{t('helpContents')}</strong>
          <ol>
            {guide.sections.map((s) => (
              <li key={s.id}>
                <a href={`#${s.id}`}>{s.title}</a>
                <ol>{s.topics.map((tp) => <li key={tp.id}><a href={`#${tp.id}`}>{tp.title}</a></li>)}</ol>
              </li>
            ))}
          </ol>
        </nav>

        <div className={styles.body}>
          {shown.length === 0 && <p className="muted">{t('helpNoMatch')}</p>}
          {shown.map((s) => (
            <section key={s.id} id={s.id} className={styles.section}>
              <h2>{s.title}</h2>
              {s.topics.map((tp) => (
                <article key={tp.id} id={tp.id} className={`card ${styles.topic} ${tp.id === here ? styles.here : ''}`}>
                  <h3>{tp.title}</h3>
                  <Blocks blocks={tp.blocks} highlight={here} />
                </article>
              ))}
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}
