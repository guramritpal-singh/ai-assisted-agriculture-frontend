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
 * The farmer's reading page: every live point of PAU's published bulletins that applies to them. A load error, which also
 * covers an older server without it, reads the same as having no points.
 */
export function FarmerBulletins() {
  const { t, pick, date } = useI18n();
  const advice = useLoad<BulletinAdvice[]>(bulletinAdvicePath);
  const crops = useLoad<Crop[]>(cropsPath);
  const today = todayInPunjab();
  const current = (advice.data ?? []).filter((a) => a.validTo >= today);
  const cropName = (a: BulletinAdvice) => {
    if (a.cropCode === 'all') return t('allCrops');
    const c = crops.data?.find((x) => x.code === a.cropCode);
    return c ? pick(c.nameEn, c.namePa) : a.cropLabel;
  };
  // The newest bulletin comes first and its items are together, each group under its own attribution.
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
          <ul className="stack">
            {items.map((a) => (
              <li key={a.id} className="stack-sm">
                <div className="row">
                  <strong>{cropName(a)}</strong>
                  {a.effect !== 'info' && (
                    <span className={`chip ${a.effect === 'do_now' ? 'chip-warning' : 'chip-pending'}`}>
                      {t(a.effect === 'do_now' ? 'blEffectDoNow' : 'blEffectWait')}
                    </span>
                  )}
                </div>
                <span>{pick(a.textEn, a.textPa)}</span>
                <small className="muted">{t('blValidUntil', { date: date(a.validTo) })}</small>
              </li>
            ))}
          </ul>
          <p className="source">{t('blSourceLine', { date: date(items[0].issued) })}</p>
        </section>
      ))}
    </div>
  );
}
