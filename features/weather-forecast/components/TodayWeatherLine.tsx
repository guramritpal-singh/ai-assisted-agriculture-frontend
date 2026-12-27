'use client';

import Link from 'next/link';
import { useChoices } from '@/common/choices/choices';
import { useLoad } from '@/common/hooks/useLoad';
import { useI18n } from '@/common/i18n/i18n';
import { todayInPunjab } from '@/common/lib/dates';
import { forecastPath } from '../api/weatherApi';
import type { Forecast } from '../model/types';
import { ConditionIcon, conditionKeys } from './ConditionIcon';

/**
 * Today's weather in one line, for the head of another page: the sky, the day's highest and lowest temperature, and
 * the rain with its chance. It is for the first district the farmer has a field in, named when there are several, and
 * opens the weather page. Renders nothing without a fresh forecast for today: the weather page says why.
 */
export function TodayWeatherLine() {
  const { t } = useI18n();
  const { label } = useChoices();
  const forecast = useLoad<Forecast>(forecastPath);
  const today = todayInPunjab();
  const places = forecast.data?.places ?? [];
  const place = places.find((p) => p.available && !p.stale && p.days.some((d) => d.date === today));
  const day = place?.days.find((d) => d.date === today);
  if (!place || !day) return null;
  const degrees = (n: number | null) => (n == null ? '—' : t('weatherDegrees', { n: Math.round(n) }));
  return (
    <Link href="/weather" className="today-weather">
      <ConditionIcon condition={day.condition} size={20} />
      {places.length > 1 && <span>{label('district', place.district)}:</span>}
      <strong>{t(conditionKeys[day.condition] ?? 'wxUnknown')}</strong>
      <span>{degrees(day.maxTempC)} / {degrees(day.minTempC)}</span>
      {day.rainMm != null && (
        <span>
          {t('weatherRain')} {t('weatherMm', { n: Number(day.rainMm.toFixed(1)) })}
          {day.rainChance != null && <> ({t('weatherPercent', { n: Math.round(day.rainChance) })})</>}
        </span>
      )}
    </Link>
  );
}
