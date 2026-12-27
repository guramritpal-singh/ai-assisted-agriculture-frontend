import { useChoices } from '@/common/choices/choices';
import { useI18n } from '@/common/i18n/i18n';
import type { TaskWeather } from '../model/types';

/** What the district's forecast says about a task: do it now, or wait. */
export function WeatherNotice({ weather }: { weather: TaskWeather }) {
  const { t, pick, date } = useI18n();
  const { label } = useChoices();
  const first = weather.days[0];
  const last = weather.days[weather.days.length - 1];
  const days = first === last ? date(first) : t('windowRange', { from: date(first), to: date(last) });
  const bulletin = weather.source === 'bulletin';
  return (
    <div className="notice">
      <p><span className={`chip ${weather.effect === 'do_now' ? 'chip-warning' : 'chip-pending'}`}>
        {t(weather.effect === 'do_now' ? 'weatherDoNow' : 'weatherWait')}
      </span></p>
      <p>{pick(weather.messageEn, weather.messagePa)}</p>
      <p className="muted">
        {bulletin
          ? <>{t('blNoticeFrom')}{weather.issued && `, ${date(weather.issued)}`} · {days}</>
          : t('weatherForecastFor', { district: label('district', weather.district), days })}
      </p>
      {weather.byAi && !bulletin && <p className="muted">{t('weatherByAi')}</p>}
    </div>
  );
}
