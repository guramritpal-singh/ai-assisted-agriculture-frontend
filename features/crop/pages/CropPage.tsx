'use client';

import Link from 'next/link';
import { use, useState, useEffect, useRef } from 'react';
import { api, ApiError, formBody } from '@/common/api/client';
import { ErrorBox, Field, Loading, StatusChip, useSubmit } from '@/common/components/ui';
import { useLoad } from '@/common/hooks/useLoad';
import { useI18n } from '@/common/i18n/i18n';
import { todayInPunjab } from '@/common/lib/dates';
import { plotsPath } from '@/features/field/api/fieldApi';
import type { Plot } from '@/features/field/model/types';
import { waterKey } from '@/features/irrigation-rule/components/changedKey';
import { WaterCard } from '@/features/irrigation-rule/components/WaterCard';
import { guidePath } from '@/features/crop-guide/api/cropGuideApi';
import type { GuideStage } from '@/features/crop-guide/model/types';
import { observationsPath, outcomePath, saveHarvest } from '@/features/ask-expert/api/recordApi';
import { AskExpertDialog } from '@/features/ask-expert/components/AskExpertDialog';
import { RecordList } from '@/features/ask-expert/components/Records';
import type { Harvest, Observation } from '@/features/ask-expert/model/types';
import { cropsPath, cyclePath } from '../api/cropApi';
import { EditCropDialog } from '../components/EditCropDialog';
import { PageDialog } from '../components/PageDialog';
import { ShiftOffer } from '../components/ShiftOffer';
import { StagePipeline } from '../components/StagePipeline';
import { termsFor } from '../model/cropTerms';
import { cropRefusal } from '../model/refusal';
import type { Calendar, Crop } from '../model/types';
import { HelpTip } from '@/features/help/components/HelpTip';

export default function CropPage({ params, searchParams }: {
  params: Promise<{ id: string }>; searchParams: Promise<{ task?: string }>;
}) {
  const { id } = use(params);
  const { task: taskId } = use(searchParams);
  const { t, pick, date, dateWithYear } = useI18n();
  const calendar = useLoad<Calendar>(cyclePath(id));
  const plots = useLoad<Plot[]>(plotsPath);
  const crops = useLoad<Crop[]>(cropsPath);
  const harvested = calendar.data?.status === 'harvested';
  const harvest = useLoad<Harvest>(harvested ? outcomePath(id) : null);
  const guide = useLoad<GuideStage[]>(calendar.data ? guidePath(calendar.data.cropCode) : null);
  const records = useLoad<Observation[]>(observationsPath(id));

  // A link with #answers goes to the list once it, and the stages above it, are on the page: they arrive after the
  // browser has already looked for the hash.
  const answersReady = !!calendar.data && !!(guide.data || guide.error) && !!(records.data || records.error);
  const scrolledFor = useRef<string>(undefined);
  useEffect(() => {
    if (!answersReady || scrolledFor.current === id || window.location.hash !== '#answers') return;
    scrolledFor.current = id;
    document.getElementById('answers')?.scrollIntoView();
  }, [answersReady, id]);

  // The task "Record what you see" opens on, or undefined when it is shut. A link with ?task= or #record opens it.
  const [ask, setAsk] = useState<string>();
  useEffect(() => {
    if (taskId || window.location.hash === '#record') setAsk(taskId ?? '');
  }, [taskId]);
  // The other forms that open over the page from the row of buttons under the stages.
  const [dialog, setDialog] = useState<'edit' | 'harvest'>();

  const harvestForm = useSubmit(async (form) => {
    const body = formBody(form);
    // A failed crop can be closed early, so an early date is asked about rather than refused. Correcting the figures
    // of a harvest already saved with that date does not ask again.
    const usualFrom = calendar.data?.tasks.filter((x) => x.kind === 'harvest').map((x) => x.windowStart).sort()[0];
    if (usualFrom && String(body.harvestDate) < usualFrom && body.harvestDate !== harvest.data?.harvestDate
        && !window.confirm(t('earlyHarvest', { date: dateWithYear(usualFrom) }))) return null;
    body.problems = String(body.problems ?? '').split(',').map((p) => p.trim()).filter(Boolean);
    return saveHarvest(id, body);
  }, (result) => {
    if (!result) return;
    harvest.setData(result);
    calendar.reload();
    setDialog(undefined);
  });

  const [reopening, setReopening] = useState(false);
  const [reopenError, setReopenError] = useState<unknown>();
  async function reopen() {
    if (!window.confirm(t('reopenConfirm'))) return;
    setReopening(true);
    setReopenError(undefined);
    try {
      // The server answers with the calendar or with nothing.
      const next = await api<Calendar | undefined>(outcomePath(id), { method: 'DELETE' });
      calendar.setData(next ?? await api<Calendar>(cyclePath(id)));
    } catch (e) {
      setReopenError(e instanceof ApiError && e.status === 409 ? new ApiError(t('reopenFieldTaken'), 409) : e);
    } finally {
      setReopening(false);
    }
  }

  if (calendar.error) return <ErrorBox error={calendar.error} retry={calendar.reload} />;
  if (!calendar.data) return <Loading />;
  const c = calendar.data;
  const plot = plots.data?.find((p) => p.id === c.plotId);
  const crop = crops.data?.find((x) => x.code === c.cropCode);
  const terms = termsFor(c.cropCode);


  return (
    <div className="stack-lg">
      <div>
        <div className="row between crop-top">
          {plot ? <Link href={`/fields/${plot.id}`} className="link">← {plot.name}</Link> : <span />}
          <div className="crop-tools" role="toolbar">
            {!harvested && (
              <button type="button" onClick={() => setDialog('edit')}>
                <span aria-hidden>✏️</span> {t('editCrop')}
              </button>
            )}
            <button type="button" className={harvested ? 'on' : undefined} onClick={() => setDialog('harvest')}>
              <span aria-hidden>🌾</span> {t('harvestTitle')}{harvested && ' ✓'}
            </button>
          </div>
        </div>
        <div className="row between">
          <h1>{crop ? pick(crop.nameEn, crop.namePa) : c.cropCode}</h1>
          <StatusChip status={c.status} />
        </div>
        <p className="muted">
          {t(terms.startedOn, { date: dateWithYear(c.sowingDate) })}
          {c.expectedHarvest && ` · ${t('harvestAround', { date: dateWithYear(c.expectedHarvest) })}`}
        </p>
      </div>
      {harvested && (
        <div className="notice stack" role="status">
          <p>{harvest.data ? t('harvestedOn', { date: dateWithYear(harvest.data.harvestDate) }) : t('harvestedClosed')}</p>
          <div>
            <button type="button" className="btn ghost" disabled={reopening} onClick={reopen}>
              {reopening ? t('saving') : t('reopenCrop')}
            </button>
          </div>
          <ErrorBox error={reopenError} />
        </div>
      )}
      {c.sownLate && c.sowingWindowFrom && c.sowingWindowTo && !harvested && c.daysAfterSowing <= 30 && (
        <div className="notice">
          <p>{t(terms.lateText, { from: date(`2000-${c.sowingWindowFrom}`), to: date(`2000-${c.sowingWindowTo}`) })}</p>
          <button type="button" className="link" onClick={() => setAsk('')}>{t('askAnExpert')} →</button>
        </div>
      )}
      {ask !== undefined && (
        <AskExpertDialog cycleId={id} tasks={c.tasks} taskId={ask} fixedTask={!!ask} onClose={() => setAsk(undefined)}
                         onAdded={records.reload} />
      )}

      {dialog === 'edit' && (
        <EditCropDialog cycleId={id} onClose={() => setDialog(undefined)} onSaved={calendar.setData} />
      )}
      {dialog === 'harvest' && (
        <PageDialog title={t('harvestTitle')} onClose={() => setDialog(undefined)}>
          <h2>{t('harvestTitle')}<HelpTip id="harvest" /></h2>
          <form className="stack" onSubmit={harvestForm.onSubmit} key={harvest.data?.harvestDate ?? 'new'}>
                  <div className="grid2">
                    <Field help="harvest-date" label={t('harvestDate')} error={harvestForm.fields.harvestDate}>
                      <input name="harvestDate" type="date" required max={todayInPunjab()} min={c.sowingDate}
                             defaultValue={harvest.data?.harvestDate ?? todayInPunjab()} />
                    </Field>
                    <Field help="yield" label={t('yield')} hint={t('optional')} error={harvestForm.fields.yieldQtlAcre}>
                      <input name="yieldQtlAcre" type="number" min="0" max="1000" step="0.1" inputMode="decimal" defaultValue={harvest.data?.yieldQtlAcre ?? ''} />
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
                    <textarea name="notes" rows={2} maxLength={2000} defaultValue={harvest.data?.notes ?? ''} />
                  </Field>
                  <ErrorBox error={cropRefusal(harvestForm.error, t)} />
                  <button className="btn" disabled={harvestForm.busy}>{harvested ? t('save') : t('saveHarvest')}</button>
                  {harvested && harvest.data && <span className="ok">{t('saved')}</span>}
                </form>
        </PageDialog>
      )}

      {/* A failed guide still shows the stages the tasks name. */}
      <StagePipeline key={id} calendar={c} guide={guide.data ?? (guide.error ? [] : undefined)} cycleId={id}
                     onChange={calendar.setData} onRecorded={records.reload} showDue
                     notice={
                       <>
                         <ShiftOffer key={id} calendar={c} onChange={calendar.setData} />
                         {c.cropCode === 'wheat' && (
                           <WaterCard key={`water-${id}-${c.status}`} cycleId={id} sowingDate={c.sowingDate} changed={waterKey(c)}
                                      readOnly={harvested} onIrrigationsChanged={calendar.reload}
                                      taskName={(code) => {
                                        const task = c.tasks.find((x) => x.code === code);
                                        return task && pick(task.titleEn, task.titlePa);
                                      }} />
                         )}
                       </>
                     }
                     />

      <section id="answers" className="stack answers">
        <h2>{t('answersTitle')}</h2>
        {records.error ? <ErrorBox error={records.error} retry={records.reload} />
          : !records.data ? <Loading />
          : <RecordList records={records.data} tasks={c.tasks} />}
      </section>
    </div>
  );
}
