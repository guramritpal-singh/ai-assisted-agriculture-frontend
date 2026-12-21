'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { type ReactNode, useCallback, useEffect, useState } from 'react';
import { ApiError } from '@/common/api/client';
import type { AdminStatus } from '../model/types';
import { adminStatus, adminToken, setAdminToken } from '../api/adminApi';

const pages = [
  { href: '/admin', label: 'Uploads' },
  { href: '/admin/knowledge', label: 'Knowledge base' },
];

/**
 * The frame of every admin page: its title, links between the admin pages, and the admin token sign-in. The page's
 * own content shows only once signed in and with the document library set up on the server.
 */
export function AdminGate({ title, wide, children }: { title: string; wide?: boolean; children: ReactNode }) {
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

  return (
    <div className={`stack-lg admin-page${wide ? ' admin-wide' : ''}`}>
      <header className="stack">
        <div className="row between">
          <h1>{title}</h1>
          {status && <button type="button" className="link" onClick={() => { setAdminToken(''); setStatus(undefined); }}>Sign out</button>}
        </div>
        {status && (
          <nav className="tabs" aria-label="Admin pages">
            {pages.map((p) => (
              <Link key={p.href} href={p.href} aria-current={path === p.href ? 'page' : undefined}>{p.label}</Link>
            ))}
          </nav>
        )}
      </header>
      {!checked ? null : !status ? (
        <SignIn onSignIn={signIn} error={signInError} />
      ) : !status.documentLibrary ? (
        <p className="notice">
          The document library is not set up on this server. Set <code>agri.docs.db-url</code> (Postgres with pgvector)
          and an embeddings service, then restart the backend.
        </p>
      ) : (
        children
      )}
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
