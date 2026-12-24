'use client';

import { useState } from 'react';
import { ErrorBox, Field, StatusChip, useSubmit } from '@/common/components/ui';
import { useI18n } from '@/common/i18n/i18n';
import { isStageTask } from '@/features/crop/model/followUp';
import type { Task } from '@/features/crop/model/types';
import { addObservation, giveFeedback } from '../api/recordApi';
import type { Advice, Feedback, Observation } from '../model/types';
import { HelpTip } from '@/features/help/components/HelpTip';
import { MicButton, MicStatus } from '@/features/ask-ai-chat/components/MicButton';
import { useSpeechInput } from '@/features/ask-ai-chat/components/useSpeechInput';

/** Phone photos are often 4–8 MB. Send a 1600-pixel JPEG instead: plenty for a leaf, and quick on a rural connection. */
async function shrink(file: File): Promise<Blob> {
  try {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, 1600 / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    canvas.getContext('2d')!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob | null>((ok) => canvas.toBlob(ok, 'image/jpeg', 0.85));
    return blob ?? file;
  } catch {
    return file; // the server checks the type and says so if it cannot take it
  }
}

export function RecordForm({ cycleId, tasks, taskId, onAdded, inDialog, fixedTask = false }: {
  cycleId: string; tasks: Task[]; taskId?: string; onAdded: (o: Observation) => void;
  /** In a dialog over a page: no card of its own, and no id, which the crop page's own form already has. */
  inDialog?: boolean;
  /** Opened from a task's own button: the task is shown, not chosen from a list. */
  fixedTask?: boolean;
}) {
  const { t, pick } = useI18n();
  const [preview, setPreview] = useState<string>();
  const [noInput, setNoInput] = useState(false);
  // A question cannot be about a follow-up task: the server refuses its id.
  const choosable = tasks.filter(isStageTask);
  // The note is typed or spoken (the mic adds what is said after what is already there).
  const [note, setNote] = useState('');
  const setNoteFrom = (value: string) => { setNote(value); setNoInput(false); };
  const { busy, error, onSubmit } = useSubmit(async (form) => {
    const data = new FormData(form);
    const file = data.get('photo') as File | null;
    const text = String(data.get('text') ?? '').trim();
    if ((!file || file.size === 0) && !text) {
      setNoInput(true);
      throw undefined;
    }
    const body = new FormData();
    if (data.get('taskId')) body.set('taskId', String(data.get('taskId')));
    if (text) body.set('text', text);
    if (file && file.size > 0) body.set('photo', await shrink(file), 'photo.jpg');
    return addObservation(cycleId, body);
  }, (o, form) => {
    form.reset();
    setNote('');
    setPreview(undefined);
    onAdded(o);
  });
  const speech = useSpeechInput(note, setNoteFrom, busy);

  return (
    <form className={inDialog ? 'stack' : 'card stack'} id={inDialog ? undefined : 'record'} onSubmit={onSubmit} onChange={() => setNoInput(false)}>
      <h2>{t('recordTitle')}<HelpTip id="record" /></h2>
      {fixedTask && taskId && choosable.some((x) => x.id === taskId) ? (
        <p>
          <span className="muted">{t('forTask')}: </span>
          <strong>{(() => { const x = tasks.find((y) => y.id === taskId)!; return pick(x.titleEn, x.titlePa); })()}</strong>
          <input type="hidden" name="taskId" value={taskId} />
        </p>
      ) : (
        <Field label={t('forTask')}>
          <select name="taskId" defaultValue={taskId ?? ''} key={taskId}>
            <option value="">{t('noTask')}</option>
            {choosable.map((task) => <option key={task.id} value={task.id}>{pick(task.titleEn, task.titlePa)}</option>)}
          </select>
        </Field>
      )}
      <Field help="photo" label={t('photo')}>
        <input type="file" name="photo" accept="image/*" capture="environment"
               onChange={(e) => {
                 const f = e.target.files?.[0];
                 setPreview((old) => { if (old) URL.revokeObjectURL(old); return f ? URL.createObjectURL(f) : undefined; });
               }} />
      </Field>
      {preview && <img className="preview" src={preview} alt="" />}
      <Field help="note" label={t('note')}>
        <textarea name="text" rows={3} value={note} onChange={(e) => setNoteFrom(e.target.value)}
                  placeholder={speech.listening ? t('micListening') : t('notePlaceholder')} />
      </Field>
      {speech.supported && (
        <div className="note-mic">
          <MicButton speech={speech} className="ask-mic" disabled={busy} />
          <MicStatus speech={speech} className="mic-status" />
          {!speech.listening && !speech.error && <span className="muted">{t('micStart')}</span>}
        </div>
      )}
      {noInput && <div className="error" role="alert">{t('needPhotoOrNote')}</div>}
      <ErrorBox error={error} />
      <button className="btn" disabled={busy}>{busy ? t('saving') : t('sendRecord')}</button>
    </form>
  );
}

export function RecordList({ records, tasks }: { records: Observation[]; tasks: Task[] }) {
  const { t, pick, date } = useI18n();
  if (!records.length) return <p className="muted">{t('noRecords')}</p>;
  return (
    <ul className="records">
      {records.map((o) => {
        const task = tasks.find((x) => x.id === o.taskId);
        return (
          <li key={o.id} className="card record">
            {o.photoUrl && <img src={o.photoUrl} alt={o.text ?? ''} loading="lazy" />}
            <div className="stack">
              <div className="row between">
                <span className="muted">
                  {date(o.observedAt)}{o.daysAfterSowing != null && ` · ${t('day', { n: o.daysAfterSowing })}`}
                  {task && ` · ${pick(task.titleEn, task.titlePa)}`}
                </span>
                {o.reviewStatus === 'waiting' && <StatusChip status="waiting" />}
              </div>
              {o.text && <p>{o.text}</p>}
              {o.reviewStatus === 'waiting' && o.aiNote && (
                <div className="notice ai-note">
                  <strong>{t('aiNoteTitle')}</strong>
                  <p className="ai-note-text">{o.aiNote}</p>
                  <p className="muted">{t('aiNoteHelp')}</p>
                </div>
              )}
              {o.label && (
                <div className="verdict">
                  <strong>{t(o.answeredByAi ? 'expertSaysAi' : 'expertSays', { label: o.label })}</strong>
                  {o.expertComment && <p>{o.expertComment}</p>}
                  {o.answeredAt && (
                    <p className="muted">
                      {o.answeredBy && !o.answeredByAi
                        ? t('answeredByOn', { name: o.answeredBy, date: date(o.answeredAt) })
                        : t('answeredOn', { date: date(o.answeredAt) })}
                    </p>
                  )}
                  {o.answeredByAi && (
                    <p className="ai-feedback-note">{t(o.advice.length ? 'aiAnswerNote' : 'aiAnswerNoteNoAdvice')}</p>
                  )}
                </div>
              )}
              {o.advice.map((a) => <AdviceCard key={a.id} advice={a} byAi={o.answeredByAi} />)}
            </div>
          </li>
        );
      })}
    </ul>
  );
}

function AdviceCard({ advice, byAi }: { advice: Advice; byAi?: boolean }) {
  const { t } = useI18n();
  const [feedback, setFeedback] = useState<Feedback | null>(advice.feedback);
  const [followed, setFollowed] = useState<boolean | null>(advice.feedback?.followed ?? null);
  const [error, setError] = useState<unknown>();
  // "Did not help" on an AI answer sends the question to a person. Said only once the server has the feedback.
  const withExpert = !!byAi && !!feedback?.followed && feedback.helped === 'no';

  async function answer(helped: Feedback['helped'], didFollow = followed ?? false) {
    setError(undefined);
    try {
      setFeedback(await giveFeedback(advice.id, { followed: didFollow, helped }));
    } catch (e) {
      setError(e);
    }
  }

  return (
    <div className="advice">
      <span className="eyebrow">{t('advice')}</span>
      <p>{advice.text}</p>
      {advice.productName && (
        <p><strong>{t('product')}:</strong> {advice.productName}{advice.productDose && ` · ${t('dose')}: ${advice.productDose}`}</p>
      )}
      {advice.sourceRef && <p className="source">{t('source')}: {advice.sourceRef}</p>}
      <div className="feedback">
        <span>{t('didYouFollow')}</span>
        <div className="row">
          <button type="button" className={followed === true ? 'pill on' : 'pill'} onClick={() => setFollowed(true)}>{t('yes')}</button>
          <button type="button" className={followed === false ? 'pill on' : 'pill'}
                  onClick={() => { setFollowed(false); answer('unsure', false); }}>{t('no')}</button>
        </div>
        {followed && (
          <>
            <span>{t('didItHelp')}</span>
            <div className="row">
              {(['yes', 'no', 'unsure'] as const).map((h) => (
                <button key={h} type="button" className={feedback?.followed && feedback.helped === h ? 'pill on' : 'pill'}
                        onClick={() => answer(h, true)}>
                  {h === 'yes' ? t('yes') : h === 'no' ? t('no') : t('notSure')}
                </button>
              ))}
            </div>
          </>
        )}
        <span className="ok" role="status">{withExpert ? t('aiNowWithExpert') : feedback && t('feedbackThanks')}</span>
        <ErrorBox error={error} />
      </div>
    </div>
  );
}
