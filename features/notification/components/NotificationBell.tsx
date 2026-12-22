'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { ErrorBox, Loading } from '@/common/components/ui';
import { useI18n } from '@/common/i18n/i18n';
import { useNotifications, useOpenNotification } from '../useNotifications';
import { NotificationList } from './NotificationList';
import { PushPrompt } from './PushControl';

const SHOWN = 8;

/** The header's bell: the unread count, opening the latest notifications. */
export function NotificationBell() {
  const { t } = useI18n();
  const { items, unread, loaded, error, reload, markAllRead } = useNotifications();
  const openNotification = useOpenNotification();
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);

  // Close on navigation, on a click elsewhere, and on Escape.
  useEffect(() => setOpen(false), [path]);
  useEffect(() => {
    if (!open) return;
    const away = (e: MouseEvent) => { if (!box.current?.contains(e.target as Node)) setOpen(false); };
    const esc = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      if (box.current?.contains(document.activeElement)) button.current?.focus();
      setOpen(false);
    };
    document.addEventListener('mousedown', away);
    document.addEventListener('keydown', esc);
    return () => { document.removeEventListener('mousedown', away); document.removeEventListener('keydown', esc); };
  }, [open]);

  return (
    // Tabbing out of the panel closes it too.
    <div className="notif" ref={box}
         onBlur={(e) => { if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) setOpen(false); }}>
      <button type="button" ref={button} className={`notif-bell${open ? ' on' : ''}`}
              aria-label={unread ? t('notificationsCount', { n: unread }) : t('notifications')}
              aria-haspopup="dialog" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
        <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.8"
             strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path d="M6 16v-5a6 6 0 0 1 12 0v5l2 2H4z M10 21h4 M12 3v2" />
        </svg>
        {unread > 0 && <span className="notif-badge" aria-hidden>{unread > 9 ? '9+' : unread}</span>}
      </button>
      {open && (
        <div className="notif-panel" role="dialog" aria-label={t('notifications')}>
          <div className="notif-head">
            <h2>{t('notifications')}</h2>
            {unread > 0 && <button type="button" className="link" onClick={markAllRead}>{t('markAllRead')}</button>}
          </div>
          <PushPrompt />
          <div className="notif-scroll">
            {items.length === 0 && <ErrorBox error={error} retry={reload} />}
            {!loaded && !error && <Loading />}
            {loaded && items.length === 0 && <p className="muted notif-none">{t('notificationsNone')}</p>}
            <NotificationList items={items.slice(0, SHOWN)} onSelect={(n) => { setOpen(false); openNotification(n); }} />
          </div>
          <Link href="/notifications" className="notif-all" onClick={() => setOpen(false)}>{t('seeAll')}</Link>
        </div>
      )}
    </div>
  );
}
