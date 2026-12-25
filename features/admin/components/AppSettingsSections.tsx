'use client';

import { useState } from 'react';
import { ErrorBox } from '@/common/components/ui';
import { useAutoRefresh } from '@/common/hooks/useAutoRefresh';
import { useLoad } from '@/common/hooks/useLoad';
import { useI18n } from '@/common/i18n/i18n';
import { HelpTip } from '@/features/help/components/HelpTip';
import { appSettingsPath, saveAppSetting } from '../api/appSettingsApi';
import type { AppSetting, AppSettingKey } from '../model/types';

/** The sections of the page and the settings in each, in the order shown. */
const SECTIONS = [
  { id: 'config-ai', title: 'configAiFeatures', help: 'admin-settings-ai',
    rows: [['aiexpert.enabled', 'configAiDrafts'], ['aiweather.enabled', 'configAiWeather']] },
  { id: 'config-advice', title: 'configAdvice', help: 'admin-settings-advice',
    rows: [['recommendation.enabled', 'configScoring'], ['recommendation.min-score', 'configMinScore']] },
  { id: 'config-notifications', title: 'configNotifications', help: 'admin-settings-notifications',
    rows: [['notification.task-reminders.enabled', 'configReminders'], ['notification.rain-warnings.enabled', 'configRainWarnings'],
      ['notification.push.enabled', 'configPush'],
      ['notification.live.enabled', 'configLive']] },
  { id: 'config-chat', title: 'configChat', help: 'admin-settings-chat',
    rows: [['chat.daily-limit', 'configChatFarmer'], ['chat.expert-daily-limit', 'configChatExpert']] },
] as const;

/** The settings stored in the database (admins only). What is shown is always what the server last confirmed. */
export function AppSettingsSections() {
  const { t } = useI18n();
  const settings = useLoad<AppSetting[]>(appSettingsPath, { keepDataOnError: true });
  // Another admin may change them.
  useAutoRefresh(settings.reload, 30_000);
  if (settings.error?.status === 404) return <p className="notice">{t('configSettingsUnavailable')}</p>;
  if (!settings.data) return settings.error ? <ErrorBox error={settings.error} retry={settings.reload} /> : null;

  async function save(key: AppSettingKey, value: string) {
    settings.setData(await saveAppSetting(key, value));
    // Drops a refresh still in flight, which could bring the old setting back.
    settings.reload();
  }

  return (
    <>
      {SECTIONS.map((section) => (
        <section key={section.id} className="stack" aria-labelledby={section.id}>
          <div className="row">
            <h2 id={section.id}>{t(section.title)}</h2>
            <HelpTip id={section.help} />
          </div>
          <div className="card stack">
            {section.rows.map(([key, label]) => {
              const setting = settings.data!.find((s) => s.key === key);
              return setting && <Row key={key} setting={setting} label={t(label)} save={save} />;
            })}
          </div>
        </section>
      ))}
    </>
  );
}

/** An on/off setting saves when ticked; a number when Save is pressed. */
function Row({ setting, label, save }: {
  setting: AppSetting; label: string; save: (key: AppSettingKey, value: string) => Promise<void>;
}) {
  const { t, date } = useI18n();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<unknown>();
  // What is being typed; null while the stored number is shown.
  const [draft, setDraft] = useState<string | null>(null);
  const { key, value, updatedByName: name, updatedAt } = setting;

  async function change(next: string) {
    setBusy(true);
    setError(undefined);
    try {
      await save(key, next);
      setDraft(null);
    } catch (err) {
      setError(err);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="stack-sm">
      {setting.type === 'boolean' ? (
        <label className="check-row">
          <input type="checkbox" role="switch" checked={value === 'true'} disabled={busy}
                 onChange={(e) => change(String(e.target.checked))} />
          <span>{label}</span>
        </label>
      ) : (
        <form className="row" onSubmit={(e) => { e.preventDefault(); if (draft !== null) change(draft); }}>
          <label className="field">
            <span className="field-label">{label}</span>
            <input type="number" inputMode="numeric" required step={1} min={setting.min ?? undefined}
                   max={setting.max ?? undefined} value={draft ?? value} disabled={busy}
                   onChange={(e) => setDraft(e.target.value)} />
          </label>
          <button type="submit" className="btn ghost" disabled={busy || draft === null || draft === value}>{t('save')}</button>
        </form>
      )}
      {updatedAt && (
        <p className="muted">
          {name ? t('replyChangedBy', { name, date: date(updatedAt) }) : t('replyChangedOn', { date: date(updatedAt) })}
        </p>
      )}
      {busy && <p className="muted" role="status">{t('saving')}</p>}
      <ErrorBox error={error} />
    </div>
  );
}
