'use client';

import { useEffect } from 'react';
import { useI18n } from '@/common/i18n/i18n';
import { textIn } from '@/common/lib/translation';
import type { Notification } from '../api';
import { useOpenNotification } from '../useNotifications';
import { severityClass } from './severity';

const SHOWN_FOR = 7_000;

function Toast({ n, dismiss }: { n: Notification; dismiss: (id: string) => void }) {
  const { t, lang } = useI18n();
  const { title, body, titleLang, bodyLang } = textIn(n, lang);
  const openNotification = useOpenNotification();
  useEffect(() => {
    const timer = setTimeout(() => dismiss(n.id), SHOWN_FOR);
    return () => clearTimeout(timer);
  }, [n.id, dismiss]);

  return (
    <div className={`notif-toast alert ${severityClass(n.severity)}`}>
      <button type="button" className="notif-toast-open" onClick={() => { dismiss(n.id); openNotification(n); }}>
        <strong lang={titleLang}>{title}</strong>
        {body && <span className="notif-body" lang={bodyLang}>{body}</span>}
      </button>
      <button type="button" className="notif-toast-close" aria-label={t('closeLabel')} onClick={() => dismiss(n.id)}>×</button>
    </div>
  );
}

/** New arrivals, in the bottom corner. The box is always there, so screen readers announce what is put into it. */
export function NotificationToasts({ toasts, dismiss }: { toasts: Notification[]; dismiss: (id: string) => void }) {
  return (
    <div className="notif-toasts" role="status" aria-atomic="false">
      {toasts.map((n) => <Toast key={n.id} n={n} dismiss={dismiss} />)}
    </div>
  );
}
