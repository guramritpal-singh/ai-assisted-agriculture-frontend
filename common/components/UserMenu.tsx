'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { useI18n } from '@/common/i18n/i18n';
import { useAccount } from '@/features/account/components/AccountProvider';
import { initials } from '@/features/profile/model/initials';

/** The signed-in person's name in the header, opening a menu by role (a farmer's profile, fields and crops; an admin's link back to the app, users and admin pages; an expert's farmers list, crop cycles and products; the irrigation rule, weather notices, tips and advice check for both; and Help) and Sign out. */
export function UserMenu({ name }: { name?: string | null }) {
  const { t } = useI18n();
  const { account, signOut } = useAccount();
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);

  // Close on navigation, on a click elsewhere, and on Escape.
  useEffect(() => setOpen(false), [path]);
  useEffect(() => {
    if (!open) return;
    const away = (e: MouseEvent) => { if (!box.current?.contains(e.target as Node)) setOpen(false); };
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('mousedown', away);
    document.addEventListener('keydown', esc);
    return () => { document.removeEventListener('mousedown', away); document.removeEventListener('keydown', esc); };
  }, [open]);

  const items = account?.role === 'farmer'
    ? [{ href: '/profile', label: t('navProfile') }, { href: '/fields', label: t('navFields') }, { href: '/crops', label: t('cropsTitle') }, { href: '/help', label: t('navHelp') }]
    : account?.role === 'admin'
      ? [{ href: '/', label: t('navOpenApp') }, { href: '/admin/users', label: t('navUsers') }, { href: '/help', label: t('navHelp') }]
      : [{ href: '/farmers', label: t('navFarmers') }, { href: '/manage-crops', label: t('navManageCrops') }, { href: '/products', label: t('navProducts') }, { href: '/irrigation-rule', label: t('navIrrigationRule') }, { href: '/weather-notices', label: t('tabAiWeather') }, { href: '/tips', label: t('tabTips') }, { href: '/advice', label: t('navAdviceCheck') }, { href: '/help', label: t('navHelp') }];
  const active = (href: string) => href === '/' ? path === '/' : path === href || path.startsWith(href + '/');
  const here = items.some((i) => active(i.href));
  return (
    <div className="me-menu" ref={box}>
      <button type="button" className={`me${here || open ? ' on' : ''}`} title={name ?? undefined}
              aria-haspopup="menu" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
        <span className="avatar" aria-hidden>{initials(name)}</span>
        <span className="me-name">{name}</span>
        <span className="me-caret" aria-hidden>▾</span>
      </button>
      {open && (
        <div className="me-list" role="menu">
          {items.map((i) => {
            const on = active(i.href);
            return (
              <Link key={i.href} href={i.href} role="menuitem" className={on ? 'on' : undefined}
                    aria-current={on ? 'page' : undefined}>
                {i.label}
              </Link>
            );
          })}
          <button type="button" role="menuitem" onClick={signOut}>{t('signOut')}</button>
        </div>
      )}
    </div>
  );
}
