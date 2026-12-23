'use client';

import { useI18n } from '@/common/i18n/i18n';
import { AiWeatherList } from '@/features/ask-expert/components/AiWeatherList';
import { HelpTip } from '@/features/help/components/HelpTip';
import { StaffOnly } from '../components/StaffOnly';

/** The AI Expert's weather notices, for experts to approve or reject. */
export default function WeatherNoticesPage() {
  const { t } = useI18n();
  return (
    <StaffOnly>
      <div className="stack-lg">
        <h1>{t('tabAiWeather')} <HelpTip id="expert-ai-weather" /></h1>
        <AiWeatherList />
      </div>
    </StaffOnly>
  );
}
