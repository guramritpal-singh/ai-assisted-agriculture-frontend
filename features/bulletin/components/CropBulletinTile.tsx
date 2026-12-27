'use client';

import Link from 'next/link';
import { useState } from 'react';
import { useI18n } from '@/common/i18n/i18n';
import { todayInPunjab } from '@/common/lib/dates';
import type { BulletinAdvice } from '../model/types';

/** How many points show before "Show all". */
const FIRST = 3;

/**
 * The points of PAU's bulletin in force for one crop, its own first and then those for all crops. Renders nothing
 * when there are none. The page loads the advice and passes it in, so moving between crops does not load it again.
 * With `collapsible` it can be folded to one line, for a page that is about something else; it starts open.
 * `askCycleId` is the farmer's crop record the points are shown with: the tile then links to its ask-an-expert form.
 */
export function CropBulletinTile({ advice, cropCode, collapsible, askCycleId }: {
  advice: BulletinAdvice[] | undefined; cropCode: string; collapsible?: boolean; askCycleId?: string;
}) {
  const { t, pick, date } = useI18n();
  const [all, setAll] = useState(false);
  const today = todayInPunjab();
  const points = (advice ?? [])
    .filter((a) => (a.cropCode === cropCode || a.cropCode === 'all') && a.validTo >= today)
    .sort((a, b) => Number(a.cropCode === 'all') - Number(b.cropCode === 'all'));
  if (!points.length) return null;
  const latest = (days: string[]) => days.reduce((x, y) => (y > x ? y : x));

  const title = `${t('blTitle')} · ${date(latest(points.map((a) => a.issued)))}`;
  const validUntil = <small className="muted">{t('blValidUntil', { date: date(latest(points.map((a) => a.validTo))) })}</small>;
  const body = (
    <>
      <ul className="bulletin-points">
        {(all ? points : points.slice(0, FIRST)).map((a) => <li key={a.id}>{pick(a.textEn, a.textPa)}</li>)}
      </ul>
      <div className="bulletin-foot">
        {points.length > FIRST && (
          <button type="button" className="link" aria-expanded={all} onClick={() => setAll(!all)}>
            {all ? t('blShowFewer') : t('blShowAll', { n: points.length })}
          </button>
        )}
        <Link className="link" href="/bulletins">{t('blAllPoints')} →</Link>
        {askCycleId && <Link className="link" href={`/crops/${askCycleId}#record`}>{t('askAnExpert')} →</Link>}
        {collapsible && validUntil}
      </div>
    </>
  );

  if (collapsible) {
    return (
      <details className="task-more bulletin-fold" open>
        <summary>
          {title} · {points.length === 1 ? t('blPointCountOne') : t('blPointCount', { n: points.length })}
        </summary>
        {body}
      </details>
    );
  }
  return (
    <div className="bulletin-tile">
      <div className="row between">
        <strong>{title}</strong>
        {validUntil}
      </div>
      {body}
    </div>
  );
}
