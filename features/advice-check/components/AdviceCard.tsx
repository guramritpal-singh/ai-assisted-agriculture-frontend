'use client';

import { useState, type FormEvent } from 'react';
import { ErrorBox } from '@/common/components/ui';
import { useI18n, type Key } from '@/common/i18n/i18n';
import { timeInPunjab } from '@/common/lib/dates';
import { weatherRuleText } from '@/features/crop-guide/model/weatherRuleText';
import { checkAdvice, setAdviceHidden } from '../api/adviceApi';
import type { AdviceItem, AdviceState, Claim, Verdict } from '../model/types';
import { ConfidenceTag } from './ConfidenceTag';
import { editionName } from '@/features/crop-cycle-editions/model/editionName';

export const STATE_KEYS: Record<AdviceState, Key> = {
  checking: 'adviceStateChecking', low: 'adviceStateLow', hidden: 'adviceStateHidden', shown: 'adviceStateShown',
};
const STATE_CHIPS: Record<AdviceState, string> = {
  checking: 'chip-pending', low: 'chip-warning', hidden: 'chip-retired', shown: 'chip-done',
};
const VERDICT_KEYS: Record<Verdict, Key> = {
  supported: 'verdictSupported', partly: 'verdictPartly', not_supported: 'verdictNotSupported',
  contradicted: 'verdictContradicted', no_advice: 'verdictNoAdvice',
};
const SUPPORT_KEYS: Record<Claim['support'], Key> = {
  supported: 'claimSupported', contradicted: 'claimContradicted', not_found: 'claimNotFound',
};
const SUPPORT_CHIPS: Record<Claim['support'], string> = {
  supported: 'chip-done', contradicted: 'chip-overdue', not_found: 'chip-warning',
};
const TYPE_KEYS: Record<Claim['type'], Key> = {
  dose: 'claimDose', chemical: 'claimChemical', timing: 'claimTiming', schedule: 'claimSchedule', other: 'claimOther',
};

/** One piece of advice with what was found about it, and the expert's two actions: check again and hide. */
export function AdviceCard({ item, cropName, onChecked, onChanged }: {
  item: AdviceItem; cropName: string;
  /** A new check was asked for: the list is loaded again. */
  onChecked: () => void;
  onChanged: (next: AdviceItem) => void;
}) {
  const { t, date } = useI18n();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<unknown>();
  const [hiding, setHiding] = useState(false);
  const rule = item.kind === 'rule';
  const title = item.titleEn ?? (rule ? t('adviceRuleName') : item.code ?? item.subjectId);
  const when = (instant: string) => {
    const at = timeInPunjab(instant);
    return { date: date(at.date), time: at.time };
  };

  async function run(action: () => Promise<void>) {
    setBusy(true);
    setError(undefined);
    try {
      await action();
    } catch (e) {
      setError(e);
    } finally {
      setBusy(false);
    }
  }
  const check = () => run(async () => { await checkAdvice(item); onChecked(); });
  const unhide = () => run(async () => onChanged(await setAdviceHidden(item, false, null)));
  const hide = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const reason = (e.currentTarget.elements.namedItem('reason') as HTMLTextAreaElement).value.trim();
    if (!reason) return;
    run(async () => {
      onChanged(await setAdviceHidden(item, true, reason));
      setHiding(false);
    });
  };

  return (
    <li className="card stack">
      <div>
        <p className="eyebrow">{[cropName, editionName(item.season)].filter(Boolean).join(' · ')}</p>
        <h2>{title}</h2>
        {item.titlePa && <p lang="pa">{item.titlePa}</p>}
      </div>
      <div className="row">
        <span className={`chip ${STATE_CHIPS[item.state] ?? ''}`}>{STATE_KEYS[item.state] ? t(STATE_KEYS[item.state]) : item.state}</span>
        {item.confidence !== null && <ConfidenceTag n={item.confidence} help={false} />}
        {item.verdict && VERDICT_KEYS[item.verdict] && <span>{t(VERDICT_KEYS[item.verdict])}</span>}
      </div>
      {item.hidden && (
        <p className="notice">
          {t('adviceHiddenBy', { name: item.hidden.by ?? '—', date: when(item.hidden.at).date })}
          {item.hidden.reason && `: ${item.hidden.reason}`}
        </p>
      )}
      {item.punjabiSame === false && <p className="notice">{t('advicePunjabiDiffers')}</p>}
      {item.error && <p className="error">{t('adviceCheckFailed', { error: item.error })}</p>}
      {rule ? <p className="muted">{t('adviceRuleNote')}</p> : (
        <div className="advice-texts">
          {(item.instructionsMd || item.lateInstructionsMd || item.weatherRule) && (
            <div lang="en">
              <h3 className="eyebrow">English</h3>
              {item.instructionsMd && <p>{item.instructionsMd}</p>}
              {item.lateInstructionsMd && <><h4>{t('lateCropFor')}</h4><p>{item.lateInstructionsMd}</p></>}
              {item.weatherRule && <><h4>{t('weatherRuleHeading')}</h4><p>{item.weatherRule.messageEn}</p></>}
            </div>
          )}
          {(item.instructionsPa || item.lateInstructionsPa || item.weatherRule?.messagePa) && (
            <div lang="pa">
              <h3 className="eyebrow">ਪੰਜਾਬੀ</h3>
              {item.instructionsPa && <p>{item.instructionsPa}</p>}
              {item.lateInstructionsPa && <><h4>{t('lateCropFor')}</h4><p>{item.lateInstructionsPa}</p></>}
              {item.weatherRule?.messagePa && <><h4>{t('weatherRuleHeading')}</h4><p>{item.weatherRule.messagePa}</p></>}
            </div>
          )}
        </div>
      )}
      {item.weatherRule && (
        <p>
          <strong>{t(item.weatherRule.effect === 'do_now' ? 'weatherRuleDoNow' : 'weatherRuleWait')}:</strong>{' '}
          {weatherRuleText(item.weatherRule, t)}
        </p>
      )}
      {item.sourceRef && <p className="source">{t('source')}: {item.sourceRef}</p>}
      {!!item.claims?.length && (
        <details className="task-more">
          <summary>{t('adviceClaims', { n: item.claims.length })}</summary>
          <ul className="advice-claims">
            {item.claims.map((c, i) => (
              <li key={i}>
                <div className="row">
                  <span className={`chip ${SUPPORT_CHIPS[c.support] ?? ''}`}>{SUPPORT_KEYS[c.support] ? t(SUPPORT_KEYS[c.support]) : c.support}</span>
                  <span className="muted">{TYPE_KEYS[c.type] ? t(TYPE_KEYS[c.type]) : c.type}</span>
                </div>
                <p>{c.text}</p>
                {c.quote && <blockquote>“{c.quote}”</blockquote>}
                {c.document && <p className="source">{c.document}{c.page && `, ${t('chatPage', { page: c.page })}`}</p>}
              </li>
            ))}
          </ul>
        </details>
      )}
      {item.checkedAt && <p className="source">{t('adviceCheckedAt', when(item.checkedAt))}</p>}
      {hiding ? (
        <form className="stack" onSubmit={hide}>
          <label className="field">
            <span className="field-label">{t('adviceHideReason')}</span>
            <textarea name="reason" rows={2} required maxLength={300} autoFocus />
          </label>
          <div className="task-actions">
            <button className="btn" disabled={busy}>{t('adviceHide')}</button>
            <button type="button" className="btn ghost" disabled={busy} onClick={() => setHiding(false)}>{t('cancel')}</button>
          </div>
        </form>
      ) : (
        <div className="task-actions">
          {!rule && (
            <button type="button" className="btn ghost" disabled={busy} onClick={check}
                    aria-label={`${t('adviceCheckAgain')}: ${title}`}>{t('adviceCheckAgain')}</button>
          )}
          <button type="button" className="btn ghost" disabled={busy} onClick={item.hidden ? unhide : () => setHiding(true)}
                  aria-label={`${t(item.hidden ? 'adviceUnhide' : 'adviceHide')}: ${title}`}>
            {t(item.hidden ? 'adviceUnhide' : 'adviceHide')}
          </button>
        </div>
      )}
      <ErrorBox error={error} />
    </li>
  );
}
