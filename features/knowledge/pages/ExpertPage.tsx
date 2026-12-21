'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useI18n } from '@/common/i18n/i18n';
import { useAccount } from '@/features/account/components/AccountProvider';
import { ReviewQueue } from '@/features/record/components/ReviewQueue';
import { AlertDesk } from '../components/AlertDesk';
import { Catalog } from '../components/Catalog';
import { TipsReview } from '../components/TipsReview';
import { HelpTip } from '@/features/help/components/HelpTip';

type Tab = 'queue' | 'tips' | 'alerts' | 'catalog';

/** The help topic for each tab. */
const TAB_HELP: Record<Tab, string> = {
  queue: 'expert-queue', tips: 'expert-tips-review', alerts: 'expert-alert-write', catalog: 'expert-catalog-about',
};

export default function ExpertPage() {
  const { t } = useI18n();
  const { account } = useAccount();
  const [tab, setTab] = useState<Tab>('queue');
  const tabs: [Tab, string][] = [['queue', t('tabQueue')], ['tips', t('tabTips')], ['alerts', t('tabAlerts')], ['catalog', t('tabCatalog')]];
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
      {tab === 'tips' && <TipsReview />}
      {tab === 'alerts' && <AlertDesk />}
      {tab === 'catalog' && <Catalog />}
    </div>
  );
}
