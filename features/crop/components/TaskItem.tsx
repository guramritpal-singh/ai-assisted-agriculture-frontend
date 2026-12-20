'use client';

import Link from 'next/link';
import { useState } from 'react';
import { ErrorBox, StatusChip } from '@/common/components/ui';
import { useI18n } from '@/common/i18n/i18n';
import { updateTask } from '../api/cropApi';
import type { Calendar, Task } from '../model/types';

/** One task with its window, what to do, and buttons to mark it. Every change answers with the whole updated calendar. */
export function TaskItem({ task, cycleId, onChange, photoHref }: {
  task: Task; cycleId: string; onChange: (calendar: Calendar) => void; photoHref?: string;
}) {
  const { t, pick, date } = useI18n();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<unknown>();
  const open = task.status === 'pending' || task.status === 'overdue';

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
          {task.instructionsMd && <p>{task.instructionsMd}</p>}
          {task.requiresPhoto && task.photoGuide && <p><strong>{t('photoGuide')}:</strong> {task.photoGuide}</p>}
          {task.notes && <p className="muted">{task.notes}</p>}
          {task.sourceRef && <p className="source">{t('source')}: {task.sourceRef}</p>}
        </details>
      )}
      <div className="task-actions">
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
      </div>
      <ErrorBox error={error} />
    </li>
  );
}
