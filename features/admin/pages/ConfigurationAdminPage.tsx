'use client';

import { useI18n } from '@/common/i18n/i18n';
import { AdminGate } from '../components/AdminGate';
import { AiReplySettings } from '../components/AiReplySettings';
import { AppSettingsSections } from '../components/AppSettingsSections';

/** The app's settings, one section each. Add a setting as another section here. */
export default function ConfigurationAdminPage() {
  const { t } = useI18n();
  return (
    <AdminGate title={t('navConfiguration')} intro={t('configIntro')} needsLibrary={false}>
      <section className="stack" aria-labelledby="config-ai-replies">
        <h2 id="config-ai-replies">{t('configAiReplies')}</h2>
        <AiReplySettings />
      </section>
      <AppSettingsSections />
    </AdminGate>
  );
}
