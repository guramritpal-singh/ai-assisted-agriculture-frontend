'use client';

import { useState } from 'react';
import { ErrorBox, Loading, StatusChip } from '@/common/components/ui';
import { useLoad } from '@/common/hooks/useLoad';
import { useI18n } from '@/common/i18n/i18n';
import { rulesPath } from '@/features/crop-guide/api/cropGuideApi';
import { setRuleStatus } from '../api/expertDeskApi';
import type { Rule } from '@/features/crop-guide/model/types';

/** Farmers' tips and other rules: those waiting for review first. */
export function TipsReview() {
  const { t } = useI18n();
  const rules = useLoad<Rule[]>(rulesPath);
  const [error, setError] = useState<unknown>();
  if (rules.error) return <ErrorBox error={rules.error} retry={rules.reload} />;
  if (!rules.data) return <Loading />;
  if (!rules.data.length) return <p className="muted">{t('noTips')}</p>;
  const order = { review: 0, draft: 1, live: 2, retired: 3 };
  const sorted = [...rules.data].sort((a, b) => order[a.status] - order[b.status] || b.id - a.id);
  const text = (o: Record<string, unknown>) => Object.entries(o).map(([k, v]) => k === 'symptom' || k === 'alert' ? String(v) : `${k}: ${String(v)}`).join(' · ');

  async function setStatus(rule: Rule, status: Rule['status']) {
    setError(undefined);
    try {
      const next = await setRuleStatus(rule.id, status);
      rules.setData(rules.data!.map((r) => (r.id === next.id ? next : r)));
    } catch (e) {
      setError(e);
    }
  }

  return (
    <div className="stack">
      <ErrorBox error={error} />
      <ul className="stack">
        {sorted.map((r) => (
          <li key={r.id} className="card stack">
            <div className="row between">
              <span className="muted">{r.cropCode} · {r.stageCode?.replaceAll('_', ' ').toLowerCase()} · {t('from', { origin: r.origin })}</span>
              <StatusChip status={r.status} />
            </div>
            <p><strong>{t('when')}:</strong> {text(r.condition)}</p>
            <p><strong>{t('then')}:</strong> {text(r.action)}</p>
            <div className="row">
              {r.status !== 'live' && <button type="button" className="btn" onClick={() => setStatus(r, 'live')}>{t('makeLive')}</button>}
              {r.status !== 'review' && <button type="button" className="btn ghost" onClick={() => setStatus(r, 'review')}>{t('backToReview')}</button>}
              {r.status !== 'retired' && <button type="button" className="btn ghost" onClick={() => setStatus(r, 'retired')}>{t('retire')}</button>}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
