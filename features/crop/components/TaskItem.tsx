'use client';

import Link from 'next/link';
import { useState, type FormEvent } from 'react';
import { ApiError } from '@/common/api/client';
import { ErrorBox, StatusChip } from '@/common/components/ui';
import { useI18n } from '@/common/i18n/i18n';
import { todayInPunjab } from '@/common/lib/dates';
import { WHEAT_IRRIGATION_CODES } from '@/features/irrigation/model/types';
import { AdviceHeld } from '@/features/advice/components/AdviceHeld';
import { ConfidenceTag } from '@/features/advice/components/ConfidenceTag';
import { HelpTip } from '@/features/help/components/HelpTip';
import { updateTask } from '../api/cropApi';
import type { Calendar, Task } from '../model/types';

const SOWN_AT_START = 'Recorded when this crop record was created.';
const PAST_AT_START = 'Window had already passed when this crop record was created.';

/** One task with its window, what to do, and buttons to mark it. Every change answers with the whole updated calendar. */
export function TaskItem({ task, cycleId, sowingDate, onChange, photoHref, readOnly = false }: {
  task: Task; cycleId: string; sowingDate?: string; onChange: (calendar: Calendar) => void; photoHref?: string;
  /** An expert looking at a farmer's crop: no Done / Skip / Ask Expert. */
  readOnly?: boolean;
}) {
  const { t, pick, date } = useI18n();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<unknown>();
  // Done on a wheat irrigation first asks which day it was.
  const [asking, setAsking] = useState(false);
  const irrigation = WHEAT_IRRIGATION_CODES.includes(task.code);
  const open = task.status === 'pending' || task.status === 'overdue';
  // The backend writes these two notes itself, in English; the farmer's own notes are shown as written.
  const noteText = (notes: string) => notes === SOWN_AT_START ? t('noteSownAtStart')
    : notes === PAST_AT_START ? t('notePastAtStart') : notes;

  // Advice farmers do not get: the server sends them no text, and sends experts and admins all of it.
  const held = !!task.adviceState && task.adviceState !== 'shown';
  const hasText = !!(task.instructionsMd || task.photoGuide);
  // The line in place of the advice then links to an expert, by the same form the Ask Expert button opens.
  const asksExpert = held && !hasText && task.adviceState !== 'checking';
  // Farmers read how to take the photo from the "?" by Ask Expert; only a read-only card, with no button, has it in Advice.
  const guideInAdvice = readOnly && task.requiresPhoto && !!task.photoGuide;

  async function mark(status: 'pending' | 'done' | 'skipped', doneOn?: string) {
    setBusy(true);
    setError(undefined);
    try {
      onChange(await updateTask(task.id, status, doneOn));
      setAsking(false);
    } catch (e) {
      setError(e);
    } finally {
      setBusy(false);
    }
  }

  const saveDate = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    mark('done', (e.currentTarget.elements.namedItem('doneOn') as HTMLInputElement).value);
  };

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
      {held && !hasText ? (
        <>
          <AdviceHeld state={task.adviceState!}
                      askHref={readOnly ? undefined : photoHref ?? `/crops/${cycleId}?task=${task.id}#record`} />
          {task.notes && <p className="muted">{noteText(task.notes)}</p>}
        </>
      ) : (task.instructionsMd || task.notes || guideInAdvice) && (
        <details className="task-more" open>
          <summary>
            {t('advice')}
            {typeof task.confidence === 'number' && <> <ConfidenceTag n={task.confidence} /></>}
            {held && <> <span className="chip chip-warning">{t('farmersNotSee')}</span></>}
          </summary>
          {task.instructionsMd && <p>{pick(task.instructionsMd, task.instructionsPa)}</p>}
          {guideInAdvice && <p><strong>{t('photoGuide')}:</strong> {pick(task.photoGuide!, task.photoGuidePa)}</p>}
          {task.notes && <p className="muted">{noteText(task.notes)}</p>}
          {task.sourceRef && <p className="source">{t('source')}: {pick(task.sourceRef, task.sourceRefPa)}</p>}
        </details>
      )}
      {task.status === 'done' && task.irrigatedOn && <p>{t('irrigatedOn', { date: date(task.irrigatedOn) })}</p>}
      {!readOnly && asking && open && (
        <form className="stack" onSubmit={saveDate}>
          <label className="field">
            <span className="field-label">{t('whenIrrigated')}</span>
            <input name="doneOn" type="date" required autoFocus defaultValue={todayInPunjab()} min={sowingDate}
                   max={todayInPunjab()} />
          </label>
          <div className="task-actions">
            <button className="btn" disabled={busy}>{t('save')}</button>
            <button type="button" className="btn ghost" disabled={busy}
                    onClick={() => { setAsking(false); setError(undefined); }}>{t('cancel')}</button>
          </div>
        </form>
      )}
      {!readOnly && !(asking && open) && <div className="task-actions">
        {open ? (
          <>
            <button type="button" className="btn" disabled={busy} onClick={() => (irrigation ? setAsking(true) : mark('done'))}>{t('taskDone')}</button>
            <button type="button" className="btn ghost" disabled={busy} onClick={() => mark('skipped')}>{t('taskSkip')}</button>
          </>
        ) : (
          <button type="button" className="btn ghost" disabled={busy} onClick={() => mark('pending')}>{t('taskUndo')}</button>
        )}
        {task.requiresPhoto && !asksExpert && (
          <span className="task-photo">
            <Link className="btn ghost" href={photoHref ?? `/crops/${cycleId}?task=${task.id}#record`}>{t('taskAskExpert')}</Link>
            {task.photoGuide && <HelpTip title={t('photoGuide')} text={pick(task.photoGuide, task.photoGuidePa)} />}
          </span>
        )}
      </div>}
      {!readOnly && <ErrorBox error={asking && error instanceof ApiError && error.status === 409 ? new ApiError(t('irrigationTwice'), 409) : error} />}
    </li>
  );
}
