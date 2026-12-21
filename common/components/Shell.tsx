'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { type ReactNode, useEffect } from 'react';
import { useLoad } from '@/common/hooks/useLoad';
import { useI18n } from '@/common/i18n/i18n';
import { FARMER_CHANGED, mePath, saveLanguage } from '@/features/farmer/api/farmerApi';
import type { FarmerProfile } from '@/features/farmer/model/types';
import { ChatWidget } from '@/features/chat/components/ChatWidget';
import { UserMenu } from './UserMenu';

export function Shell({ children }: { children: ReactNode }) {
  if (usePathname().startsWith('/admin')) return <AdminShell>{children}</AdminShell>;
  return <AppShell>{children}</AppShell>;
}

function Brand() {
  const { t } = useI18n();
  return (
    <Link href="/" className="brand">
      <span className="brand-mark" aria-hidden />
      <span>
        <strong>{t('appName')}</strong>
        <small>{t('tagline')}</small>
      </span>
    </Link>
  );
}

/**
 * The admin pages keep the app's header and footer, but nothing of a farmer's: no farmer menu, profile or chat. The
 * admin's own menu is the left pane of each admin page (AdminGate).
 */
function AdminShell({ children }: { children: ReactNode }) {
  const { t } = useI18n();
  return (
    <>
      <header className="top">
        <Brand />
        <span className="admin-badge">Admin</span>
        <nav className="nav" aria-label="Main">
          <Link href="/">Open the app</Link>
        </nav>
      </header>
      <main className="page page-wide admin">{children}</main>
      <footer className="foot foot-wide">{t('draftNotice')}</footer>
    </>
  );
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
    { href: '/expert', label: t('navExpert'), active: path.startsWith('/expert') },
  ];
  return (
    <>
      <header className="top">
        <Brand />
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
        <UserMenu name={me.data?.name} />
      </header>
      <main className={path === '/' ? 'page page-wide' : 'page'}>{children}</main>
      <footer className="foot">{t('draftNotice')}</footer>
      <ChatWidget />
    </>
  );
}
