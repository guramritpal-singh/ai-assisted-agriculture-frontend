'use client';

import { useEffect, useState } from 'react';
import { useI18n } from '@/common/i18n/i18n';
import { timeInPunjab } from '@/common/lib/dates';
import { textIn } from '@/common/lib/translation';
import type { Notification } from '../api';
import { severityClass } from './severity';

/** The bell's and the inbox page's list of notifications. */
export function NotificationList({ items, onSelect }: { items: Notification[]; onSelect: (n: Notification) => void }) {
  const { t, date, lang } = useI18n();
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 60_000);
    return () => clearInterval(timer);
  }, []);
  // Our own words rather than Intl.RelativeTimeFormat, which many browsers cannot write in Punjabi.
  const ago = (iso: string) => {
    const minutes = Math.floor((now - Date.parse(iso)) / 60_000);
    if (minutes < 1) return t('justNow');
    if (minutes < 60) return t('minutesAgo', { n: minutes });
    if (minutes < 24 * 60) return t('hoursAgo', { n: Math.floor(minutes / 60) });
    if (minutes < 7 * 24 * 60) return t('daysAgo', { n: Math.floor(minutes / (24 * 60)) });
    return date(timeInPunjab(iso).date);
  };

  return (
    <ul className="notif-list">
      {items.map((n) => {
        const { title, body, titleLang, bodyLang } = textIn(n, lang);
        return (
          <li key={n.id}>
            <button type="button" className={`notif-item alert ${severityClass(n.severity)}${n.readAt ? '' : ' unread'}`}
                    onClick={() => onSelect(n)}>
              <span className="notif-title">
                {!n.readAt && <><span className="notif-dot" aria-hidden /><span className="sr-only">{t('notificationUnread')}: </span></>}
                <strong lang={titleLang}>{title}</strong>
              </span>
              {body && <span className="notif-body" lang={bodyLang}>{body}</span>}
              <time className="notif-time" dateTime={n.createdAt}>{ago(n.createdAt)}</time>
            </button>
          </li>
        );
      })}
    </ul>
  );
}
