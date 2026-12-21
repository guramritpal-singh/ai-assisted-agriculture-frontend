'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { type ReactNode, useEffect } from 'react';
import { useLoad } from '@/common/hooks/useLoad';
import { useI18n } from '@/common/i18n/i18n';
import { FARMER_CHANGED, mePath, saveLanguage } from '@/features/farmer/api/farmerApi';
import type { FarmerProfile } from '@/features/farmer/model/types';
import { ChatWidget } from '@/features/chat/components/ChatWidget';
import { useAccount } from '@/features/account/components/AccountProvider';
import { UserMenu } from './UserMenu';

export function Shell({ children }: { children: ReactNode }) {
  const path = usePathname();
  if (path.startsWith('/login')) return <main className="page login-page">{children}</main>;
  if (path.startsWith('/admin')) return <AdminShell>{children}</AdminShell>;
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
 * The admin pages keep the app's header and footer, but nothing of a farmer's: no farmer profile or chat. The admin
 * gets their own account menu (UserMenu), which includes a link back to the app; the admin's page menu is the left
 * pane of each admin page (AdminGate).
 */
function AdminShell({ children }: { children: ReactNode }) {
  const { t, lang, setLang } = useI18n();
  const { account } = useAccount();
  return (
    <>
      <header className="top">
        <Brand />
        <span className="admin-badge">Admin</span>
        <button type="button" className="lang" onClick={() => setLang(lang === 'en' ? 'pa' : 'en')}
                lang={lang === 'en' ? 'pa' : 'en'}>
          {t('switchLanguage')}
        </button>
        <UserMenu name={account?.name} />
      </header>
      <main className="page page-wide admin">{children}</main>
      <footer className="foot foot-wide">{t('draftNotice')}</footer>
    </>
  );
}

function AppShell({ children }: { children: ReactNode }) {
  const { t, lang, setLang } = useI18n();
  const path = usePathname();
  const { account, loading, error, reload: reloadAccount } = useAccount();
  const role = account?.role;
  // Only a farmer has a farmer profile; experts and admins have just their account.
  const me = useLoad<FarmerProfile>(role === 'farmer' ? mePath : null);
  const { reload } = me;
  useEffect(() => {
    window.addEventListener(FARMER_CHANGED, reload);
    return () => window.removeEventListener(FARMER_CHANGED, reload);
  }, [reload]);
  // The language is kept in a cookie in this browser and in the farmer's profile. A browser that has not chosen one
  // yet (a new phone, cleared cookies) starts in the profile's language.
  const profileLang = account?.language;
  useEffect(() => {
    if ((profileLang === 'en' || profileLang === 'pa') && !/(^|;\s*)lang=/.test(document.cookie)) setLang(profileLang);
  }, [profileLang, setLang]);
  const switchLanguage = () => {
    const next = lang === 'en' ? 'pa' : 'en';
    setLang(next);
    if (role === 'farmer') saveLanguage(next).catch(() => { /* the cookie still holds it in this browser */ });
  };
  const guide = { href: '/', label: t('navGuide'), active: path === '/' };
  const on = (prefix: string) => path === prefix || path.startsWith(prefix + '/');
  const staffLinks = [
    { href: '/farmers', label: t('navFarmers'), active: on('/farmers') },
    { href: '/expert', label: t('navExpert'), active: on('/expert') },
    { href: '/manage-crops', label: t('navManageCrops'), active: on('/manage-crops') },
    { href: '/knowledge', label: t('navKnowledgeBase'), active: on('/knowledge') },
    { href: '/products', label: t('navProducts'), active: on('/products') },
  ];
  const links = role === 'farmer'
    ? [guide, { href: '/today', label: t('navToday'), active: path.startsWith('/today') || path.startsWith('/crops') }]
    : role === 'admin' ? [...staffLinks, { href: '/admin', label: t('navAdmin'), active: false }] : staffLinks;
  if (!account) {
    // Not signed in: the account provider is already sending the visitor to the login page.
    if (error && !loading) {
      return <main className="page login-page"><div className="stack"><p className="error" role="alert">{t('offline')}</p>
        <button type="button" className="btn" onClick={reloadAccount}>{t('retry')}</button></div></main>;
    }
    return <main className="page login-page"><p className="muted" role="status">{t('loading')}</p></main>;
  }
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
        <UserMenu name={me.data?.name ?? account.name} />
      </header>
      <main className={path === '/' || path.startsWith('/manage-crops') || path.startsWith('/knowledge') ? 'page page-wide' : 'page'}>{children}</main>
      <footer className="foot">{t('draftNotice')}</footer>
      {role === 'farmer' && <ChatWidget />}
    </>
  );
}
