'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { ApiError } from '@/common/api/client';
import { ErrorBox, StatusChip } from '@/common/components/ui';
import { useI18n } from '@/common/i18n/i18n';
import { addDays, todayInPunjab } from '@/common/lib/dates';
import { WHEAT_IRRIGATION_CODES } from '@/features/irrigation-rule/model/types';
import { AdviceHeld } from '@/features/advice-check/components/AdviceHeld';
import { ConfidenceTag } from '@/features/advice-check/components/ConfidenceTag';
import { HelpTip } from '@/features/help/components/HelpTip';
import { AskExpertDialog } from '@/features/ask-expert/components/AskExpertDialog';
import type { Observation } from '@/features/ask-expert/model/types';
import { ReportProblemDialog } from '@/features/problem-report/components/ReportProblemDialog';
import { refreshProblems, useCycleProblems } from '@/features/problem-report/components/useCycleProblems';
import { holdTask, markBulletinTask, updateTask } from '../api/cropApi';
import { termsFor } from '../model/cropTerms';
import type { DayZero } from '../model/growingSeason';
import { heavyRainFor, holdableUntil, isHeld } from '../model/due';
import { isBulletinTask, isFollowUp } from '../model/followUp';
import { cropRefusal } from '../model/refusal';
import { taskButtons } from '../model/taskButtons';
import type { Calendar, HeavyRain, Task } from '../model/types';
import { FollowUpTag } from './FollowUpTag';
import { MissedIrrigationForm } from './MissedIrrigationForm';
import { TaskQuestionsDialog } from './TaskQuestionsDialog';
import { WeatherNotice } from './WeatherNotice';
import { refreshQuestions, useCycleQuestions } from './useCycleQuestions';

const SOWN_AT_START = 'Recorded when this crop record was created.';
const PAST_AT_START = 'Window had already passed when this crop record was created.';

/** One task with its window, what to do, and buttons to mark it. Every change answers with the whole updated calendar. */
export function TaskItem({ task, cycleId, dayZero, sowingDate, onChange, tasks = [task], onRecorded, readOnly = false, closed = false, recordButton = false, stageName, onNotIrrigated, heavyRain }: {
  task: Task; cycleId: string; dayZero?: DayZero; sowingDate?: string; onChange: (calendar: Calendar) => void;
  /** The crop's tasks, to choose from in the Ask Expert form, and what to do with the record it sends. */
  tasks?: Task[]; onRecorded?: (o: Observation) => void;
  /** An expert looking at a farmer's crop: no Done / Skip / Ask Expert. */
  readOnly?: boolean;
  /** A harvested crop: no Done / Skip / Undo; asking and recording stay. */
  closed?: boolean;
  /** The crop page: every task gets "Record what you see", opening the form with this task already set. */
  recordButton?: boolean;
  /** Said under the title when the task is listed away from its own stage. */
  stageName?: string;
  /** Told when "Did you irrigate?" is answered no, so a list of open tasks can keep the card to show what follows. */
  onNotIrrigated?: (taskId: string) => void;
  /** The calendar's heavy-rain forecast, shown on the task while it is due now. */
  heavyRain?: HeavyRain | null;
}) {
  const { t, pick, date } = useI18n();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<unknown>();
  // Done on a wheat irrigation first asks which day it was.
  const [asking, setAsking] = useState(false);
  const [askOpen, setAskOpen] = useState(false);
  const [questionsOpen, setQuestionsOpen] = useState(false);
  const questions = useCycleQuestions(cycleId)?.filter((q) => q.taskId === task.id) ?? [];
  const waiting = questions.filter((q) => q.reviewStatus === 'waiting').length;
  const questionsButton = questions.length > 0 && (
    <button type="button" className="btn ghost" onClick={() => setQuestionsOpen(true)}>
      <span aria-hidden>💬</span>&nbsp;{t('submittedQuestions')} ({questions.length})
      {waiting > 0 && <span className="task-waiting">{t('questionsWaiting', { n: waiting })}</span>}
    </button>
  );
  const rainDays = closed ? [] : heavyRainFor(task, heavyRain, todayInPunjab());
  const irrigation = WHEAT_IRRIGATION_CODES.includes(task.code);
  const followUp = isFollowUp(task);
  const bulletin = isBulletinTask(task);
  // A bulletin task shows until its last day, not over a window.
  const when = bulletin ? t('taskUntil', { date: date(task.windowEnd) })
    : t('windowRange', { from: date(task.windowStart), to: date(task.windowEnd) });
  // Reporting something wrong with the task in the app: the farmer only, and not on a follow-up or a bulletin task,
  // which have no task id.
  const reportable = !readOnly && !followUp && !bulletin;
  const [reportOpen, setReportOpen] = useState(false);
  const reported = useCycleProblems(reportable ? cycleId : null)?.some((p) => p.taskId === task.id && p.status === 'open');
  const { askMissed, markable, opensOn, done, skip, undo } = taskButtons(task, todayInPunjab(), { readOnly, closed });
  const refused = cropRefusal(error, t);
  // Waiting on PAU's bulletin: offered while the task is pending, then said on the card until the last day held.
  const holdTo = readOnly || closed ? null : holdableUntil(task, todayInPunjab());
  const onHold = (task.status === 'pending' || task.status === 'overdue') && isHeld(task, todayInPunjab());
  const reason = task.status === 'skipped' ? task.missedReason : null;
  // Rain needs no follow-up; the other reasons offer an expert.
  const needsExpert = !readOnly && (reason === 'no_water' || reason === 'other');
  // The backend writes these two notes itself, in English; the farmer's own notes are shown as written.
  const noteText = (notes: string) => notes === SOWN_AT_START ? t('noteSownAtStart')
    : notes === PAST_AT_START ? t('notePastAtStart') : notes;
  // A finished task folds to its title, so the tasks still to do stand out; its title opens it again. One still asking
  // for an expert (skipped for want of water) stays open.
  const finished = (task.status === 'done' || task.status === 'skipped') && !needsExpert;
  const [expanded, setExpanded] = useState(!finished);
  useEffect(() => setExpanded(!finished), [finished]);

  // Advice farmers do not get: the server sends them no text, and sends experts and admins all of it.
  const held = !!task.adviceState && task.adviceState !== 'shown';
  const hasText = !!(task.instructionsMd || task.photoGuide);
  // The Advice section then has a line in place of the text, which opens the same dialog as the Ask Expert button.
  const withheld = held && !hasText;
  const asksExpert = withheld && task.adviceState !== 'checking';
  // Farmers read how to take the photo from the "?" by Ask Expert; only a read-only card, with no button, has it in Advice.
  const guideInAdvice = readOnly && task.requiresPhoto && !!task.photoGuide;

  async function mark(status: 'pending' | 'done' | 'skipped', doneOn?: string) {
    setBusy(true);
    setError(undefined);
    try {
      onChange(bulletin ? await markBulletinTask(task.bulletinItemId!, cycleId, status)
        : await updateTask(task.id, status, doneOn));
      setAsking(false);
    } catch (e) {
      setError(e);
    } finally {
      setBusy(false);
    }
  }

  async function hold(on: boolean) {
    setBusy(true);
    setError(undefined);
    setAsking(false);
    try {
      onChange(await holdTask(task.id, on));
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
    <li className={`task task-${task.status}${expanded ? '' : ' task-folded'}`}>
      <div className="task-head">
        <span className={`kind kind-${task.kind}`} aria-hidden />
        {finished ? (
          <button type="button" className="task-title task-toggle" aria-expanded={expanded}
                  onClick={() => setExpanded((x) => !x)}>
            <strong><span className="task-chevron" aria-hidden>›</span> {pick(task.titleEn, task.titlePa)}</strong>
            {expanded && stageName && <span className="muted">{t('taskStage', { stage: stageName })}</span>}
            {expanded && <span className="muted">{when}</span>}
          </button>
        ) : (
          <div className="task-title">
            <strong>{pick(task.titleEn, task.titlePa)}</strong>
            {stageName && <span className="muted">{t('taskStage', { stage: stageName })}</span>}
            <span className="muted">{when}</span>
          </div>
        )}
        <StatusChip status={task.status} />
      </div>
      {expanded && <>
      {followUp && <FollowUpTag task={task} cycleId={cycleId} tasks={tasks} readOnly={readOnly} />}
      {bulletin && <div className="row"><span className="chip">{t('blTaskTag')}</span></div>}
      {task.weather && <WeatherNotice weather={task.weather} />}
      {holdTo && (
        <div className="task-actions">
          <button type="button" className="btn" disabled={busy} onClick={() => hold(true)}>
            {t('holdWaitUntil', { date: date(addDays(holdTo, 1)) })}
          </button>
        </div>
      )}
      {onHold && (
        <p className="muted">
          {t('holdHeld', { date: date(addDays(task.heldUntil!, 1)) })}
          {!readOnly && !closed && <>{' '}<button type="button" className="link" disabled={busy} onClick={() => hold(false)}>{t('taskUndo')}</button></>}
        </p>
      )}
      {rainDays.map((d) => (
        <div key={d.date} className={d.severity === 'danger' ? 'notice notice-bad' : 'notice'}>
          <p>{t('taskHeavyRain', { date: date(d.date), mm: Math.round(d.rainMm) })}</p>
        </div>
      ))}
      {(withheld || task.instructionsMd || task.notes || guideInAdvice) && (
        <details className="task-more" open>
          <summary>
            {t('advice')}
            {typeof task.confidence === 'number' && <> <ConfidenceTag n={task.confidence} /></>}
            {held && hasText && <> <span className="chip chip-warning">{t('farmersNotSee')}</span></>}
          </summary>
          {withheld && <AdviceHeld state={task.adviceState!} onAsk={readOnly ? undefined : () => setAskOpen(true)} />}
          {task.lateAdvice && task.instructionsMd && <p><span className="chip chip-pending">{t(termsFor(dayZero).lateAdviceLabel)}</span></p>}
          {task.instructionsMd && <p>{pick(task.instructionsMd, task.instructionsPa)}</p>}
          {guideInAdvice && <p><strong>{t('photoGuide')}:</strong> {pick(task.photoGuide!, task.photoGuidePa)}</p>}
          {task.notes && <p className="muted">{noteText(task.notes)}</p>}
          {task.sourceRef && !withheld && <p className="source">{t('source')}: {pick(task.sourceRef, task.sourceRefPa)}</p>}
        </details>
      )}
      {task.status === 'done' && task.irrigatedOn && <p>{t('irrigatedOn', { date: date(task.irrigatedOn) })}</p>}
      {reason && (
        <p>
          {reason === 'rained' ? t('notIrrigatedRained') : reason === 'no_water' ? t('notIrrigatedNoWater')
            : t('notIrrigatedOther', { note: task.missedNote ?? '' })}
        </p>
      )}
      {needsExpert && (
        <div className="stack">
          <p>{t('missedNoWaterAdvice')}</p>
          <div className="task-actions">
            <button type="button" className="btn" onClick={() => setAskOpen(true)}>{t('taskAskExpert')}</button>
          </div>
        </div>
      )}
      {askMissed && (
        <MissedIrrigationForm task={task} sowingDate={sowingDate} onAnswered={(calendar, answer) => {
          onChange(calendar);
          if (answer !== 'irrigated') onNotIrrigated?.(task.id);
        }} />
      )}
      {asking && markable && (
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
      {opensOn && <p className="muted">{t('doneFrom', { date: date(opensOn) })}</p>}
      {!readOnly && !(asking && markable) && <div className="task-actions">
        {done && (
          <button type="button" className="btn" disabled={busy} onClick={() => (irrigation ? setAsking(true) : mark('done'))}>{t('taskDone')}</button>
        )}
        {skip && <button type="button" className="btn ghost" disabled={busy} onClick={() => mark('skipped')}>{t('taskSkip')}</button>}
        {undo && <button type="button" className="btn ghost" disabled={busy} onClick={() => mark('pending')}>{t('taskUndo')}</button>}
        {/* Nothing can be asked or recorded about a bulletin task: it has no task id. */}
        {recordButton && !bulletin ? (
          <span className="task-photo">
            <button type="button" className="btn ghost" onClick={() => setAskOpen(true)}>
              <span aria-hidden>📷</span> {t('recordTitle')}
            </button>
            {task.requiresPhoto && task.photoGuide && <HelpTip title={t('photoGuide')} text={pick(task.photoGuide, task.photoGuidePa)} />}
          </span>
        ) : (followUp || task.requiresPhoto) && !asksExpert && !needsExpert && (
          <button type="button" className="btn ghost" onClick={() => setAskOpen(true)}>{t('taskAskExpert')}</button>
        )}
        {questionsButton}
        {reportable && (reported ? (
          <span className="task-report">{t('prReported')} <span aria-hidden>✓</span></span>
        ) : (
          <button type="button" className="task-report" onClick={() => setReportOpen(true)}>
            <span aria-hidden>⚑</span> {t('prTitle')}
          </button>
        ))}
      </div>}
      {readOnly && questionsButton && <div className="task-actions">{questionsButton}</div>}
      </>}
      {!readOnly && <ErrorBox error={asking && refused === error && error instanceof ApiError && error.status === 409
        ? new ApiError(t('irrigationTwice'), 409) : refused} />}
      {!readOnly && askOpen && (
        // A question cannot be about a follow-up task: the server refuses its id.
        <AskExpertDialog cycleId={cycleId} tasks={tasks} taskId={followUp ? '' : task.id} fixedTask={recordButton && !followUp}
                         onAdded={(o) => { refreshQuestions(cycleId); onRecorded?.(o); }}
                         onClose={() => setAskOpen(false)} />
      )}
      {reportOpen && (
        <ReportProblemDialog taskId={task.id} taskTitle={pick(task.titleEn, task.titlePa)}
                             defaultReason={withheld ? 'missing_advice' : undefined}
                             onSent={() => refreshProblems(cycleId)} onClose={() => setReportOpen(false)} />
      )}
      {questionsOpen && questions.length > 0 && (
        <TaskQuestionsDialog cycleId={cycleId} task={task} questions={questions} readOnly={readOnly}
                             onClose={() => setQuestionsOpen(false)} />
      )}
    </li>
  );
}
