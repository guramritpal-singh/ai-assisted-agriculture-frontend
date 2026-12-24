'use client';

import { useState } from 'react';
import { ApiError } from '@/common/api/client';
import { ErrorBox, useSubmit } from '@/common/components/ui';
import { useI18n, type Key } from '@/common/i18n/i18n';
import { todayInPunjab } from '@/common/lib/dates';
import { answerMissedIrrigation } from '../api/cropApi';
import type { Calendar, MissedAnswer, Task } from '../model/types';

const ANSWERS: [MissedAnswer, Key][] = [
  ['irrigated', 'missedYes'], ['rained', 'missedRained'], ['no_water', 'missedNoWater'], ['other', 'missedOther'],
];

/** A refused answer in the farmer's language (the server writes English only); other errors are unchanged. */
function answerError(error: unknown, t: (key: Key) => string): unknown {
  if (!(error instanceof ApiError)) return error;
  if (error.status === 409 && /only for a wheat irrigation/i.test(error.message)) return new ApiError(t('missedNotAsked'), 409);
  if (error.status === 409 && /already recorded/i.test(error.message)) return new ApiError(t('irrigationTwice'), 409);
  if (error.status === 400 && (error.fields.irrigatedOn || error.fields.rainedOn || /date/i.test(error.message))) {
    return new ApiError(t('irrigationDateRefused'), 400);
  }
  return error;
}

/** "Did you irrigate?", asked on an overdue wheat irrigation in place of Done and Skip. */
export function MissedIrrigationForm({ task, sowingDate, onAnswered }: {
  task: Task; sowingDate?: string; onAnswered: (calendar: Calendar, answer: MissedAnswer) => void;
}) {
  const { t } = useI18n();
  const [answer, setAnswer] = useState<MissedAnswer>();
  const today = todayInPunjab();

  const { busy, error, onSubmit, setError } = useSubmit(async (form) => {
    const data = new FormData(form);
    const day = String(data.get('day') ?? '');
    const calendar = await answerMissedIrrigation(task.id, {
      answer: answer!,
      irrigatedOn: answer === 'irrigated' ? day : undefined,
      rainedOn: answer === 'rained' ? day : undefined,
      note: answer === 'other' ? String(data.get('note') ?? '').trim() : undefined,
    });
    return { calendar, answer: answer! };
  }, (sent) => onAnswered(sent.calendar, sent.answer));

  return (
    <form className="stack" onSubmit={onSubmit}>
      <fieldset className="missed-question">
        <legend>{t('didIrrigate')}</legend>
        {ANSWERS.map(([value, label]) => (
          <label key={value} className="check-row">
            <input type="radio" name={`answer-${task.id}`} required checked={answer === value}
                   onChange={() => { setAnswer(value); setError(undefined); }} />
            {t(label)}
          </label>
        ))}
      </fieldset>
      {(answer === 'irrigated' || answer === 'rained') && (
        <label className="field" key={answer}>
          <span className="field-label">{t(answer === 'irrigated' ? 'whenIrrigated' : 'missedRainDay')}</span>
          <input name="day" type="date" required defaultValue={today} min={sowingDate} max={today} />
        </label>
      )}
      {answer === 'other' && (
        <label className="field">
          <span className="field-label">{t('missedNoteLabel')}</span>
          {/* The pattern refuses a note of spaces only. */}
          <input name="note" required maxLength={300} pattern=".*\S.*" />
        </label>
      )}
      {answer && (
        <div className="task-actions">
          <button className="btn" disabled={busy}>{t('save')}</button>
        </div>
      )}
      <ErrorBox error={answerError(error, t)} />
    </form>
  );
}
