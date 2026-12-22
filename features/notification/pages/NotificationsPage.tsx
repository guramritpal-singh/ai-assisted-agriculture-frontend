'use client';

import { useEffect } from 'react';
import { ErrorBox, Loading } from '@/common/components/ui';
import { useI18n } from '@/common/i18n/i18n';
import { HelpTip } from '@/features/help/components/HelpTip';
import { NotificationList } from '../components/NotificationList';
import { PushControl } from '../components/PushControl';
import { useNotifications, useOpenNotification } from '../useNotifications';

/** The whole inbox; the bell shows only the latest. */
export default function NotificationsPage() {
  const { t } = useI18n();
  const { items, unread, loaded, error, reload, markAllRead, showAll } = useNotifications();
  const openNotification = useOpenNotification();
  useEffect(() => showAll(), [showAll]);

  return (
    <div className="stack-lg">
      <div className="row between">
        <h1>{t('notifications')}<HelpTip id="notifications-bell" /></h1>
        {unread > 0 && <button type="button" className="link" onClick={markAllRead}>{t('markAllRead')}</button>}
      </div>
      <PushControl />
      <ErrorBox error={error} retry={reload} />
      {!loaded && !error && <Loading />}
      {loaded && items.length === 0 && <div className="card empty"><p>{t('notificationsNone')}</p></div>}
      <NotificationList items={items} onSelect={openNotification} />
    </div>
  );
}
