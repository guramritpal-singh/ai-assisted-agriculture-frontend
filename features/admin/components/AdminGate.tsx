'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { type ReactNode, useCallback, useEffect, useState } from 'react';
import { ApiError } from '@/common/api/client';
import type { AdminStatus } from '../model/types';
import { adminStatus, adminToken, setAdminToken } from '../api/adminApi';

type Item = { href: string; label: string; hint: string };

/** The admin's operations, grouped as the left pane shows them. */
const groups: { title?: string; items: Item[] }[] = [
  { items: [{ href: '/admin', label: 'Overview', hint: 'What needs attention' }] },
  {
    title: 'Booklets',
    items: [
      { href: '/admin/uploads', label: 'Uploads', hint: 'Add PAU PDFs and follow their reading' },
      { href: '/admin/knowledge', label: 'Knowledge base', hint: 'Browse and search what the PDFs say' },
    ],
  },
  {
    title: 'Crop calendar',
    items: [{ href: '/admin/editions', label: 'PAU editions', hint: 'Draft, review and publish each season\'s days' }],
  },
];

/**
 * The frame of every admin page: the left pane of operations, the page title, and the admin token sign-in. The page's
 * own content shows once signed in; a page that needs the document library (needsLibrary) also waits for it to be set
 * up on the server.
 */
export function AdminGate({ title, intro, needsLibrary = true, children }: {
  title: string; intro?: ReactNode; needsLibrary?: boolean; wide?: boolean; children: ReactNode;
}) {
  const path = usePathname();
  const [status, setStatus] = useState<AdminStatus>();
  const [signInError, setSignInError] = useState<string>();
  const [checked, setChecked] = useState(false);

  const signIn = useCallback(async (token: string) => {
    setAdminToken(token);
    try {
      setStatus(await adminStatus());
      setSignInError(undefined);
    } catch (e) {
      setAdminToken('');
      setStatus(undefined);
      setSignInError(e instanceof ApiError ? e.message : String(e));
    }
  }, []);

  // A token kept from earlier in this tab signs in straight away.
  useEffect(() => {
    const kept = adminToken();
    (kept ? signIn(kept) : Promise.resolve()).finally(() => setChecked(true));
  }, [signIn]);

  if (!checked) return null;
  if (!status) {
    return (
      <div className="stack-lg admin-page">
        <h1>Admin</h1>
        <SignIn onSignIn={signIn} error={signInError} />
      </div>
    );
  }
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
                    <strong>{item.label}</strong>
                    <small>{item.hint}</small>
                  </Link>
                );
              })}
            </div>
          ))}
        </nav>
        <div className="admin-side-foot">
          <span className={status.documentLibrary ? 'dot dot-ok' : 'dot dot-off'} aria-hidden />
          <span>{status.documentLibrary ? 'Document library on' : 'Document library off'}</span>
          <button type="button" className="link" onClick={() => { setAdminToken(''); setStatus(undefined); }}>Sign out</button>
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

function SignIn({ onSignIn, error }: { onSignIn: (token: string) => void; error?: string }) {
  const [token, setToken] = useState('');
  return (
    <form className="card stack admin-signin" onSubmit={(e) => { e.preventDefault(); onSignIn(token.trim()); }}>
      <label className="field">
        <span>Admin token</span>
        <input type="password" value={token} onChange={(e) => setToken(e.target.value)} autoComplete="off" required autoFocus />
      </label>
      {error && <p className="error" role="alert">{error}</p>}
      <button className="btn">Sign in</button>
    </form>
  );
}
