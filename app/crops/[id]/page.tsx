'use client';

import Link from 'next/link';
import { use } from 'react';
import { RecordForm, RecordList } from '@/components/Records';
import { SeasonRuler } from '@/components/SeasonRuler';
import { TaskItem } from '@/components/TaskItem';
import { ErrorBox, Field, Loading, StatusChip, useSubmit } from '@/components/ui';
import { formBody, send, todayInPunjab, type Calendar, type Crop, type GuideStage, type Harvest, type Observation, type Plot, type Task } from '@/lib/api';
import { useI18n } from '@/lib/i18n';
import { useLoad } from '@/lib/useLoad';

export default function CropPage({ params, searchParams }: {
  params: Promise<{ id: string }>; searchParams: Promise<{ task?: string }>;
}) {
  const { id } = use(params);
  const { task: taskId } = use(searchParams);
  const { t, pick, date } = useI18n();
  const calendar = useLoad<Calendar>(`/crop-cycles/${id}`);
  const records = useLoad<Observation[]>(`/crop-cycles/${id}/observations`);
  const plots = useLoad<Plot[]>('/plots');
  const crops = useLoad<Crop[]>('/crops');
  const harvested = calendar.data?.status === 'harvested';
  const harvest = useLoad<Harvest>(harvested ? `/crop-cycles/${id}/outcome` : null);
  const guide = useLoad<GuideStage[]>(calendar.data ? `/crops/${calendar.data.cropCode}/guide` : null);

  const resow = useSubmit((form) => send<Calendar>('PUT', `/crop-cycles/${id}/sowing-date`, formBody(form)),
    (next) => calendar.setData(next));
  const saveHarvest = useSubmit((form) => {
    const body = formBody(form);
    body.problems = String(body.problems ?? '').split(',').map((p) => p.trim()).filter(Boolean);
    return send<Harvest>('PUT', `/crop-cycles/${id}/outcome`, body);
  }, (result) => {
    harvest.setData(result);
    calendar.reload();
  });

  if (calendar.error) return <ErrorBox error={calendar.error} retry={calendar.reload} />;
  if (!calendar.data) return <Loading />;
  const c = calendar.data;
  const plot = plots.data?.find((p) => p.id === c.plotId);
  const crop = crops.data?.find((x) => x.code === c.cropCode);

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
  const stageBlock = ([stage, tasks]: [string, Task[]]) => (
    <div key={stage}>
      <h3 className="eyebrow">{stage === c.currentStage?.code ? `● ${stageName(stage)}` : stageName(stage)}</h3>
      <ul className="tasks">
        {tasks.map((task) => (
          <TaskItem key={task.id} task={task} cycleId={id} onChange={calendar.setData}
                    photoHref={`/crops/${id}?task=${task.id}#record`} />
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
          {t('sown', { date: date(c.sowingDate) })}
          {c.expectedHarvest && ` · ${t('harvestAround', { date: date(c.expectedHarvest) })}`}
        </p>
      </div>
      <SeasonRuler cropCode={c.cropCode} das={c.daysAfterSowing} />

      <div className="columns">
        <div className="stack-lg">
          {!harvested && (
            <RecordForm cycleId={id} tasks={c.tasks} taskId={taskId}
                        onAdded={(o) => records.setData([o, ...(records.data ?? [])])} />
          )}
          <section className="stack">
            <h2>{t('recordsTitle')}</h2>
            <ErrorBox error={records.error} retry={records.reload} />
            {records.data ? <RecordList records={records.data} tasks={c.tasks} /> : !records.error && <Loading />}
          </section>
        </div>

        <div className="stack-lg">
          <section className="stack">
            <h2>{t('tasksTitle')}</h2>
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
              <summary><strong>{t('changeSowing')}</strong></summary>
              <form className="stack" onSubmit={resow.onSubmit}>
                <p className="muted">{t('changeSowingHelp')}</p>
                <Field label={t('sowingDate')} error={resow.fields.sowingDate}>
                  <input name="sowingDate" type="date" required defaultValue={c.sowingDate} />
                </Field>
                <ErrorBox error={resow.error} />
                <button className="btn" disabled={resow.busy}>{t('save')}</button>
              </form>
            </details>
          )}

          <details className="card" open={harvested}>
            <summary><strong>{t('harvestTitle')}</strong></summary>
            <form className="stack" onSubmit={saveHarvest.onSubmit} key={harvest.data?.harvestDate ?? 'new'}>
              <div className="grid2">
                <Field label={t('harvestDate')} error={saveHarvest.fields.harvestDate}>
                  <input name="harvestDate" type="date" required max={todayInPunjab()} min={c.sowingDate}
                         defaultValue={harvest.data?.harvestDate ?? todayInPunjab()} />
                </Field>
                <Field label={t('yield')} hint={t('optional')} error={saveHarvest.fields.yieldQtlAcre}>
                  <input name="yieldQtlAcre" type="number" min="0" step="0.1" inputMode="decimal" defaultValue={harvest.data?.yieldQtlAcre ?? ''} />
                </Field>
                <Field label={t('inputCost')} hint={t('optional')}>
                  <input name="inputCost" type="number" min="0" step="1" inputMode="numeric" defaultValue={harvest.data?.inputCost ?? ''} />
                </Field>
                <Field label={t('salePrice')} hint={t('optional')}>
                  <input name="salePrice" type="number" min="0" step="1" inputMode="numeric" defaultValue={harvest.data?.salePrice ?? ''} />
                </Field>
              </div>
              <Field label={t('problems')} hint={t('problemsHelp')}>
                <input name="problems" defaultValue={harvest.data?.problems.join(', ') ?? ''} />
              </Field>
              <Field label={t('notes')} hint={t('optional')}>
                <textarea name="notes" rows={2} defaultValue={harvest.data?.notes ?? ''} />
              </Field>
              <ErrorBox error={saveHarvest.error} />
              <button className="btn" disabled={saveHarvest.busy}>{harvested ? t('save') : t('saveHarvest')}</button>
              {harvested && harvest.data && <span className="ok">{t('saved')}</span>}
            </form>
          </details>
        </div>
      </div>
    </div>
  );
}
