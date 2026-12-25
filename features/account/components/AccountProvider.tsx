'use client';

import { usePathname } from 'next/navigation';
import { createContext, type ReactNode, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { ApiError, toLogin } from '@/common/api/client';
import { disablePush } from '@/features/notification/push';
import { currentAccount, logout } from '../api/accountApi';
import { isPublicPath, type Account } from '../model/types';

type AccountState = {
  account: Account | null;
  loading: boolean;
  /** Set when /auth/me failed for a reason other than not being signed in (the server is down). */
  error: ApiError | null;
  reload: () => void;
  /** Ends the session and goes to the login page. */
  signOut: () => Promise<void>;
};

const Ctx = createContext<AccountState | null>(null);

/** Loads who is signed in once, and sends a visitor who is not signed in to the login page, except on a public page. */
export function AccountProvider({ children }: { children: ReactNode }) {
  const [account, setAccount] = useState<Account | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<ApiError | null>(null);
  const [version, setVersion] = useState(0);
  const isPublic = isPublicPath(usePathname());

  useEffect(() => {
    let current = true;
    currentAccount()
      .then((a) => { if (current) { setAccount(a); setError(null); } })
      .catch((e) => {
        if (!current) return;
        setAccount(null);
        if (e instanceof ApiError && e.status === 401) { if (!isPublic) toLogin(); }
        else setError(e instanceof ApiError ? e : new ApiError(String(e), 0));
      })
      .finally(() => { if (current) setLoading(false); });
    return () => { current = false; };
  }, [version, isPublic]);

  const reload = useCallback(() => setVersion((v) => v + 1), []);
  const signOut = useCallback(async () => {
    // First, while still signed in: the next person on this device must not get these notifications.
    await disablePush();
    try { await logout(); } catch { /* the session is dropped on the server's side anyway when it is gone */ }
    setAccount(null);
    window.location.assign('/login');
  }, []);

  const value = useMemo(() => ({ account, loading, error, reload, signOut }), [account, loading, error, reload, signOut]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useAccount(): AccountState {
  const v = useContext(Ctx);
  if (!v) throw new Error('useAccount needs AccountProvider');
  return v;
}
