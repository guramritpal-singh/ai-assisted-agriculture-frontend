'use client';

import { useState } from 'react';
import { ErrorBox } from '@/common/components/ui';
import { useAutoRefresh } from '@/common/hooks/useAutoRefresh';
import { useLoad } from '@/common/hooks/useLoad';
import { useI18n } from '@/common/i18n/i18n';
import { HelpTip } from '@/features/help/components/HelpTip';
import { aiSettingsPath, saveAiSettings } from '@/features/ask-expert/api/recordApi';
import type { AiSettings } from '@/features/ask-expert/model/types';

/** Sets whether a person sends every answer or the AI Expert sends those that pass its checks (admins only).
 *  What is shown is always what the server last confirmed. */
export function AiReplySettings() {
  const { t, date } = useI18n();
  const settings = useLoad<AiSettings>(aiSettingsPath, { keepDataOnError: true });
  // Another admin may switch it.
  useAutoRefresh(settings.reload, 30_000);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<unknown>();
  if (settings.error?.status === 404) return <p className="notice">{t('configAiUnavailable')}</p>;
  if (!settings.data) return settings.error ? <ErrorBox error={settings.error} retry={settings.reload} /> : null;
  const auto = settings.data.mode === 'auto';
  const holdChemicals = !!settings.data.holdChemicals;
  const { updatedByName: name, updatedAt } = settings.data;

  async function save(mode: AiSettings['mode'], hold: boolean) {
    setBusy(true);
    setError(undefined);
    try {
      settings.setData(await saveAiSettings({ mode, holdChemicals: hold }));
      // Drops a refresh still in flight, which could bring the old setting back.
      settings.reload();
    } catch (err) {
      setError(err);
    } finally {
      setBusy(false);
    }
  }

  function switchMode() {
    if (!auto && !window.confirm(t('replyAutoConfirm'))) return;
    save(auto ? 'in_person' : 'auto', holdChemicals);
  }

  return (
    <section className="card reply-mode" aria-label={t('replyModeTitle')}>
      <div className="row between">
        <div className="stack-sm">
          <p role="status"><strong>{t(auto ? 'replyModeAuto' : 'replyModePerson')}</strong></p>
          {updatedAt && (
            <p className="muted">
              {name ? t('replyChangedBy', { name, date: date(updatedAt) }) : t('replyChangedOn', { date: date(updatedAt) })}
            </p>
          )}
        </div>
        <div className="row">
          <button type="button" className="btn ghost" onClick={switchMode} disabled={busy}>
            {t(auto ? 'replyToPerson' : 'replyToAuto')}
          </button>
          <HelpTip id="admin-reply-mode" />
        </div>
      </div>
      <label className="check-row">
        <input type="checkbox" checked={holdChemicals} disabled={busy}
               onChange={(e) => save(settings.data!.mode, e.target.checked)} />
        <span>{t('replyHoldChemicals')} <span className="muted">{t('replyHoldHint')}</span></span>
      </label>
      {busy && <p className="muted" role="status">{t('saving')}</p>}
      <ErrorBox error={error} />
    </section>
  );
}
