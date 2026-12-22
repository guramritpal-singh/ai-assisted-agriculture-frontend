'use client';

import Link from 'next/link';
import { use, useState } from 'react';
import { formBody } from '@/common/api/client';
import { ErrorBox, Field, Loading, StatusChip, useSubmit } from '@/common/components/ui';
import { useLoad } from '@/common/hooks/useLoad';
import { useI18n } from '@/common/i18n/i18n';
import { todayInPunjab } from '@/common/lib/dates';
import { plotsPath } from '@/features/field/api/fieldApi';
import type { Plot } from '@/features/field/model/types';
import { waterKey } from '@/features/irrigation/components/changedKey';
import { WaterCard } from '@/features/irrigation/components/WaterCard';
import { guidePath } from '@/features/knowledge/api/knowledgeApi';
import type { GuideStage } from '@/features/knowledge/model/types';
import { observationsPath, outcomePath, saveHarvest } from '@/features/record/api/recordApi';
import { AskExpertDialog } from '@/features/record/components/AskExpertDialog';
import { RecordForm, RecordList } from '@/features/record/components/Records';
import type { Harvest, Observation } from '@/features/record/model/types';
import { changeSowingDate, cropsPath, cyclePath } from '../api/cropApi';
import { SeasonRuler } from '../components/SeasonRuler';
import { ShiftOffer } from '../components/ShiftOffer';
import { TaskItem } from '../components/TaskItem';
import { termsFor } from '../model/cropTerms';
import type { Calendar, Crop, Task } from '../model/types';
import { HelpTip } from '@/features/help/components/HelpTip';

export default function CropPage({ params, searchParams }: {
  params: Promise<{ id: string }>; searchParams: Promise<{ task?: string }>;
}) {
  const { id } = use(params);
  const { task: taskId } = use(searchParams);
  const { t, pick, date } = useI18n();
  const calendar = useLoad<Calendar>(cyclePath(id));
  const records = useLoad<Observation[]>(observationsPath(id));
  const plots = useLoad<Plot[]>(plotsPath);
  const crops = useLoad<Crop[]>(cropsPath);
  const harvested = calendar.data?.status === 'harvested';
  const harvest = useLoad<Harvest>(harvested ? outcomePath(id) : null);
  const guide = useLoad<GuideStage[]>(calendar.data ? guidePath(calendar.data.cropCode) : null);

  const [askOpen, setAskOpen] = useState(false);

  const resow = useSubmit((form) => changeSowingDate(id, formBody(form)),
    (next) => calendar.setData(next));
  const harvestForm = useSubmit((form) => {
    const body = formBody(form);
    body.problems = String(body.problems ?? '').split(',').map((p) => p.trim()).filter(Boolean);
    return saveHarvest(id, body);
  }, (result) => {
    harvest.setData(result);
    calendar.reload();
  });

  if (calendar.error) return <ErrorBox error={calendar.error} retry={calendar.reload} />;
  if (!calendar.data) return <Loading />;
  const c = calendar.data;
  const plot = plots.data?.find((p) => p.id === c.plotId);
  const crop = crops.data?.find((x) => x.code === c.cropCode);
  const terms = termsFor(c.cropCode);

  // Tasks grouped by stage, in the order they fall. Stages that are over and have nothing left to do fold away.
  const byStage = new Map<string, Task[]>();
  for (const task of c.tasks) byStage.set(task.stage, [...(byStage.get(task.stage) ?? []), task]);
  const stageName = (code: string) => {
    const s = guide.data?.find((g) => g.code === code);
    return s ? pick(s.nameEn, s.namePa) : code.replaceAll('_', ' ').toLowerCase();
  };
  const closed = (tasks: Task[]) => tasks.every((x) => x.status === 'done' || x.status === 'skipped');
  const entries = [...byStage.entries()];
  const firstOpen = entries.findIndex(([code, tasks]) => code === c.currentStage?.code || !closed(tasks));
  const earlier = firstOpen < 0 ? entries : entries.slice(0, firstOpen);
  const later = firstOpen < 0 ? [] : entries.slice(firstOpen);
  const addRecord = (o: Observation) => records.setData([o, ...(records.data ?? [])]);
  const stageBlock = ([stage, tasks]: [string, Task[]]) => (
    <div key={stage}>
      <h3 className="eyebrow">{stage === c.currentStage?.code ? `● ${stageName(stage)}` : stageName(stage)}</h3>
      <ul className="tasks">
        {tasks.map((task) => (
          <TaskItem key={task.id} task={task} cycleId={id} sowingDate={c.sowingDate} onChange={calendar.setData}
                    tasks={c.tasks} onRecorded={addRecord} />
        ))}
      </ul>
    </div>
  );

  return (
    <div className="stack-lg">
      <div>
        {plot && <Link href={`/fields/${plot.id}`} className="link">← {plot.name}</Link>}
        <div className="row between">
          <h1>{crop ? pick(crop.nameEn, crop.namePa) : c.cropCode}</h1>
          <StatusChip status={c.status} />
        </div>
        <p className="muted">
          {t(terms.startedOn, { date: date(c.sowingDate) })}
          {c.expectedHarvest && ` · ${t('harvestAround', { date: date(c.expectedHarvest) })}`}
        </p>
      </div>
      <SeasonRuler cropCode={c.cropCode} das={c.daysAfterSowing} />
      {c.sownLate && c.sowingWindowFrom && c.sowingWindowTo && !harvested && c.daysAfterSowing <= 30 && (
        <div className="notice">
          <p>{t(terms.lateText, { from: date(`2000-${c.sowingWindowFrom}`), to: date(`2000-${c.sowingWindowTo}`) })}</p>
          <button type="button" className="link" onClick={() => setAskOpen(true)}>{t('askAnExpert')} →</button>
        </div>
      )}
      {askOpen && (
        <AskExpertDialog cycleId={id} tasks={c.tasks} taskId="" onAdded={addRecord} onClose={() => setAskOpen(false)} />
      )}

      <div className="columns">
        <div className="stack-lg">
          {!harvested && (
            <RecordForm cycleId={id} tasks={c.tasks} taskId={taskId}
                        onAdded={addRecord} />
          )}
          <section className="stack">
            <h2>{t('recordsTitle')}</h2>
            <ErrorBox error={records.error} retry={records.reload} />
            {records.data ? <RecordList records={records.data} tasks={c.tasks} /> : !records.error && <Loading />}
          </section>
        </div>

        <div className="stack-lg">
          {c.cropCode === 'wheat' && (
            <WaterCard key={id} cycleId={id} sowingDate={c.sowingDate} changed={waterKey(c)} readOnly={harvested}
                       onIrrigationsChanged={calendar.reload}
                       taskName={(code) => {
                         const task = c.tasks.find((x) => x.code === code);
                         return task && pick(task.titleEn, task.titlePa);
                       }} />
          )}
          <section className="stack">
            <h2>{t('tasksTitle')}</h2>
            <ShiftOffer key={id} calendar={c} onChange={calendar.setData} />
            {earlier.length > 0 && (
              <details className="earlier">
                <summary>{t('earlierStages', { n: earlier.reduce((n, [, tasks]) => n + tasks.length, 0) })}</summary>
                {earlier.map(stageBlock)}
              </details>
            )}
            {later.map(stageBlock)}
          </section>

          {!harvested && (
            <details className="card">
              <summary><strong>{t(terms.correctDate)}</strong><HelpTip id="correct-sowing" /></summary>
              <form className="stack" onSubmit={resow.onSubmit}>
                <p className="muted">{t('changeSowingHelp')}</p>
                <Field help="sowing-date" label={t(terms.dateLabel)} error={resow.fields.sowingDate}>
                  <input name="sowingDate" type="date" required defaultValue={c.sowingDate} />
                </Field>
                <ErrorBox error={resow.error} />
                <button className="btn" disabled={resow.busy}>{t('save')}</button>
              </form>
            </details>
          )}

          <details className="card" open={harvested}>
            <summary><strong>{t('harvestTitle')}</strong><HelpTip id="harvest" /></summary>
            <form className="stack" onSubmit={harvestForm.onSubmit} key={harvest.data?.harvestDate ?? 'new'}>
              <div className="grid2">
                <Field help="harvest-date" label={t('harvestDate')} error={harvestForm.fields.harvestDate}>
                  <input name="harvestDate" type="date" required max={todayInPunjab()} min={c.sowingDate}
                         defaultValue={harvest.data?.harvestDate ?? todayInPunjab()} />
                </Field>
                <Field help="yield" label={t('yield')} hint={t('optional')} error={harvestForm.fields.yieldQtlAcre}>
                  <input name="yieldQtlAcre" type="number" min="0" step="0.1" inputMode="decimal" defaultValue={harvest.data?.yieldQtlAcre ?? ''} />
                </Field>
                <Field help="input-cost" label={t('inputCost')} hint={t('optional')}>
                  <input name="inputCost" type="number" min="0" step="1" inputMode="numeric" defaultValue={harvest.data?.inputCost ?? ''} />
                </Field>
                <Field help="sale-price" label={t('salePrice')} hint={t('optional')}>
                  <input name="salePrice" type="number" min="0" step="1" inputMode="numeric" defaultValue={harvest.data?.salePrice ?? ''} />
                </Field>
              </div>
              <Field help="problems" label={t('problems')} hint={t('problemsHelp')}>
                <input name="problems" defaultValue={harvest.data?.problems.join(', ') ?? ''} />
              </Field>
              <Field label={t('notes')} hint={t('optional')}>
                <textarea name="notes" rows={2} defaultValue={harvest.data?.notes ?? ''} />
              </Field>
              <ErrorBox error={harvestForm.error} />
              <button className="btn" disabled={harvestForm.busy}>{harvested ? t('save') : t('saveHarvest')}</button>
              {harvested && harvest.data && <span className="ok">{t('saved')}</span>}
            </form>
          </details>
        </div>
      </div>
    </div>
  );
}
