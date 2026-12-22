'use client';

import { useI18n, WEEKDAYS, type Key } from '@/common/i18n/i18n';
import { addDays, timeInPunjab, todayInPunjab, weekdayOf } from '@/common/lib/dates';
import type { ForecastDay, ForecastPlace } from '../model/types';
import styles from '../weather.module.css';
import { ConditionIcon, conditionKeys } from './ConditionIcon';

/** From this much rain a day is marked as a rain day (the India Meteorological Department's "rainy day"). */
const RAIN_DAY_MM = 2.5;

/** A missing number is a dash, never 0. Whole numbers, except rain, which keeps one decimal. */
function useAmounts() {
  const { t } = useI18n();
  return (value: number | null | undefined, unit: Key, decimals = 0) =>
    value == null ? '—' : t(unit, { n: Number(value.toFixed(decimals)) });
}

function Day({ day, today }: { day: ForecastDay; today: string }) {
  const { t, lang, date } = useI18n();
  const amount = useAmounts();
  const wet = day.rainMm != null && day.rainMm >= RAIN_DAY_MM;
  const name = day.date === today ? t('weatherToday')
    : day.date === addDays(today, 1) ? t('weatherTomorrow')
    : `${WEEKDAYS[lang][weekdayOf(day.date)]}, ${date(day.date)}`;
  return (
    <li className={wet ? `${styles.day} ${styles.wet}` : styles.day}>
      <div className={styles.dayHead}>
        <h4>{name}</h4>
        {wet && <span className={styles.badge}>{t('weatherRainDay')}</span>}
      </div>
      <p className={styles.rain}>
        <span>{t('weatherRain')}</span>
        <strong>{amount(day.rainMm, 'weatherMm', 1)}</strong>
        <span>{t('weatherChance')}: <b>{amount(day.rainChance, 'weatherPercent')}</b></span>
      </p>
      <p className={styles.condition}>
        <ConditionIcon condition={day.condition} />
        <span>{t(conditionKeys[day.condition] ?? 'wxUnknown')}</span>
      </p>
      <dl className={styles.facts}>
        <div><dt>{t('weatherMax')}</dt><dd>{amount(day.maxTempC, 'weatherDegrees')}</dd></div>
        <div><dt>{t('weatherMin')}</dt><dd>{amount(day.minTempC, 'weatherDegrees')}</dd></div>
        <div><dt>{t('weatherWind')}</dt><dd>{amount(day.windKmh, 'weatherKmh')}</dd></div>
        <div><dt>{t('weatherGusts')}</dt><dd>{amount(day.gustKmh, 'weatherKmh')}</dd></div>
        <div>
          <dt>{t('weatherHumidity')}</dt>
          <dd>{amount(day.humidityMin, 'weatherPercent')} – {amount(day.humidityMax, 'weatherPercent')}</dd>
        </div>
      </dl>
    </li>
  );
}

/** One district's weather now and for the coming days. */
export function PlaceForecast({ place, title, retry }: { place: ForecastPlace; title: string; retry: () => void }) {
  const { t, date } = useI18n();
  const amount = useAmounts();
  const today = todayInPunjab();
  const updated = place.updatedAt ? `${date(timeInPunjab(place.updatedAt).date)}, ${timeInPunjab(place.updatedAt).time}` : '—';
  // An old forecast can begin before today; days that have passed are not shown.
  const days = place.days.filter((d) => d.date >= today);
  const now = place.current;
  return (
    <section className="card stack" aria-labelledby={`place-${place.district}`}>
      <div>
        <h2 id={`place-${place.district}`}>{title}</h2>
        <p className="muted">{place.fieldNames.join(', ')}</p>
      </div>
      <p className="muted">{t('weatherUpdated', { time: updated })}</p>
      {!place.available ? (
        <div className="notice">
          <p>{t('weatherUnavailable')}</p>
          <button type="button" className="link" onClick={retry}>{t('retry')}</button>
        </div>
      ) : (
        <>
          {place.stale && (
            <div className="notice" role="status">
              <p>{t('weatherStale', { time: updated })}</p>
              <button type="button" className="link" onClick={retry}>{t('retry')}</button>
            </div>
          )}
          {now && (
            <div>
              <h3 className="eyebrow">{t(place.stale ? 'weatherThen' : 'weatherNow')}</h3>
              <div className={styles.now}>
                <p className={styles.nowMain}>
                  <ConditionIcon condition={now.condition} size={40} />
                  <strong>{amount(now.tempC, 'weatherDegrees')}</strong>
                  <span>{t(conditionKeys[now.condition] ?? 'wxUnknown')}</span>
                </p>
                <dl className={styles.facts}>
                  <div><dt>{t('weatherHumidity')}</dt><dd>{amount(now.humidity, 'weatherPercent')}</dd></div>
                  <div><dt>{t('weatherWind')}</dt><dd>{amount(now.windKmh, 'weatherKmh')}</dd></div>
                </dl>
              </div>
            </div>
          )}
          {days.length > 0 && (
            <div>
              <h3 className="eyebrow">{t('weatherDays')}</h3>
              <ul className={styles.days}>
                {days.map((d) => <Day key={d.date} day={d} today={today} />)}
              </ul>
            </div>
          )}
        </>
      )}
    </section>
  );
}
