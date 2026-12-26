import { api } from '@/common/api/client';
import type { Translated } from '@/common/lib/translation';

export type Severity = 'info' | 'warning' | 'danger';

export type Notification = {
  id: string;
  /** 'alert', 'task', 'answer', 'weather', or a kind added later. */
  kind: string;
  severity: Severity;
  /** As written, in sourceLang; draw it with textIn, which picks the translation for a reader of the other language. */
  title: string;
  body: string | null;
  sourceLang?: Translated['sourceLang'];
  translation?: Translated['translation'];
  /** A page of this app, e.g. /crops/{id}. */
  link: string | null;
  createdAt: string;
  readAt: string | null;
};

/** `live` is false when the server has the live stream turned off; missing (an older server) means on. */
export type Inbox = { unread: number; items: Notification[]; live?: boolean };

/** Server-sent events: `ready` with the unread count, then one `notification` per new item. */
export const notificationStreamPath = '/api/notifications/stream';

/** Newest first. */
export const listNotifications = (limit = 30) => api<Inbox>(`/notifications?limit=${limit}`);

export const unreadCount = () => api<{ unread: number }>('/notifications/unread-count');

export const markNotificationRead = (id: string) =>
  api<void>(`/notifications/${encodeURIComponent(id)}/read`, { method: 'POST' });

export const markAllNotificationsRead = () => api<void>('/notifications/read-all', { method: 'POST' });
