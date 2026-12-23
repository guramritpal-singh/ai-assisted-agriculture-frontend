'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useI18n } from '@/common/i18n/i18n';
import { useAccount } from '@/features/account/components/AccountProvider';
import { ReviewQueue } from '@/features/record/components/ReviewQueue';
import { RepliedList } from '@/features/record/components/RepliedList';
import { ReplyMode } from '@/features/record/components/ReplyMode';
import { TipsReview } from '../components/TipsReview';
import { HelpTip } from '@/features/help/components/HelpTip';

// The Alerts (AlertDesk) and Varieties & products (Catalog) tabs are hidden for now; their components and help stay.
type Tab = 'queue' | 'replied' | 'tips';

/** The help topic for each tab. */
const TAB_HELP: Record<Tab, string> = {
  queue: 'expert-queue', replied: 'expert-replied', tips: 'expert-tips-review',
};

export default function ExpertPage() {
  const { t } = useI18n();
  const { account } = useAccount();
  const [tab, setTab] = useState<Tab>('queue');
  const tabs: [Tab, string][] = [['queue', t('tabQueue')], ['replied', t('tabReplied')], ['tips', t('tabTips')]];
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
      {tab === 'queue' && <><ReplyMode /><ReviewQueue /></>}
      {tab === 'replied' && <RepliedList />}
      {tab === 'tips' && <TipsReview />}
    </div>
  );
}
