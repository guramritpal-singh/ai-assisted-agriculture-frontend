'use client';

import { useState } from 'react';
import { useI18n } from '@/common/i18n/i18n';
import { ReviewQueue } from '@/features/record/components/ReviewQueue';
import { AlertDesk } from '../components/AlertDesk';
import { Catalog } from '../components/Catalog';
import { TipsReview } from '../components/TipsReview';

type Tab = 'queue' | 'tips' | 'alerts' | 'catalog';

export default function ExpertPage() {
  const { t } = useI18n();
  const [tab, setTab] = useState<Tab>('queue');
  const tabs: [Tab, string][] = [['queue', t('tabQueue')], ['tips', t('tabTips')], ['alerts', t('tabAlerts')], ['catalog', t('tabCatalog')]];
  return (
    <div className="stack-lg">
      <h1>{t('expertTitle')}</h1>
      <div className="tabs" role="tablist">
        {tabs.map(([key, label]) => (
          <button key={key} type="button" role="tab" aria-selected={tab === key} className={tab === key ? 'on' : undefined}
                  onClick={() => setTab(key)}>{label}</button>
        ))}
      </div>
      {tab === 'queue' && <ReviewQueue />}
      {tab === 'tips' && <TipsReview />}
      {tab === 'alerts' && <AlertDesk />}
      {tab === 'catalog' && <Catalog />}
    </div>
  );
}
