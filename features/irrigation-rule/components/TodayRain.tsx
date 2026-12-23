'use client';

import Link from 'next/link';
import { useI18n } from '@/common/i18n/i18n';
import { ConfidenceTag } from '@/features/advice-check/components/ConfidenceTag';
import type { Result } from '../model/types';
import { RainQuestion } from './RainQuestion';
import { useWater } from './useWater';
import { ADVICE_KEYS } from './WaterAdviceBlock';

/** The results that ask something of the farmer today. */
const TODAY: Result[] = ['LATE', 'DUE', 'WAIT_FOR_RAIN', 'WINDY'];

/**
 * The Today page's water lines for a wheat crop: the irrigation advice when there is something to do, and one question,
 * about the newest rain day not yet answered. Both come from one record, so an answer refreshes the advice. Nothing when
 * there is neither, or when the water record cannot be loaded (the crop page shows that).
 */
export function TodayRain({ cycleId, changed }: { cycleId: string; changed: string }) {
  const { t } = useI18n();
  const water = useWater(cycleId, changed);
  const rain = water.data?.rainDays.find((d) => d.rained === null);
  const advice = water.data?.advice;
  const words = advice?.state === 'shown' && advice.result && TODAY.includes(advice.result)
    ? ADVICE_KEYS[advice.result] : undefined;
  if (!rain && !words) return null;
  return (
    <>
      {words && (
        <p className="water-today">
          <Link href={`/crops/${cycleId}#water`} className="link">{t(words)} →</Link>
          {advice!.confidence !== null && <ConfidenceTag n={advice!.confidence} />}
        </p>
      )}
      {rain && (
        <div className="water-ask">
          <RainQuestion key={rain.day} cycleId={cycleId} rain={rain} onChange={water.setData} compact />
        </div>
      )}
    </>
  );
}
