'use client';

import Link from 'next/link';
import { useState } from 'react';
import { ErrorBox, StatusChip } from '@/common/components/ui';
import { useI18n } from '@/common/i18n/i18n';
import { updateTask } from '../api/cropApi';
import type { Calendar, Task } from '../model/types';

const SOWN_AT_START = 'Recorded when this crop record was created.';
const PAST_AT_START = 'Window had already passed when this crop record was created.';

/** One task with its window, what to do, and buttons to mark it. Every change answers with the whole updated calendar. */
export function TaskItem({ task, cycleId, onChange, photoHref, readOnly = false }: {
  task: Task; cycleId: string; onChange: (calendar: Calendar) => void; photoHref?: string;
  /** An expert looking at a farmer's crop: no Done / Skip / Add photo. */
  readOnly?: boolean;
}) {
  const { t, pick, date } = useI18n();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<unknown>();
  const open = task.status === 'pending' || task.status === 'overdue';
  // The backend writes these two notes itself, in English; the farmer's own notes are shown as written.
  const noteText = (notes: string) => notes === SOWN_AT_START ? t('noteSownAtStart')
    : notes === PAST_AT_START ? t('notePastAtStart') : notes;

  async function mark(status: 'pending' | 'done' | 'skipped') {
    setBusy(true);
    setError(undefined);
    try {
      onChange(await updateTask(task.id, status));
    } catch (e) {
      setError(e);
    } finally {
      setBusy(false);
    }
  }

  return (
    <li className={`task task-${task.status}`}>
      <div className="task-head">
        <span className={`kind kind-${task.kind}`} aria-hidden />
        <div className="task-title">
          <strong>{pick(task.titleEn, task.titlePa)}</strong>
          <span className="muted">{t('windowRange', { from: date(task.windowStart), to: date(task.windowEnd) })}</span>
        </div>
        <StatusChip status={task.status} />
      </div>
      {(task.instructionsMd || task.photoGuide || task.notes) && (
        <details className="task-more">
          <summary>{t('advice')}</summary>
          {task.instructionsMd && <p>{pick(task.instructionsMd, task.instructionsPa)}</p>}
          {task.requiresPhoto && task.photoGuide && <p><strong>{t('photoGuide')}:</strong> {pick(task.photoGuide, task.photoGuidePa)}</p>}
          {task.notes && <p className="muted">{noteText(task.notes)}</p>}
          {task.sourceRef && <p className="source">{t('source')}: {pick(task.sourceRef, task.sourceRefPa)}</p>}
        </details>
      )}
      {!readOnly && <div className="task-actions">
        {open ? (
          <>
            <button type="button" className="btn" disabled={busy} onClick={() => mark('done')}>{t('taskDone')}</button>
            <button type="button" className="btn ghost" disabled={busy} onClick={() => mark('skipped')}>{t('taskSkip')}</button>
          </>
        ) : (
          <button type="button" className="btn ghost" disabled={busy} onClick={() => mark('pending')}>{t('taskUndo')}</button>
        )}
        {task.requiresPhoto && (
          <Link className="btn ghost" href={photoHref ?? `/crops/${cycleId}?task=${task.id}#record`}>{t('taskAddPhoto')}</Link>
        )}
      </div>}
      {!readOnly && <ErrorBox error={error} />}
    </li>
  );
}
