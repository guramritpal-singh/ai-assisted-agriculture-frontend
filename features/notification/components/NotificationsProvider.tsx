'use client';

import { type ReactNode, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ApiError } from '@/common/api/client';
import {
  listNotifications, markAllNotificationsRead, markNotificationRead, notificationStreamPath,
  type Inbox, type Notification,
} from '../api';
import { syncPush } from '../push';
import { NotificationsContext } from '../useNotifications';
import { NotificationToasts } from './NotificationToasts';

const LATEST = 30;
const ALL = 100;
const MAX_TOASTS = 3;

/**
 * The signed-in person's notifications: loads the list, listens for new ones and shows them as toasts.
 * Mount it only for a signed-in account: unmounting closes the stream.
 */
export function NotificationsProvider({ children }: { children: ReactNode }) {
  const [inbox, setInbox] = useState<Inbox>({ unread: 0, items: [] });
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState<ApiError>();
  const [toasts, setToasts] = useState<Notification[]>([]);
  const limit = useRef(LATEST);
  const latest = useRef(0);
  const loading = useRef(false);
  // Whether the server has the live stream on, as of its last answer. Kept apart from `inbox`, which events rebuild.
  const live = useRef(true);
  // Opens or closes the stream to match `live`. Installed by the stream effect, gone once it is cleaned up.
  const syncStream = useRef<() => void>(undefined);

  // Only the newest request's answer is used, so a slow older one cannot undo what happened since.
  const reload = useCallback(() => {
    const mine = ++latest.current;
    loading.current = true;
    listNotifications(limit.current)
      .then((data) => {
        if (mine !== latest.current) return;
        loading.current = false;
        setInbox(data);
        setLoaded(true);
        setError(undefined);
        live.current = data.live !== false;
        syncStream.current?.();
      })
      .catch((e) => {
        if (mine !== latest.current) return;
        loading.current = false;
        setError(e instanceof ApiError ? e : new ApiError(String(e), 0));
        // A list that fails must not leave the stream unopened.
        syncStream.current?.();
      });
  }, []);

  useEffect(() => {
    let source: EventSource | undefined;
    let retry: ReturnType<typeof setTimeout> | undefined;
    let wait = 5_000;
    // Ids already shown as a toast, in case the server sends one again.
    const toasted = new Set<string>();

    const open = () => {
      clearTimeout(retry);
      source?.close();
      source = new EventSource(notificationStreamPath);
      source.addEventListener('ready', (e) => {
        wait = 5_000;
        const { unread } = JSON.parse((e as MessageEvent<string>).data) as { unread: number };
        setInbox((s) => ({ ...s, unread }));
        // Catches whatever arrived while disconnected.
        reload();
      });
      source.addEventListener('notification', (e) => {
        const n = JSON.parse((e as MessageEvent<string>).data) as Notification;
        setInbox((s) => s.items.some((i) => i.id === n.id) ? s : {
          unread: s.unread + (n.readAt ? 0 : 1),
          items: [n, ...s.items].slice(0, limit.current),
        });
        // A list still on its way may not have this one: ask again.
        if (loading.current) reload();
        if (!toasted.has(n.id)) {
          toasted.add(n.id);
          setToasts((list) => [...list, n].slice(-MAX_TOASTS));
        }
      });
      // EventSource reconnects by itself, except after an error answer (server down, session ended): then we retry.
      source.onerror = () => {
        if (source?.readyState !== EventSource.CLOSED) return;
        clearTimeout(retry);
        retry = setTimeout(() => { reload(); open(); }, wait);
        wait = Math.min(wait * 2, 300_000);
      };
    };

    // Closes the stream and forgets it, along with any retry waiting for it.
    const close = () => {
      clearTimeout(retry);
      source?.close();
      source = undefined;
    };

    // A stream that is only waiting for its retry still counts as there, so the backoff is not cut short.
    const sync = () => {
      if (!live.current) close();
      else if (!source) open();
    };

    // With the stream off there is no `source`, so this only reloads: that is how new ones show up then.
    const visible = () => {
      if (document.visibilityState !== 'visible') return;
      reload();
      if (source?.readyState === EventSource.CLOSED) open();
    };

    // The stream waits for the first answer, which says whether there is one to open.
    syncStream.current = sync;
    reload();
    document.addEventListener('visibilitychange', visible);
    return () => {
      syncStream.current = undefined;
      document.removeEventListener('visibilitychange', visible);
      close();
    };
  }, [reload]);

  useEffect(() => {
    syncPush().catch(() => { /* tried again at the next start */ });
  }, []);

  const dismissToast = useCallback((id: string) => setToasts((list) => list.filter((n) => n.id !== id)), []);

  // Both changes show at once; the list is asked for again when the server has answered, which also undoes a failure.
  const markRead = useCallback((id: string) => {
    const now = new Date().toISOString();
    setInbox((s) => {
      if (!s.items.some((i) => i.id === id && !i.readAt)) return s;
      return { unread: Math.max(0, s.unread - 1), items: s.items.map((i) => i.id === id ? { ...i, readAt: now } : i) };
    });
    dismissToast(id);
    markNotificationRead(id).catch(() => { /* the reload shows it unread again */ }).finally(reload);
  }, [dismissToast, reload]);

  const markAllRead = useCallback(() => {
    const now = new Date().toISOString();
    setInbox((s) => ({ unread: 0, items: s.items.map((i) => i.readAt ? i : { ...i, readAt: now }) }));
    setToasts([]);
    markAllNotificationsRead().catch(() => { /* the reload shows them unread again */ }).finally(reload);
  }, [reload]);

  const showAll = useCallback(() => {
    limit.current = ALL;
    reload();
    return () => { limit.current = LATEST; };
  }, [reload]);

  const value = useMemo(
    () => ({ items: inbox.items, unread: inbox.unread, loaded, error, reload, markRead, markAllRead, showAll }),
    [inbox, loaded, error, reload, markRead, markAllRead, showAll],
  );
  return (
    <NotificationsContext.Provider value={value}>
      {children}
      <NotificationToasts toasts={toasts} dismiss={dismissToast} />
    </NotificationsContext.Provider>
  );
}
