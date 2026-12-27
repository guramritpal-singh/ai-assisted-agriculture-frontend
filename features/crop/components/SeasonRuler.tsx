'use client';

import { useEffect, useState } from 'react';
import { useI18n } from '@/common/i18n/i18n';
import { guideOf } from '@/features/crop-guide/api/cropGuideApi';
import type { Stage } from '../model/types';

/**
 * The season as one bar, coloured from bare soil through green growth to ripe grain, with a marker at today.
 * Stage widths follow their length in days, so the farmer sees how far through the season the crop is.
 */
export function SeasonRuler({ cropCode, growingSeason, das, stages: own }: {
  cropCode: string; growingSeason?: string; das: number;
  /** The crop's own stages; without them (an older server) the live guide's are used. */
  stages?: Stage[];
}) {
  const { t, pick } = useI18n();
  const [guide, setGuide] = useState<Stage[]>();
  const hasOwn = !!own?.length;
  useEffect(() => { if (!hasOwn) guideOf(cropCode, growingSeason).then(setGuide).catch(() => setGuide([])); }, [cropCode, growingSeason, hasOwn]);
  const stages = hasOwn ? own : guide;
  if (!stages?.length) return <div className="ruler ruler-empty" aria-hidden />;

  const first = stages[0].startDay;
  const last = stages[stages.length - 1].endDay;
  const span = last - first + 1;
  const at = (day: number) => `${((Math.min(Math.max(day, first), last + 1) - first) / span) * 100}%`;
  const current = stages.find((s) => das >= s.startDay && das <= s.endDay);
  const caption = current ? pick(current.nameEn, current.namePa) : das < first ? t('beforeSowing') : t('afterHarvest');

  return (
    <figure className="ruler-wrap">
      <div className="ruler" role="img" aria-label={`${t('day', { n: das })} · ${caption}`}>
        {stages.map((s, i) => (
          <span key={s.code} className={s === current ? 'seg now' : 'seg'}
                style={{ left: at(s.startDay), width: `${((s.endDay - s.startDay + 1) / span) * 100}%`, background: `var(--stage-${Math.min(i, 10)})` }}
                title={pick(s.nameEn, s.namePa)} />
        ))}
        {das >= first && das <= last && <span className="today" style={{ left: at(das) }} />}
      </div>
      <figcaption>
        <strong>{t('day', { n: das })}</strong> · {caption}
      </figcaption>
    </figure>
  );
}
