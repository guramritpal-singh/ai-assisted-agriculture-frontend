'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { type ReactNode, useEffect } from 'react';
import { useLoad } from '@/common/hooks/useLoad';
import { useI18n } from '@/common/i18n/i18n';
import { FARMER_CHANGED, mePath, saveLanguage } from '@/features/farmer/api/farmerApi';
import { initials } from '@/features/farmer/model/initials';
import type { FarmerProfile } from '@/features/farmer/model/types';
import { ChatWidget } from '@/features/chat/components/ChatWidget';

export function Shell({ children }: { children: ReactNode }) {
  // The admin pages stand apart from the farmers' app: no header, menu or footer, and nothing loaded for a farmer.
  if (usePathname().startsWith('/admin')) return <main className="page admin">{children}</main>;
  return <AppShell>{children}</AppShell>;
}

function AppShell({ children }: { children: ReactNode }) {
  const { t, lang, setLang } = useI18n();
  const path = usePathname();
  const me = useLoad<FarmerProfile>(mePath);
  const { reload } = me;
  useEffect(() => {
    window.addEventListener(FARMER_CHANGED, reload);
    return () => window.removeEventListener(FARMER_CHANGED, reload);
  }, [reload]);
  // The language is kept in a cookie in this browser and in the farmer's profile. A browser that has not chosen one
  // yet (a new phone, cleared cookies) starts in the profile's language.
  const profileLang = me.data?.language;
  useEffect(() => {
    if ((profileLang === 'en' || profileLang === 'pa') && !/(^|;\s*)lang=/.test(document.cookie)) setLang(profileLang);
  }, [profileLang, setLang]);
  const switchLanguage = () => {
    const next = lang === 'en' ? 'pa' : 'en';
    setLang(next);
    if (me.data) saveLanguage(next).catch(() => { /* the cookie still holds it in this browser */ });
  };
  const links = [
    { href: '/', label: t('navGuide'), active: path === '/' },
    { href: '/today', label: t('navToday'), active: path.startsWith('/today') || path.startsWith('/crops') },
    { href: '/fields', label: t('navFields'), active: path.startsWith('/fields') },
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
        <button type="button" className="lang" onClick={switchLanguage}
                lang={lang === 'en' ? 'pa' : 'en'}>
          {t('switchLanguage')}
        </button>
        <Link href="/profile" className={`me${path.startsWith('/profile') ? ' on' : ''}`} title={t('profileTitle')}>
          <span className="avatar" aria-hidden>{initials(me.data?.name)}</span>
          <span className="me-name">{me.data?.name ?? t('profileTitle')}</span>
        </Link>
      </header>
      <main className={path === '/' ? 'page page-wide' : 'page'}>{children}</main>
      <footer className="foot">{t('draftNotice')}</footer>
      <ChatWidget />
    </>
  );
}
