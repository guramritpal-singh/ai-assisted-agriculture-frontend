'use client';

import { useI18n, type Key } from '@/common/i18n/i18n';
import { ConfidenceTag } from '@/features/advice-check/components/ConfidenceTag';
import type { Result, WaterAdvice } from '../model/types';

/** The rule's result said to a farmer as advice. NOT_KNOWN is never advice. */
export const ADVICE_KEYS: Partial<Record<Result, Key>> = {
  LATE: 'adviceLate', DUE: 'adviceDue', WAIT_FOR_RAIN: 'adviceWaitForRain', WINDY: 'adviceWindy',
  NOT_YET: 'adviceNotYet', FINISHED: 'adviceFinished',
};

/**
 * The irrigation advice at the top of a wheat crop's water card. When it is not sure enough, it says which answer from
 * the farmer would help. since is the day rain is counted from: the last irrigation, or sowing.
 */
export function WaterAdviceBlock({ advice, since }: { advice: WaterAdvice; since: string }) {
  const { t, date } = useI18n();
  const words = advice.result ? ADVICE_KEYS[advice.result] : undefined;
  // A farmer gets the result only when it is shown; experts and admins get it whatever the state.
  if (!words) {
    const codes = advice.state === 'low' ? advice.deductions?.map((d) => d.code) ?? [] : [];
    return (
      <div className="water-advice unsure">
        <h3 className="eyebrow">{t('irrigationAdvice')}</h3>
        <p><strong>{t('adviceNotSure')}</strong></p>
        {codes.includes('RAIN_UNCONFIRMED') && <p>{t('adviceHintRain')}</p>}
        {codes.includes('DATE_GUESSED') && <p>{t('adviceHintDate')}</p>}
      </div>
    );
  }
  return (
    <div className="water-advice">
      <h3 className="eyebrow">{t('irrigationAdvice')}</h3>
      {advice.state !== 'shown' && <p className="notice">{t('farmersNotSee')}</p>}
      <p className="water-advice-result">{t(words)}</p>
      {advice.windowStart && advice.windowEnd && (
        <p>{t('adviceWindow', { n: advice.number ?? '', from: date(advice.windowStart), to: date(advice.windowEnd) })}</p>
      )}
      {!!advice.rainMm && (
        <p>{advice.rainDaysAdded
          ? t('reasonRainMoved', { mm: advice.rainMm, date: date(since), days: advice.rainDaysAdded })
          : t('reasonRainNotMoved', { mm: advice.rainMm, date: date(since) })}</p>
      )}
      {advice.waitDay && <p>{t('adviceWaitDay', { date: date(advice.waitDay) })}</p>}
      {advice.source && <p className="source">{t('source')}: {advice.source}</p>}
      {advice.confidence !== null && <p><ConfidenceTag n={advice.confidence} /></p>}
    </div>
  );
}
