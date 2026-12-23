'use client';

import { useRouter } from 'next/navigation';
import { createContext, useCallback, useContext } from 'react';
import type { ApiError } from '@/common/api/client';
import type { Notification } from './api';

export type NotificationsState = {
  /** Newest first. */
  items: Notification[];
  unread: number;
  /** False until the list has been answered once. */
  loaded: boolean;
  error: ApiError | undefined;
  reload: () => void;
  markRead: (id: string) => void;
  markAllRead: () => void;
  /** Keeps the whole inbox (not only the bell's latest) loaded until the returned function is called. */
  showAll: () => () => void;
};

/** Filled by NotificationsProvider, which holds the list and the one live stream for the bell and the page. */
export const NotificationsContext = createContext<NotificationsState | null>(null);

export function useNotifications(): NotificationsState {
  const value = useContext(NotificationsContext);
  if (!value) throw new Error('useNotifications needs NotificationsProvider');
  return value;
}

/** Marks a notification read and goes to its page, if it has one. */
export function useOpenNotification() {
  const router = useRouter();
  const { markRead } = useNotifications();
  return useCallback((n: Notification) => {
    if (!n.readAt) markRead(n.id);
    // Only pages of this app: never another site.
    if (n.link && /^\/(?![/\\])/.test(n.link)) router.push(n.link);
  }, [markRead, router]);
}
