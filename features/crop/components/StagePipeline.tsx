'use client';

import { useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { Loading } from '@/common/components/ui';
import { useI18n } from '@/common/i18n/i18n';
import { addDays, todayInPunjab } from '@/common/lib/dates';
import type { GuideStage } from '@/features/crop-guide/model/types';
import type { Observation } from '@/features/ask-expert/model/types';
import { isDueNow } from '../model/due';
import { isStageTask } from '../model/followUp';
import type { Calendar, Stage, Task } from '../model/types';
import { BulletinTaskSection, FollowUpSection } from './FollowUpSection';
import { TaskItem } from './TaskItem';

const isOpen = (task: Task) => task.status === 'pending' || task.status === 'overdue';

/** Days from one date to another, both "YYYY-MM-DD". */
const daysBetween = (from: string, to: string) => Math.round((Date.parse(to) - Date.parse(from)) / 86_400_000);

/**
 * Every stage of the crop, in order: the crop's own, from the calendar. An older server does not send them: then the
 * guide's, plus any the calendar has that the guide does not (a crop started on an earlier edition). A stage with
 * neither takes its days from its tasks.
 */
function stagesOf(calendar: Calendar, guide: GuideStage[]): Stage[] {
  const own: Stage[] = calendar.stages?.length ? calendar.stages : guide;
  const stages = new Map<string, Stage>(own.map((s) => [s.code, s]));
  if (calendar.currentStage && !stages.has(calendar.currentStage.code)) {
    stages.set(calendar.currentStage.code, calendar.currentStage);
  }
  const unknown = calendar.tasks.filter(isStageTask).filter((x) => !stages.has(x.stage));
  for (const code of new Set(unknown.map((x) => x.stage))) {
    const tasks = unknown.filter((x) => x.stage === code);
    stages.set(code, {
      code, nameEn: code.replaceAll('_', ' ').toLowerCase(), namePa: null,
      startDay: Math.min(...tasks.map((x) => daysBetween(calendar.sowingDate, x.windowStart))),
      endDay: Math.max(...tasks.map((x) => daysBetween(calendar.sowingDate, x.windowEnd))),
    });
  }
  return [...stages.values()].sort((a, b) => a.startDay - b.startDay);
}

/** The stage to open on: the current one; else the first before sowing, the last after the season. */
function startIndex(calendar: Calendar, stages: Stage[]): number {
  const current = stages.findIndex((s) => s.code === calendar.currentStage?.code);
  if (current >= 0 || !stages.length) return current;
  const das = calendar.daysAfterSowing;
  if (das < stages[0].startDay) return 0;
  if (das > stages[stages.length - 1].endDay) return stages.length - 1;
  // Between two stages: the first with something left to do, else the next to come.
  const open = stages.findIndex((s) => calendar.tasks.filter(isStageTask).some((x) => x.stage === s.code && isOpen(x)));
  return open >= 0 ? open : Math.max(0, stages.findIndex((s) => s.endDay >= das));
}

/**
 * The season as a row of stages, left to right, and below it the tasks of the stage picked. `aside` sits beside
 * the stage (below it on a phone), and `notice` above its tasks. Without an `aside` the stage takes the full width.
 * `readOnly` shows the tasks with nothing to mark or record; the row can still be moved through.
 * With `showDue`, every task of the crop that needs doing now is listed first, whatever its stage, and not again below.
 */
export function StagePipeline({ calendar, guide, cycleId, onChange, onRecorded, notice, aside, panelAction, readOnly = false, showDue = false }: {
  calendar: Calendar;
  /** The crop's guide stages; undefined while loading, empty when it could not be loaded. */
  guide: GuideStage[] | undefined;
  cycleId: string; onChange?: (calendar: Calendar) => void; onRecorded?: (o: Observation) => void;
  notice?: ReactNode;
  aside?: ReactNode; readOnly?: boolean; showDue?: boolean;
  /** A button on the stage panel, beside its name; it gets the stage shown. */
  panelAction?: (stage: Stage) => ReactNode;
}) {
  const { t, pick, date, lang } = useI18n();
  // Nothing picked means the current stage, so the view follows it when the sowing date is corrected.
  const [picked, setPicked] = useState<string>();
  // Irrigations answered "no" on this visit stay under To do now, so the reason and the advice can be read.
  const [notIrrigated, setNotIrrigated] = useState<string[]>([]);
  const row = useRef<HTMLDivElement>(null);
  const scrolled = useRef(false);
  // A page can hold several pipelines (one per crop), so the ids are per instance.
  const uid = useId();
  const tabId = (code: string) => `${uid}-pipe-tab-${code}`;
  const panelId = `${uid}-pipe-panel`;

  const stages = guide ? stagesOf(calendar, guide) : [];
  // A harvested crop has nothing left to do: no counts of open tasks, and no buttons to mark them.
  const closed = calendar.status === 'harvested';
  const das = calendar.daysAfterSowing;
  const current = stages.findIndex((s) => s.code === calendar.currentStage?.code);
  const home = startIndex(calendar, stages);
  const found = stages.findIndex((s) => s.code === picked);
  const index = found >= 0 ? found : home;
  const selected = stages[index];

  const stateOf = (i: number) => {
    if (current >= 0) return i < current ? 'past' : i > current ? 'future' : 'now';
    return stages[i].endDay < das ? 'past' : 'future';
  };
  const dates = (s: Stage) => t('windowRange', {
    from: date(s.startDate ?? addDays(calendar.sowingDate, s.startDay)), to: date(s.endDate ?? addDays(calendar.sowingDate, s.endDay)),
  });

  // Brings the picked stage to the middle of the row. Only the row scrolls, never the page.
  useEffect(() => {
    const box = row.current;
    const step = box?.querySelector<HTMLElement>('[aria-selected="true"]');
    if (!box || !step) return;
    box.scrollTo({
      left: step.offsetLeft - (box.clientWidth - step.offsetWidth) / 2,
      behavior: scrolled.current ? 'smooth' : 'auto',
    });
    scrolled.current = true;
  }, [selected?.code, stages.length, lang]);

  const select = (i: number) => {
    const next = stages[Math.min(Math.max(i, 0), stages.length - 1)];
    if (next) setPicked(next.code === stages[home]?.code ? undefined : next.code);
    return next;
  };

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const to = e.key === 'ArrowLeft' ? index - 1 : e.key === 'ArrowRight' ? index + 1
      : e.key === 'Home' ? 0 : e.key === 'End' ? stages.length - 1 : null;
    if (to === null) return;
    e.preventDefault();
    const next = select(to);
    if (next) document.getElementById(tabId(next.code))?.focus({ preventScroll: true });
  };

  const today = todayInPunjab();
  // Overdue (and just answered) first; the rest keep the calendar's order.
  const due = showDue && guide && !closed
    ? calendar.tasks.filter((x) => isDueNow(x, today) || (x.status === 'skipped' && notIrrigated.includes(x.id)))
      .sort((a, b) => Number(a.status === 'pending') - Number(b.status === 'pending'))
    : [];
  // Follow-up tasks are not part of a stage: they are in "To do now" and in their own list.
  const stageTasks = calendar.tasks.filter(isStageTask);
  const inStage = stageTasks.filter((x) => x.stage === selected?.code);
  const tasks = inStage.filter((x) => !due.includes(x));
  const listedAbove = inStage.length - tasks.length;
  const stageName = (code: string | null) => {
    const s = stages.find((x) => x.code === code);
    return s && pick(s.nameEn, s.namePa);
  };
  const item = (task: Task, label?: string) => (
    <TaskItem key={task.id} task={task} cycleId={cycleId} cropCode={calendar.cropCode} sowingDate={calendar.sowingDate}
              onChange={onChange ?? (() => {})} tasks={calendar.tasks} onRecorded={onRecorded} heavyRain={calendar.heavyRain}
              readOnly={readOnly} closed={closed} recordButton stageName={label}
              onNotIrrigated={(id) => setNotIrrigated((ids) => [...ids, id])} />
  );
  const state = selected ? stateOf(index) : undefined;
  const wait = selected ? selected.startDay - das : 0;
  // Open tasks in stages before the farmer's own one, so they aren't missed when the row starts at today.
  const leftover = closed ? [] : stageTasks.filter((x) => isOpen(x) && !due.includes(x) && stages.findIndex((s) => s.code === x.stage) < home
    && stages.some((s) => s.code === x.stage));
  const firstLeftover = leftover.length ? Math.min(...leftover.map((x) => stages.findIndex((s) => s.code === x.stage))) : -1;

  const stage = (
    <div className="stack-lg">
      {due.length > 0 && (
        <section className="card stack">
          <h2>{t('toDoNow')} ({due.filter(isOpen).length})</h2>
          <ul className="tasks">
            {due.map((task) => item(task, task.stage === selected?.code ? undefined : stageName(task.stage)))}
          </ul>
        </section>
      )}
      {notice}
      {index === home && leftover.length > 0 && (
        <p className={leftover.some((x) => x.status === 'overdue') ? 'pipe-leftover pipe-late' : 'pipe-leftover'}>
          {t('pipeLeftover', { n: leftover.length })}{' '}
          <button type="button" className="link" onClick={() => select(firstLeftover)}>{t('pipeShowLeftover')}</button>
        </p>
      )}
      {selected && (
        <section className={`card stack pipe-panel${state === 'now' ? ' pipe-panel-now' : ''}`} id={panelId}
                 role="tabpanel" aria-labelledby={tabId(selected.code)}>
          <div>
            <div className="row between pipe-panel-head">
              <h2>{pick(selected.nameEn, selected.namePa)}</h2>
              {panelAction?.(selected)}
            </div>
            <p className="muted">
              {dates(selected)} · {selected.endDay < 0
                ? t('daysBefore', { from: -selected.startDay, to: -selected.endDay })
                : t('days', { from: selected.startDay, to: selected.endDay })}
            </p>
            <p className="pipe-when">
              {state === 'now' ? t('pipeCurrent', { n: das })
                : state === 'past' ? t('pipeFinished')
                : wait > 1 ? t('pipeInDays', { n: wait })
                : wait === 1 ? t('pipeTomorrow') : t('comingUp')}
            </p>
          </div>
          <h3 className="pipe-tasks-title">{t('pipeTasks')}{tasks.length > 0 && ` (${tasks.length})`}</h3>
          {listedAbove > 0 && <p className="muted">{t('pipeInToDoNow', { n: listedAbove })}</p>}
          {tasks.length > 0 && <ul className="tasks">{tasks.map((task) => item(task))}</ul>}
          {inStage.length === 0 && <p className="muted">{t('pipeNoTasks')}</p>}
        </section>
      )}
      {/* A bulletin task still to do is in "To do now" already. */}
      <BulletinTaskSection tasks={calendar.tasks.filter((x) => !due.includes(x))} item={item} />
      <FollowUpSection tasks={calendar.tasks} item={item} />
    </div>
  );

  return (
    <>
      <section className="pipe">
        {!guide && <Loading />}
        {selected && (
          <>
            <div className="pipe-bar">
              <button type="button" className="pipe-arrow" aria-label={t('prevStage')} title={t('prevStage')}
                      disabled={index === 0} onClick={() => select(index - 1)}>‹</button>
              <div className="pipe-row" ref={row} role="tablist" aria-label={t('cycleStages')} onKeyDown={onKeyDown}>
                {stages.map((s, i) => {
                  const at = stateOf(i);
                  const left = at === 'past' && !closed ? stageTasks.filter((x) => x.stage === s.code && isOpen(x)) : [];
                  const late = left.some((x) => x.status === 'overdue');
                  return (
                    <button key={s.code} id={tabId(s.code)} type="button" role="tab" className={`pipe-step pipe-${at}`}
                            aria-selected={i === index} aria-controls={panelId} tabIndex={i === index ? 0 : -1}
                            aria-current={at === 'now' ? 'step' : undefined} onClick={() => select(i)}>
                      <strong>{at === 'past' && <span aria-hidden>✓ </span>}{pick(s.nameEn, s.namePa)}</strong>
                      <small>{dates(s)}</small>
                      {at === 'past' && <span className="sr-only">{t('pipeFinished')}</span>}
                      {at === 'now' && <span className="pipe-today">● {t('day', { n: das })}</span>}
                      {left.length > 0 && (
                        <span className={late ? 'pipe-left pipe-late' : 'pipe-left'}>{t('pipeLeft', { n: left.length })}</span>
                      )}
                    </button>
                  );
                })}
              </div>
              <button type="button" className="pipe-arrow" aria-label={t('nextStage')} title={t('nextStage')}
                      disabled={index === stages.length - 1} onClick={() => select(index + 1)}>›</button>
            </div>
            <div className="row between pipe-foot">
              <span>
                {current < 0 && (
                  <>
                    <strong>{t('day', { n: das })}</strong>
                    {das < stages[0].startDay && ` · ${t('beforeSowing')}`}
                    {das > stages[stages.length - 1].endDay && ` · ${t('afterHarvest')}`}
                  </>
                )}
              </span>
              {index !== home && (
                <button type="button" className="btn ghost pipe-back" onClick={() => setPicked(undefined)}>
                  {t('backToMyStage')}
                </button>
              )}
            </div>
          </>
        )}
      </section>

      {aside ? (
        <div className="columns pipe-columns">
          {stage}
          <div className="stack-lg">{aside}</div>
        </div>
      ) : stage}
    </>
  );
}
