'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useI18n, type Key, type Lang } from '@/common/i18n/i18n';
import { useAccount } from '@/features/account/components/AccountProvider';
import { HOME, type Role } from '@/features/account/model/types';
import { guideOf, search, type GuideName, type Guides } from '@/features/help/model/guide';
import { Blocks, Inline } from '@/features/help/components/GuideText';
import styles from '@/features/help/help.module.css';

// Which guides each role reads, its own first. Farmers see only theirs; experts and admins also see what farmers do.
const READS: Record<Role, GuideName[]> = { farmer: ['farmer'], expert: ['expert', 'farmer'], admin: ['admin', 'expert', 'farmer'] };
const TAB: Record<GuideName, Key> = { farmer: 'helpForFarmers', expert: 'helpForExperts', admin: 'helpForAdmins' };

/** The help guides: a tab per guide the role reads, then contents, search and every topic. /help#id opens at that entry. */
export default function HelpPage({ guides }: { guides: Record<Lang, Guides> }) {
  const { lang, t } = useI18n();
  const { account } = useAccount();
  const all = guides[lang];
  const names = READS[account?.role ?? 'farmer'].filter((n) => all[n]);
  const [picked, setPicked] = useState<GuideName>();
  const name = picked && names.includes(picked) ? picked : names[0];
  const guide = all[name];
  const [query, setQuery] = useState('');
  const [here, setHere] = useState<string>();
  const shown = useMemo(() => (guide ? search(guide, query) : []), [guide, query]);
  const router = useRouter();
  // Where the visitor came from: the history length on arrival. Jumping between topics (#id) adds entries, so Back
  // steps over all of them; opened on its own (a new tab), Back goes to the role's start page.
  const arrived = useRef(0);
  useEffect(() => { arrived.current = window.history.length; }, []);
  const back = () => {
    if (arrived.current > 1) window.history.go(-(window.history.length - arrived.current + 1));
    else router.push(HOME[account?.role ?? 'farmer']);
  };

  // Follow the address's #id: open the guide that holds it, clear the search so the entry is on the page, then bring
  // it into view and mark it.
  useEffect(() => {
    const go = () => {
      const id = decodeURIComponent(window.location.hash.slice(1));
      if (!id) return;
      const holder = guideOf(all, id);
      if (holder && names.includes(holder)) setPicked(holder);
      setQuery('');
      setHere(id);
      setTimeout(() => document.getElementById(id)?.scrollIntoView({ block: 'center' }), 50);
    };
    go();
    window.addEventListener('hashchange', go);
    return () => window.removeEventListener('hashchange', go);
    // names is worked out from the role, which arrives after the first render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [all, names.join()]);

  if (!guide) return null;
  return (
    <div className={styles.page}>
      <button type="button" className="help-back" onClick={back}>← {t('chatBack')}</button>
      {names.length > 1 && (
        <div className="tabs" role="tablist">
          {names.map((n) => (
            <button key={n} type="button" role="tab" aria-selected={n === name} className={n === name ? 'on' : undefined}
              onClick={() => { setPicked(n); setQuery(''); setHere(undefined); }}>{t(TAB[n])}</button>
          ))}
        </div>
      )}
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
