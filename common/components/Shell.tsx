'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { ReactNode } from 'react';
import { useI18n } from '@/common/i18n/i18n';

export function Shell({ children }: { children: ReactNode }) {
  const { t, lang, setLang } = useI18n();
  const path = usePathname();
  const links = [
    { href: '/', label: t('navToday'), active: path === '/' || path.startsWith('/crops') },
    { href: '/fields', label: t('navFields'), active: path.startsWith('/fields') },
    { href: '/guide', label: t('navGuide'), active: path.startsWith('/guide') },
    { href: '/expert', label: t('navExpert'), active: path.startsWith('/expert') },
  ];
  return (
    <>
      <header className="top">
        <Link href="/" className="brand">
          <span className="brand-mark" aria-hidden />
          <span>
            <strong>{t('appName')}</strong>
            <small>{t('tagline')}</small>
          </span>
        </Link>
        <nav className="nav" aria-label="Main">
          {links.map((l) => (
            <Link key={l.href} href={l.href} className={l.active ? 'on' : undefined} aria-current={l.active ? 'page' : undefined}>
              {l.label}
            </Link>
          ))}
        </nav>
        <button type="button" className="lang" onClick={() => setLang(lang === 'en' ? 'pa' : 'en')}
                lang={lang === 'en' ? 'pa' : 'en'}>
          {t('switchLanguage')}
        </button>
      </header>
      <main className="page">{children}</main>
      <footer className="foot">{t('draftNotice')}</footer>
    </>
  );
}
