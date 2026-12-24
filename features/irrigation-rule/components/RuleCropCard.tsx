'use client';

import Link from 'next/link';
import { useChoices } from '@/common/choices/choices';
import { useI18n, type Key } from '@/common/i18n/i18n';
import { ConfidenceTag } from '@/features/advice-check/components/ConfidenceTag';
import type { Deduction, Result, RuleCrop } from '../model/types';

export const RESULT_KEYS: Record<Result, Key> = {
  LATE: 'resultLate', DUE: 'resultDue', WAIT_FOR_RAIN: 'resultWaitForRain', WINDY: 'resultWindy',
  NOT_YET: 'resultNotYet', FINISHED: 'resultFinished', NOT_KNOWN: 'resultNotKnown',
};
const RESULT_CHIPS: Record<Result, string> = {
  LATE: 'chip-overdue', DUE: 'chip-done', WAIT_FOR_RAIN: 'chip-warning', WINDY: 'chip-warning',
  NOT_YET: 'chip-pending', FINISHED: 'chip-retired', NOT_KNOWN: 'chip-draft',
};
const RESULT_WORDS: Partial<Record<Result, Key>> = {
  LATE: 'resultLateWhy', DUE: 'resultDueWhy', WAIT_FOR_RAIN: 'resultWaitForRainWhy', WINDY: 'resultWindyWhy',
  NOT_YET: 'resultNotYetWhy', FINISHED: 'resultFinishedWhy',
};
const NOT_KNOWN_KEYS: Record<string, Key> = {
  RAINFED: 'unknownRainfed', NO_SOIL_TYPE: 'unknownNoSoilType', SOWN_OUTSIDE_TABLE: 'unknownSownOutside',
  SANDY_SOIL: 'unknownSandy', PREVIOUS_IRRIGATION_UNKNOWN: 'unknownPrevious', TABLE_ENDS: 'unknownTableEnds',
  RAIN_MISSING: 'unknownRainMissing',
};
const REASON_KEYS: Record<string, Key> = {
  LIGHT_SOIL: 'reasonLightSoil', RAIN_LIKELY: 'reasonRainLikely', WINDY_TODAY: 'reasonWindyToday',
  FORECAST_MISSING: 'reasonForecastMissing',
};

const DEDUCTION_KEYS: Record<Deduction['code'], Key> = {
  DATE_GUESSED: 'deductionDateGuessed', RAIN_UNCONFIRMED: 'deductionRainUnconfirmed',
  NO_FORECAST: 'deductionNoForecast', NUMBER_NOT_DECIDED: 'deductionNotDecided',
};

/** One crop's result, with the rule's window beside the timeline's and the reasons in words. */
export function RuleCropCard({ crop }: { crop: RuleCrop }) {
  const { t, date } = useI18n();
  const { label } = useChoices();
  const d = crop.decision;
  const range = (from: string | null, to: string | null) => (from && to ? t('windowRange', { from: date(from), to: date(to) }) : '—');
  const since = date(crop.lastIrrigation ?? crop.sowingDate);

  const why: string[] = [];
  if (d.result === 'NOT_KNOWN') {
    why.push(d.notKnown && NOT_KNOWN_KEYS[d.notKnown] ? t(NOT_KNOWN_KEYS[d.notKnown]) : d.notKnown ?? '');
  } else {
    const words = RESULT_WORDS[d.result];
    if (words) why.push(t(words, { date: date(d.waitDay) }));
  }
  if (d.rainMm) {
    why.push(d.rainDaysAdded ? t('reasonRainMoved', { mm: d.rainMm, date: since, days: d.rainDaysAdded })
      : t('reasonRainNotMoved', { mm: d.rainMm, date: since }));
  }
  for (const code of d.reasons ?? []) why.push(REASON_KEYS[code] ? t(REASON_KEYS[code]) : code);

  const facts: [Key, string][] = [
    ['soilType', label('soil_type', crop.soilType)],
    ['previousCrop', label('previous_crop', crop.previousCrop)],
    ['irrigation', label('irrigation_source', crop.irrigationSource)],
    ['ruleLastIrrigation', crop.lastIrrigation
      ? `${date(crop.lastIrrigation)} (${t(crop.lastIrrigationFromFarmer ? 'ruleDateFromFarmer' : 'ruleDateFromTick')})`
      : t('ruleNoneRecorded')],
  ];

  return (
    <li className="card stack">
      <div className="row between">
        <div>
          <h3>{crop.farmerId ? <Link href={`/farmers/${crop.farmerId}`} className="link">{crop.farmerName}</Link> : crop.plotName}</h3>
          <p className="muted">{[crop.plotName, label('district', crop.district), t('sown', { date: date(crop.sowingDate) })]
            .filter(Boolean).join(' · ')}</p>
        </div>
        <span className={`chip ${RESULT_CHIPS[d.result] ?? ''}`}>{RESULT_KEYS[d.result] ? t(RESULT_KEYS[d.result]) : d.result}</span>
      </div>
      <dl className="rule-windows">
        <div>
          <dt>{t('ruleWindow')}{d.number !== null && ` · ${t('ruleIrrigationNumber', { n: d.number })}`}</dt>
          <dd>{range(d.windowStart, d.windowEnd)}</dd>
        </div>
        <div>
          <dt>{t('ruleTimelineWindow')}</dt>
          <dd>{range(crop.taskWindowStart, crop.taskWindowEnd)}</dd>
        </div>
      </dl>
      <ul className="rule-why">{why.map((w, i) => <li key={i}>{w}</li>)}</ul>
      {typeof crop.confidence === 'number' && (
        <div className="stack-sm">
          <p><ConfidenceTag n={crop.confidence} help={false} /></p>
          {!!crop.deductions?.length && (
            <ul className="rule-why">
              {crop.deductions.map((x) => (
                <li key={x.code}>{DEDUCTION_KEYS[x.code] ? t(DEDUCTION_KEYS[x.code]) : x.code} (−{x.points})</li>
              ))}
            </ul>
          )}
        </div>
      )}
      <dl className="rule-facts">
        {facts.map(([key, value]) => <div key={key}><dt>{t(key)}</dt><dd>{value || '—'}</dd></div>)}
      </dl>
      {d.source && <p className="source">{t('source')}: {d.source}</p>}
    </li>
  );
}
