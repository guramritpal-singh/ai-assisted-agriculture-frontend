'use client';

import { useState } from 'react';
import { ApiError } from '@/common/api/client';
import { ErrorBox, useSubmit } from '@/common/components/ui';
import { useI18n } from '@/common/i18n/i18n';
import { PageDialog } from '@/features/crop/components/PageDialog';
import { reportProblem } from '../api/problemReportApi';
import { REASON_KEYS, REASONS } from '../model/reasons';
import type { ProblemReason } from '../model/types';

/** "Report a problem" with one task: what is wrong with it in the app, not a question about the farmer's own crop. */
export function ReportProblemDialog({ taskId, taskTitle, defaultReason, onSent, onClose }: {
  taskId: string; taskTitle: string; defaultReason?: ProblemReason;
  /** The report was saved, or the server already has one: read the crop's reports again. */
  onSent: () => void;
  onClose: () => void;
}) {
  const { t } = useI18n();
  const [reason, setReason] = useState<ProblemReason | undefined>(defaultReason);
  const [note, setNote] = useState('');
  const [noteMissing, setNoteMissing] = useState(false);
  const { busy, error, onSubmit } = useSubmit(async () => {
    // The radios are required, so the browser does not submit without one.
    if (!reason) return false;
    if (reason === 'other' && !note.trim()) {
      setNoteMissing(true);
      return false;
    }
    try {
      await reportProblem(taskId, { reason, note: note.trim() || null });
    } catch (e) {
      if (!(e instanceof ApiError) || e.status !== 409) throw e;
      onSent();
      throw new ApiError(t('prAlready'), 409);
    }
    return true;
  }, (sent, form) => {
    if (!sent) return;
    onSent();
    form.closest('dialog')?.close();
  });

  return (
    <PageDialog title={t('prTitle')} onClose={onClose}>
      <form className="stack" onSubmit={onSubmit}>
        <div className="stack-sm problem-head">
          <h2>{t('prTitle')}</h2>
          <strong>{taskTitle}</strong>
          <span className="muted">{t('prIntro')}</span>
        </div>
        <fieldset className="problem-reasons">
          <legend className="sr-only">{t('prReasonLegend')}</legend>
          {REASONS.map((r) => (
            <label key={r} className="check-row">
              <input type="radio" name="reason" required checked={reason === r}
                     onChange={() => { setReason(r); setNoteMissing(false); }} />
              <span>{t(REASON_KEYS[r])}</span>
            </label>
          ))}
        </fieldset>
        <label className="field">
          <span className="field-label">{t('prNote')}{reason !== 'other' && <em> · {t('optional')}</em>}</span>
          <textarea rows={3} maxLength={1000} required={reason === 'other'} value={note}
                    onChange={(e) => { setNote(e.target.value); setNoteMissing(false); }} />
          {noteMissing && <span className="field-error" role="alert">{t('prNoteNeeded')}</span>}
        </label>
        <ErrorBox error={error} />
        <div className="row">
          <button className="btn" disabled={busy}>{t('prSend')}</button>
          <button type="button" className="btn ghost" disabled={busy}
                  onClick={(e) => e.currentTarget.closest('dialog')?.close()}>{t('cancel')}</button>
        </div>
      </form>
    </PageDialog>
  );
}
