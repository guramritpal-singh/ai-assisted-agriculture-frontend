'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useI18n } from '@/common/i18n/i18n';
import { useAccount } from '@/features/account/components/AccountProvider';
import { ReviewQueue } from '@/features/ask-expert/components/ReviewQueue';
import { RepliedList } from '@/features/ask-expert/components/RepliedList';
import { AlertDesk } from '@/features/expert-desk/components/AlertDesk';
import { HelpTip } from '@/features/help/components/HelpTip';

// The Varieties & products (Catalog) tab is hidden for now; its component and help stay.
// Weather notices and Tips have their own pages (/weather-notices, /tips), opened from the menu.
type Tab = 'queue' | 'replied' | 'alerts';

/** The help topic for each tab. */
const TAB_HELP: Record<Tab, string> = {
  queue: 'expert-queue', replied: 'expert-replied', alerts: 'expert-alerts',
};

export default function ExpertPage() {
  const { t } = useI18n();
  const { account } = useAccount();
  const [tab, setTab] = useState<Tab>('queue');
  const tabs: [Tab, string][] = [['queue', t('tabQueue')], ['replied', t('tabReplied')], ['alerts', t('tabAlerts')]];
  if (account?.role === 'farmer') {
    return (
      <div className="stack">
        <p className="notice">{t('notForYou')}</p>
        <Link href="/" className="link">{t('goHome')}</Link>
      </div>
    );
  }
  return (
    <div className="stack-lg">
      <h1>{t('expertTitle')}</h1>
      <div className="tabs" role="tablist">
        {tabs.map(([key, label]) => (
          <button key={key} type="button" role="tab" aria-selected={tab === key} className={tab === key ? 'on' : undefined}
                  onClick={() => setTab(key)}>{label}</button>
        ))}
      </div>
      <HelpTip id={TAB_HELP[tab]} />
      {tab === 'queue' && <ReviewQueue />}
      {tab === 'replied' && <RepliedList />}
      {tab === 'alerts' && <AlertDesk />}
    </div>
  );
}
