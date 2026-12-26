'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { type ReactNode, useEffect } from 'react';
import { useActivityPing } from '@/common/hooks/useActivityPing';
import { useLoad } from '@/common/hooks/useLoad';
import { useI18n } from '@/common/i18n/i18n';
import { FARMER_CHANGED, languageSync, mePath } from '@/features/profile/api/farmerApi';
import type { FarmerProfile } from '@/features/profile/model/types';
import { ChatWidget } from '@/features/ask-ai-chat/components/ChatWidget';
import { useAccount } from '@/features/account/components/AccountProvider';
import { isPublicPath } from '@/features/account/model/types';
import { NotificationBell } from '@/features/notification/components/NotificationBell';
import { NotificationsProvider } from '@/features/notification/components/NotificationsProvider';
import { NavIcon } from './NavIcon';
import { UserMenu } from './UserMenu';

export function Shell({ children }: { children: ReactNode }) {
  const path = usePathname();
  if (path.startsWith('/login')) return <main className="page login-page">{children}</main>;
  if (isPublicPath(path)) return <main className="page">{children}</main>;
  return <AppShell>{children}</AppShell>;
}

function Brand() {
  const { t } = useI18n();
  return (
    <div className="brand">
      <span className="brand-mark" aria-hidden />
      <span>
        <strong>{t('appName')}</strong>
        <small>{t('tagline')}</small>
      </span>
    </div>
  );
}

function AppShell({ children }: { children: ReactNode }) {
  const { t, lang, setLang } = useI18n();
  const path = usePathname();
  const { account, loading, error, reload: reloadAccount } = useAccount();
  const role = account?.role;
  useActivityPing(!!account);
  // Only a farmer has a farmer profile; experts and admins have just their account.
  const me = useLoad<FarmerProfile>(role === 'farmer' ? mePath : null);
  const { reload } = me;
  useEffect(() => {
    window.addEventListener(FARMER_CHANGED, reload);
    return () => window.removeEventListener(FARMER_CHANGED, reload);
  }, [reload]);
  // The language is kept in a cookie in this browser and in the farmer's profile. A browser that has not chosen one
  // yet (a new phone, cleared cookies) starts in the profile's language, or in a switch still waiting to be saved.
  // Staff have only the cookie: they cannot save a language, so their account holds just the default.
  const profileLang = role === 'farmer' ? account?.language : undefined;
  const accountId = account?.id;
  useEffect(() => {
    if (accountId && (profileLang === 'en' || profileLang === 'pa') && !/(^|;\s*)lang=/.test(document.cookie)) {
      setLang(languageSync.pendingFor(accountId) ?? profileLang);
    }
  }, [accountId, profileLang, setLang]);
  // A switch that did not reach the profile is saved now, and again each time the connection comes back.
  useEffect(() => {
    if (!accountId) return;
    const flush = () => { void languageSync.flush(accountId); };
    flush();
    window.addEventListener('online', flush);
    return () => window.removeEventListener('online', flush);
  }, [accountId]);
  const switchLanguage = () => {
    const next = lang === 'en' ? 'pa' : 'en';
    setLang(next);
    if (account && role === 'farmer') void languageSync.choose(account.id, next);
  };
  const guide = { href: '/', label: t('navGuide'), icon: 'guide', active: path === '/' } as const;
  const on = (prefix: string) => path === prefix || path.startsWith(prefix + '/');
  const staffLinks = [
    { href: '/farmers', icon: 'farmers' as const, label: t('navFarmers'), active: on('/farmers') },
    { href: '/expert', icon: 'expert' as const, label: t('navExpert'), active: on('/expert') },
    { href: '/manage-crops', icon: 'crops' as const, label: t('navManageCrops'), active: on('/manage-crops') },
    { href: '/knowledge', icon: 'knowledge' as const, label: t('navKnowledgeBase'), active: on('/knowledge') },
    { href: '/products', icon: 'products' as const, label: t('navProducts'), active: on('/products') },
  ];
  // An expert starts in the knowledge base, so it comes first in their menu. Their Expert link is named for what it
  // opens on, the farmers' queries waiting for an answer; Farmers, Products and Update crop cycle are in their account menu instead.
  const staff = (href: string) => staffLinks.find((l) => l.href === href)!;
  const ask = { href: '/ask', icon: 'ask' as const, label: t('navAskAi'), active: on('/ask') };
  const configuration = { href: '/admin/configuration', icon: 'admin' as const, label: t('navConfiguration'), active: on('/admin/configuration') };
  const expertLinks = [staff('/knowledge'), ask, { ...staff('/expert'), label: t('navPendingQueries') },
    { href: '/irrigation-rule', icon: 'water' as const, label: t('navIrrigationRule'), active: on('/irrigation-rule') },
    { href: '/weather-notices', icon: 'notice' as const, label: t('tabAiWeather'), active: on('/weather-notices') },
    { href: '/bulletins', icon: 'bulletin' as const, label: t('navBulletin'), active: on('/bulletins') },
    { href: '/problem-reports', icon: 'report' as const, label: t('navProblemReports'), active: on('/problem-reports') },
    { href: '/tips', icon: 'tips' as const, label: t('tabTips'), active: on('/tips') },
    { href: '/advice', icon: 'check' as const, label: t('navAdviceCheck'), active: on('/advice') }];
  const links = role === 'farmer'
    ? [{ href: '/today', icon: 'today' as const, label: t('navToday'), active: path.startsWith('/today') || path.startsWith('/crops') },
      guide,
      { href: '/weather', icon: 'weather' as const, label: t('navWeather'), active: on('/weather') },
      { href: '/bulletins', icon: 'bulletin' as const, label: t('navBulletins'), active: on('/bulletins') }]
    : role === 'admin' ? [configuration] : expertLinks;
  if (!account) {
    // Not signed in: the account provider is already sending the visitor to the login page.
    if (error && !loading) {
      return <main className="page login-page"><div className="stack"><p className="error" role="alert">{t('offline')}</p>
        <button type="button" className="btn" onClick={reloadAccount}>{t('retry')}</button></div></main>;
    }
    return <main className="page login-page"><p className="muted" role="status">{t('loading')}</p></main>;
  }
  // The Ask AI chat fills the window below the header, so it has no page margins or footer. A farmer only gets a notice there.
  const chatPage = on('/ask') && role !== 'farmer';
  return (
    <NotificationsProvider>
      <header className="top">
        <Brand />
        <nav className="nav" aria-label="Main">
          {links.map((l) => (
            <Link key={l.href} href={l.href} className={l.active ? 'on' : undefined} aria-current={l.active ? 'page' : undefined}>
              <NavIcon name={l.icon} />
              <span>{l.label}</span>
            </Link>
          ))}
        </nav>
        <button type="button" className="lang" onClick={switchLanguage}
                lang={lang === 'en' ? 'pa' : 'en'}>
          {t('switchLanguage')}
        </button>
        <NotificationBell />
        <UserMenu name={me.data?.name ?? account.name} />
      </header>
      <main className={chatPage ? 'page page-chat'
        : path === '/' || on('/manage-crops') || on('/knowledge') || (on('/bulletins') && role !== 'farmer') || on('/admin') ? 'page page-wide' : 'page'}>{children}</main>
      {!chatPage && <footer className={on('/admin') ? 'foot foot-wide' : 'foot'}>{t('draftNotice')}
        {role === 'farmer' && path !== '/crop-cycle' && <> <Link href="/crop-cycle" className="link">{t('seeCycle')}</Link></>}
      </footer>}
      {role === 'farmer' && <ChatWidget />}
    </NotificationsProvider>
  );
}
