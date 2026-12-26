'use client';

import { Loading } from '@/common/components/ui';
import { useLoad } from '@/common/hooks/useLoad';
import { useI18n } from '@/common/i18n/i18n';
import { todayInPunjab } from '@/common/lib/dates';
import { cropsPath } from '@/features/crop/api/cropApi';
import type { Crop } from '@/features/crop/model/types';
import { HelpTip } from '@/features/help/components/HelpTip';
import { bulletinAdvicePath } from '../api/bulletinApi';
import type { BulletinAdvice } from '../model/types';

/**
 * The farmer's reading page: every live point of PAU's current bulletin that applies to them. A load error, which also
 * covers an older server without it, reads the same as having no points.
 */
export function FarmerBulletins() {
  const { t, pick, date } = useI18n();
  const advice = useLoad<BulletinAdvice[]>(bulletinAdvicePath);
  const crops = useLoad<Crop[]>(cropsPath);
  const today = todayInPunjab();
  const current = (advice.data ?? []).filter((a) => a.validTo >= today);
  const cropName = (a: BulletinAdvice) => {
    if (a.cropCode === 'all') return t('blAllHeading');
    const c = crops.data?.find((x) => x.code === a.cropCode);
    return c ? pick(c.nameEn, c.namePa) : a.cropLabel;
  };
  // The newest bulletin comes first, each under its own date and attribution.
  const bulletins = [...new Set(current.map((a) => a.bulletinId))].map((id) => current.filter((a) => a.bulletinId === id));
  return (
    <div className="stack-lg">
      <div className="stack">
        <h1>{t('blTitle')} <HelpTip id="pau-bulletin" /></h1>
        <p className="muted">{t('blFarmerIntro')}</p>
      </div>
      {!advice.data && !advice.error && <Loading />}
      {(advice.data || advice.error) && current.length === 0 && <div className="card empty"><p>{t('blNoneForYou')}</p></div>}
      {bulletins.map((items) => (
        <section key={items[0].bulletinId} className="card stack">
          <h2 className="bulletin-issued">{t('blBulletinOf', { date: date(items[0].issued) })}</h2>
          <div>
            {byCrop(items).map((points) => {
              const usual = usualValidTo(points);
              return (
                <div key={points[0].cropCode} className="bulletin-crop">
                  <div>
                    <h3>{cropName(points[0])}:</h3>
                    <small className="muted">{t('blValidUntil', { date: date(usual) })}</small>
                  </div>
                  <ul className="bulletin-points">
                    {points.map((a) => (
                      <li key={a.id}>
                        {pick(a.textEn, a.textPa)}
                        {a.validTo !== usual && <span className="muted"> {t('blUntil', { date: date(a.validTo) })}</span>}
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
          <p className="source">{t('blSourceLine', { date: date(items[0].issued) })}</p>
        </section>
      ))}
    </div>
  );
}

/** One group per crop, in the order the server first names each, except that the points for all crops lead. */
function byCrop(items: BulletinAdvice[]) {
  const groups = new Map<string, BulletinAdvice[]>();
  for (const a of items) groups.set(a.cropCode, [...(groups.get(a.cropCode) ?? []), a]);
  return [...groups.values()].sort((x, y) => Number(y[0].cropCode === 'all') - Number(x[0].cropCode === 'all'));
}

/** The last valid day most of these points share; on a tie, the one named first. */
function usualValidTo(points: BulletinAdvice[]) {
  const count = (day: string) => points.filter((a) => a.validTo === day).length;
  return points.reduce((best, a) => (count(a.validTo) > count(best) ? a.validTo : best), points[0].validTo);
}
