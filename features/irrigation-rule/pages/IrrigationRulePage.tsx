'use client';

import Link from 'next/link';
import { useState } from 'react';
import { ErrorBox, Loading } from '@/common/components/ui';
import { useLoad } from '@/common/hooks/useLoad';
import { useI18n } from '@/common/i18n/i18n';
import { MIN_CONFIDENCE } from '@/features/advice-check/model/types';
import { useAccount } from '@/features/account/components/AccountProvider';
import { PageDialog } from '@/features/crop/components/PageDialog';
import { HelpTip } from '@/features/help/components/HelpTip';
import { ruleCropsPath, rulePath } from '../api/irrigationApi';
import { RESULT_KEYS, RuleCropCard } from '../components/RuleCropCard';
import { RuleSettingsForm } from '../components/RuleSettingsForm';
import { RESULTS, type Result, type Rule, type RuleCrop } from '../model/types';

/** Experts and admins: the wheat irrigation and rain rule's numbers, and what it says for every wheat crop. */
export default function IrrigationRulePage() {
  const { t } = useI18n();
  const { account } = useAccount();
  const staff = account !== null && account.role !== 'farmer';
  const rule = useLoad<Rule>(staff ? rulePath : null);
  const crops = useLoad<RuleCrop[]>(staff ? ruleCropsPath : null);
  const [filter, setFilter] = useState<Result>();
  const [editing, setEditing] = useState(false);
  if (account?.role === 'farmer') {
    return (
      <div className="stack">
        <p className="notice">{t('notForYou')}</p>
        <Link href="/" className="link">{t('goHome')}</Link>
      </div>
    );
  }
  if (!account) return null;
  const all = crops.data ?? [];
  const shown = filter ? all.filter((c) => c.decision.result === filter) : all;
  const pill = (value: Result | undefined, label: string, count: number) => (
    <button key={value ?? 'all'} type="button" className={`pill${filter === value ? ' on' : ''}`}
            aria-pressed={filter === value} onClick={() => setFilter(value)}>{label} ({count})</button>
  );

  return (
    <div className="stack-lg">
      <div className="row rule-head">
        <h1>{t('navIrrigationRule')} <HelpTip id="expert-irrigation-rule" /></h1>
        {rule.data && <button type="button" className="btn" onClick={() => setEditing(true)}>{t('ruleEdit')}</button>}
      </div>
      <p className="notice">{t('ruleShownFrom', { n: MIN_CONFIDENCE })} <HelpTip id="confidence" /></p>
      <ErrorBox error={rule.error} retry={rule.reload} />
      {!rule.data && !rule.error && <Loading />}
      {rule.data && editing && (
        <PageDialog wide title={t('ruleSettingsTitle')} onClose={() => setEditing(false)}>
          <div className="rule-settings-dialog">
            {/* The results change with the settings, so they are loaded again after a save. */}
            <RuleSettingsForm rule={rule.data} onSaved={(next) => { rule.setData(next); crops.reload(); setEditing(false); }} />
          </div>
        </PageDialog>
      )}
      <section className="stack">
        <h2>{t('ruleResultsTitle')}</h2>
        <ErrorBox error={crops.error} retry={crops.reload} />
        {!crops.data ? (!crops.error && <Loading />) : all.length === 0 ? <p className="muted">{t('ruleNoCrops')}</p> : (
          <>
            <div className="row" role="group" aria-label={t('ruleFilter')}>
              {pill(undefined, t('ruleAll'), all.length)}
              {RESULTS.map((r) => pill(r, t(RESULT_KEYS[r]), all.filter((c) => c.decision.result === r).length))}
            </div>
            {shown.length === 0 && <p className="muted">{t('ruleNoMatch')}</p>}
            <ul className="rule-crops">
              {shown.map((c) => <RuleCropCard key={c.cycleId} crop={c} />)}
            </ul>
          </>
        )}
      </section>
    </div>
  );
}
