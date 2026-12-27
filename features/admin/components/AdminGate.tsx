'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { type ReactNode, useEffect, useState } from 'react';
import { useI18n, type Key } from '@/common/i18n/i18n';
import { useAccount } from '@/features/account/components/AccountProvider';
import type { AdminStatus } from '../model/types';
import { adminStatus } from '../api/adminApi';

/** An item's words are English, or i18n keys for a page that is in both languages. */
type Item = { href: string } & ({ label: string; hint: string } | { labelKey: Key; hintKey: Key });
type Group = { title?: string; items: Item[] };

/** The admin's operations, grouped as the left pane shows them. */
const groups: Group[] = [
  { items: [{ href: '/admin', label: 'Overview', hint: 'What needs attention' }] },
  {
    title: 'Booklets',
    items: [
      { href: '/admin/uploads', label: 'Uploads', hint: 'Add PAU PDFs and follow their reading' },
      { href: '/admin/knowledge', label: 'Knowledge base', hint: 'Browse and search what the PDFs say' },
      { href: '/admin/bulletins', label: 'Weekly bulletin', hint: 'Upload PAU\'s weekly bulletin and publish its points' },
    ],
  },
  {
    title: 'Crop calendar',
    items: [{ href: '/admin/editions', label: 'PAU editions', hint: 'Draft, review and publish each season\'s days' }],
  },
  {
    title: 'People',
    items: [
      { href: '/admin/users', label: 'Users', hint: 'Who can sign in' },
      { href: '/admin/sessions', labelKey: 'navSessions', hintKey: 'sessionsNavHint' },
    ],
  },
  { title: 'Settings', items: [{ href: '/admin/configuration', label: 'Configuration', hint: 'How the app behaves' }] },
];

/**
 * The frame of every admin page: the left pane of operations and the page title. The whole admin section is for admins
 * only (experts review the crop editions under Update crop cycle); a page that needs the document library (needsLibrary)
 * also waits for it to be set up on the server.
 */
export function AdminGate({ title, intro, needsLibrary = true, children }: {
  title: string; intro?: ReactNode; needsLibrary?: boolean; wide?: boolean; children: ReactNode;
}) {
  const path = usePathname();
  const { t } = useI18n();
  const { account, loading, error, reload, signOut } = useAccount();
  const [status, setStatus] = useState<AdminStatus>();
  const staff = account?.role === 'admin';

  useEffect(() => {
    if (staff) adminStatus().then(setStatus).catch(() => setStatus({ documentLibrary: false }));
  }, [staff]);

  if (loading) return null;
  if (!account) {
    // A visitor who is not signed in is already being sent to the login page.
    return error ? (
      <div className="stack admin-page"><p className="error" role="alert">Cannot reach the server.</p>
        <button type="button" className="btn" onClick={reload}>Try again</button></div>
    ) : null;
  }
  if (!staff) {
    return (
      <div className="stack admin-page">
        <h1>{title}</h1>
        <p className="notice">This part is for admins only.</p>
        {account.role === 'expert'
          ? <Link href="/manage-crops" className="link">Go to Update crop cycle</Link>
          : <Link href="/" className="link">Go home</Link>}
      </div>
    );
  }
  if (!status) return null;
  return (
    <div className="admin-shell">
      <aside className="admin-side" aria-label="Admin">
        <nav>
          {groups.map((g, i) => (
            <div key={g.title ?? i} className="admin-group">
              {g.title && <h2>{g.title}</h2>}
              {g.items.map((item) => {
                const on = item.href === '/admin' ? path === '/admin' : path.startsWith(item.href);
                return (
                  <Link key={item.href} href={item.href} className={on ? 'on' : undefined} aria-current={on ? 'page' : undefined}>
                    <strong>{'labelKey' in item ? t(item.labelKey) : item.label}</strong>
                    <small>{'hintKey' in item ? t(item.hintKey) : item.hint}</small>
                  </Link>
                );
              })}
            </div>
          ))}
        </nav>
        <div className="admin-side-foot">
          <span className={status.documentLibrary ? 'dot dot-ok' : 'dot dot-off'} aria-hidden />
          <span>{status.documentLibrary ? 'Document library on' : 'Document library off'}</span>
          <span className="admin-who">{account.name}</span>
          <button type="button" className="link" onClick={signOut}>Sign out</button>
        </div>
      </aside>
      <section className="admin-main admin-page stack-lg">
        <header className="stack">
          <h1>{title}</h1>
          {intro && <p className="muted">{intro}</p>}
        </header>
        {needsLibrary && !status.documentLibrary ? (
          <p className="notice">
            The document library is not set up on this server. Set <code>agri.docs.db-url</code> (Postgres with pgvector)
            and an embeddings service, then restart the backend.
          </p>
        ) : (
          children
        )}
      </section>
    </div>
  );
}
