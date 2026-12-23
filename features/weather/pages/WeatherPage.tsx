'use client';

import Link from 'next/link';
import { useChoices } from '@/common/choices/choices';
import { ErrorBox, Loading } from '@/common/components/ui';
import { useLoad } from '@/common/hooks/useLoad';
import { useI18n } from '@/common/i18n/i18n';
import { HelpTip } from '@/features/help/components/HelpTip';
import { forecastPath } from '../api/weatherApi';
import { PlaceForecast } from '../components/PlaceForecast';
import type { Forecast } from '../model/types';
import styles from '../weather.module.css';

/** The forecast for the districts of the farmer's fields. Facts only: advice will come from expert-checked PAU rules. */
export default function WeatherPage() {
  const { t } = useI18n();
  const { label } = useChoices();
  const forecast = useLoad<Forecast>(forecastPath);

  return (
    <div className="stack-lg">
      <h1>{t('weatherTitle')}<HelpTip id="weather" /></h1>
      <ErrorBox error={forecast.error} retry={forecast.reload} />
      {!forecast.data && !forecast.error && <Loading />}
      {forecast.data?.places.length === 0 && (
        <div className="card empty">
          <p>{t('weatherNoPlaces')}</p>
          <Link className="btn" href="/fields">{t('weatherGoFields')}</Link>
        </div>
      )}
      {forecast.data && forecast.data.places.length > 0 && (
        <>
          {forecast.data.places.map((p) => (
            <PlaceForecast key={p.district} place={p} title={label('district', p.district)} retry={forecast.reload} />
          ))}
          <p className="muted">{t('weatherNote')}</p>
        </>
      )}
      {forecast.data && (
        <p className={styles.credit}>
          <a href="https://open-meteo.com/" target="_blank" rel="noreferrer">{t('weatherCredit')}</a>
        </p>
      )}
    </div>
  );
}
