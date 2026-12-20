'use client';

import { useEffect, useState } from 'react';
import { api, type GuideStage } from '@/lib/api';
import { useI18n } from '@/lib/i18n';

// Each crop's stages are fetched once per page load and shared by every ruler that shows that crop.
const guides = new Map<string, Promise<GuideStage[]>>();
export function guideOf(cropCode: string): Promise<GuideStage[]> {
  if (!guides.has(cropCode)) {
    guides.set(cropCode, api<GuideStage[]>(`/crops/${cropCode}/guide`).catch((e) => { guides.delete(cropCode); throw e; }));
  }
  return guides.get(cropCode)!;
}

/**
 * The season as one bar, coloured from bare soil through green growth to ripe grain, with a marker at today.
 * Stage widths follow their length in days, so the farmer sees how far through the season the crop is.
 */
export function SeasonRuler({ cropCode, das }: { cropCode: string; das: number }) {
  const { t, pick } = useI18n();
  const [stages, setStages] = useState<GuideStage[]>();
  useEffect(() => { guideOf(cropCode).then(setStages).catch(() => setStages([])); }, [cropCode]);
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
