'use client';

import { useState } from 'react';
import { useLoad } from '@/common/hooks/useLoad';
import { useI18n } from '@/common/i18n/i18n';
import { todayInPunjab } from '@/common/lib/dates';
import type { Crop } from '@/features/crop/model/types';
import { bulletinAdvicePath } from '../api/bulletinApi';
import type { BulletinAdvice } from '../model/types';

const SHOWN = 3;

/**
 * "This week from PAU" on Today: the published bulletin advice that applies to this farmer. Like the alerts it shows
 * nothing when it cannot be loaded, which also covers an older server without it.
 */
export function PauThisWeek({ crops }: { crops?: Crop[] }) {
  const { t, pick, date } = useI18n();
  const advice = useLoad<BulletinAdvice[]>(bulletinAdvicePath);
  const [all, setAll] = useState(false);
  const today = todayInPunjab();
  const current = (advice.data ?? []).filter((a) => a.validTo >= today);
  if (current.length === 0) return null;
  const shown = all ? current : current.slice(0, SHOWN);
  const cropName = (a: BulletinAdvice) => {
    if (a.cropCode === 'all') return t('allCrops');
    const c = crops?.find((x) => x.code === a.cropCode);
    return c ? pick(c.nameEn, c.namePa) : a.cropLabel;
  };
  // The newest bulletin comes first and its items are together, each group under its own attribution.
  const bulletins = [...new Set(shown.map((a) => a.bulletinId))].map((id) => shown.filter((a) => a.bulletinId === id));
  return (
    <section className="card stack">
      <h2>{t('blThisWeek')}</h2>
      {bulletins.map((items) => (
        <div key={items[0].bulletinId} className="stack">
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
        </div>
      ))}
      {current.length > SHOWN && (
        <div>
          <button type="button" className="link" aria-expanded={all} onClick={() => setAll(!all)}>
            {all ? t('blShowFewer') : t('blShowAll', { n: current.length })}
          </button>
        </div>
      )}
    </section>
  );
}
