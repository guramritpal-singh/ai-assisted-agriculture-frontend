'use client';

import { useState } from 'react';
import { formBody } from '@/common/api/client';
import { ErrorBox, Field, Loading, useSubmit } from '@/common/components/ui';
import { useLoad } from '@/common/hooks/useLoad';
import { useI18n } from '@/common/i18n/i18n';
import { AdviceHeld } from '@/features/advice-check/components/AdviceHeld';
import { ConfidenceTag } from '@/features/advice-check/components/ConfidenceTag';
import { bulletinAdvicePath } from '@/features/bulletin/api/bulletinApi';
import { CropBulletinTile } from '@/features/bulletin/components/CropBulletinTile';
import type { BulletinAdvice } from '@/features/bulletin/model/types';
import { cropsPath, cyclePath, reportStage } from '@/features/crop/api/cropApi';
import { ShiftOffer } from '@/features/crop/components/ShiftOffer';
import { TaskItem } from '@/features/crop/components/TaskItem';
import { isBulletinTask, isStageTask } from '@/features/crop/model/followUp';
import { termsFor } from '@/features/crop/model/cropTerms';
import { cropRefusal } from '@/features/crop/model/refusal';
import type { Calendar, Crop } from '@/features/crop/model/types';
import { mePath } from '@/features/profile/api/farmerApi';
import type { FarmerProfile } from '@/features/profile/model/types';
import { editionPath, guidePath, shareTip } from '../api/cropGuideApi';
import type { Edition, GuideStage } from '../model/types';
import { weatherRuleText } from '../model/weatherRuleText';
import { HelpTip } from '@/features/help/components/HelpTip';

export default function GuidePage() {
  const { t, pick, date } = useI18n();
  const me = useLoad<FarmerProfile>(mePath);
  const meKnown = me.data !== undefined || me.error !== undefined; // a 404 just means no profile yet
  // The farmer's own crops come from their profile, names and all. The master list of crops is needed only until they start one.
  const grows = !!me.data?.crops.length;
  const crops = useLoad<Crop[]>(meKnown && !grows ? cropsPath : null);
  const [cropCode, setCropCode] = useState<string>();
  const [picked, setPicked] = useState<string>();
  // Open on the farmer's own crop when they have one.
  const code = cropCode ?? (meKnown ? me.data?.crops[0]?.cropCode ?? crops.data?.[0]?.code : undefined);
  const guide = useLoad<GuideStage[]>(code ? guidePath(code) : null);
  const edition = useLoad<Edition>(code ? editionPath(code) : null);
  // No error shown: an older server or a failed load reads the same as no points.
  const advice = useLoad<BulletinAdvice[]>(bulletinAdvicePath);
  const [sent, setSent] = useState(false);
  const [tipOpen, setTipOpen] = useState(false);
  const tip = useSubmit((form) => shareTip({ ...formBody(form), cropCode: code }), (_, form) => {
    form.reset();
    setSent(true);
    setTipOpen(false);
  });
  const listed: { code: string; nameEn: string; namePa: string | null; plotName?: string }[] | undefined = grows
    ? me.data!.crops
        .filter((c, i, all) => all.findIndex((x) => x.cropCode === c.cropCode) === i) // one tab per crop, even on two fields
        .map((c) => ({ code: c.cropCode, nameEn: c.cropNameEn, namePa: c.cropNamePa, plotName: c.plotName }))
    : crops.data;
  const crop = listed?.find((c) => c.code === code);
  // The same crop can be growing on more than one field; the farmer picks which one this is about.
  const fields = me.data?.crops.filter((c) => c.cropCode === code) ?? [];
  const [pickedCycle, setPickedCycle] = useState<string>();
  const mine = fields.find((c) => c.cycleId === pickedCycle) ?? fields[0];
  // The farmer's own tasks for this crop, with their dates and Done / Skip buttons.
  const calendar = useLoad<Calendar>(mine ? cyclePath(mine.cycleId) : null);
  // Where their crop is: the stage they reported, else (null: never reported) the one the days put it in.
  const byDays = calendar.data?.reportedStage === null;
  const myStage = byDays ? calendar.data!.currentStage?.code : calendar.data?.reportedStage?.code ?? mine?.stageCode;
  const reportedSince = byDays ? null : calendar.data?.reportedStageSince;
  const stages = guide.data;
  const currentIndex = stages?.findIndex((s) => s.code === myStage) ?? -1;
  // The stage the farmer moved to, else the stage their crop is at, else the first.
  const selected = stages?.find((s) => s.code === picked) ?? stages?.[Math.max(0, currentIndex)];
  const index = selected && stages ? stages.indexOf(selected) : -1;
  // Follow-up tasks from experts' answers are not the guide's: the crop's own page and Today show them.
  const myTasks = mine ? calendar.data?.tasks.filter((x) => isStageTask(x) && x.stage === selected?.code) : undefined;
  // This week's tasks from PAU's bulletin belong to no stage, so they show whichever stage is picked.
  const bulletinTasks = mine ? calendar.data?.tasks.filter(isBulletinTask) ?? [] : [];
  const isOpen = (x: { status: string }) => x.status === 'pending' || x.status === 'overdue';
  // At the farmer's own stage with nothing left to do: show what comes next, so there is always an action in view.
  const nextUp = mine && selected && selected.code === myStage && myTasks && !myTasks.some(isOpen)
    ? calendar.data!.tasks.filter((x) => isStageTask(x) && isOpen(x) && x.stage !== selected.code).slice(0, 2) : [];
  const report = useSubmit(() => reportStage(mine!.cycleId, selected!.code), (next) => {
    calendar.setData(next);
    setPicked(undefined);
    me.reload();
  });
  const range = (s: GuideStage) => s.endDay < 0 ? t('daysBefore', { from: -s.startDay, to: -s.endDay }) : t('days', { from: s.startDay, to: s.endDay });

  const dayName = (n: number) => (n < 0 ? t('dayBefore', { n: -n }) : t('dayOffset', { n }));
  // date() reads a full date; the year is not shown.
  const sownDate = (monthDay: string) => date(`2000-${monthDay}`);

  // A tip belongs to the stage on show, so moving to another stage or crop closes the form.
  const showStage = (next?: string) => { setPicked(next); setTipOpen(false); setSent(false); };
  const chooseCrop = (next: string) => { setCropCode(next); showStage(undefined); };

  return (
    <div className="guide-layout">
      {listed && listed.length > 1 && (
        <aside className="crop-side">
          <p className="eyebrow" id="crop-tabs-label">{t('cropsTitle')}</p>
          <div className="crop-tabs" role="tablist" aria-labelledby="crop-tabs-label" aria-orientation="vertical">
            {listed.map((c) => {
              const grown = me.data?.crops.find((x) => x.cropCode === c.code);
              return (
                <button key={c.code} type="button" role="tab" aria-selected={c.code === code}
                        className="crop-tab" onClick={() => chooseCrop(c.code)}>
                  <strong>{pick(c.nameEn, c.namePa)}</strong>
                  {grown && <small>{t('yourCropOn', { field: grown.plotName })}</small>}
                </button>
              );
            })}
          </div>
        </aside>
      )}
    <div className="stack-lg guide-main">
      <h1>{t('guideTitle')}<HelpTip id="guide" /></h1>
      <ErrorBox error={crops.error ?? guide.error} retry={() => { crops.reload(); guide.reload(); }} />
      {!guide.data && !guide.error && <Loading />}

      {stages && selected && (
        <section className={`card stage-panel${mine && selected.code === myStage ? ' now' : ''}`}
                 style={{ ['--dot' as string]: `var(--stage-${Math.min(index, 10)})` }} aria-live="polite">
          <div className="stage-panel-head">
            <div>
              <p className="eyebrow">{t('stageOf', { n: index + 1, total: stages.length })} · {range(selected)}</p>
              <h2>{pick(selected.nameEn, selected.namePa)}</h2>
              {mine && selected.code === myStage && (byDays
                ? <p className="here">{t('atStageByDays', { field: mine.plotName })}</p>
                : reportedSince && <p className="here">{t('atStageSince', { field: mine.plotName, date: date(reportedSince) })}</p>)}
            </div>
            <div className="row">
              <button type="button" className="btn ghost" disabled={index === 0}
                      onClick={() => showStage(stages[index - 1].code)}>‹ {t('prevStage')}</button>
              <button type="button" className="btn ghost" disabled={index === stages.length - 1}
                      onClick={() => showStage(stages[index + 1].code)}>{t('nextStage')} ›</button>
            </div>
          </div>

          {fields.length > 1 && (
            <label className="field">
              <span className="field-label">{t('whichField')}</span>
              <select value={mine!.cycleId}
                      onChange={(e) => { setPickedCycle(e.target.value); showStage(undefined); report.setError(undefined); }}>
                {fields.map((f) => <option key={f.cycleId} value={f.cycleId}>{f.plotName}</option>)}
              </select>
            </label>
          )}
          {code && <CropBulletinTile key={code} advice={advice.data} cropCode={code} />}
          {mine && calendar.data && <ShiftOffer key={mine.cycleId} calendar={calendar.data} onChange={calendar.setData} />}
          {bulletinTasks.length > 0 && (
            <div>
              <h3 className="eyebrow">{t('blTaskSection')}</h3>
              <ul className="tasks">
                {bulletinTasks.map((task) => (
                  <TaskItem key={task.id} task={task} cycleId={mine!.cycleId} cropCode={code} onChange={calendar.setData}
                            tasks={calendar.data!.tasks} heavyRain={calendar.data!.heavyRain}
                            closed={calendar.data!.status === 'harvested'} />
                ))}
              </ul>
            </div>
          )}

          {myTasks ? (
            <ul className="tasks">
              {myTasks.map((task) => (
                <TaskItem key={task.id} task={task} cycleId={mine!.cycleId} cropCode={code} onChange={calendar.setData}
                          sowingDate={calendar.data!.sowingDate} tasks={calendar.data!.tasks}
                          heavyRain={calendar.data!.heavyRain} closed={calendar.data!.status === 'harvested'} />
              ))}
            </ul>
          ) : (
            <ul className="stack">
              {selected.tasks.map((task) => (
                <li key={task.code} className="guide-task">
                  <div className="row between">
                    <strong>{pick(task.titleEn, task.titlePa)}</strong>
                    {!task.bySowing?.length && <span className="muted">{dayName(task.offsetDay)}</span>}
                  </div>
                  {!!task.bySowing?.length && (
                    <ul className="muted">
                      {task.bySowing.map((r) => (
                        <li key={r.sownFrom}>{t('sownDay', { from: sownDate(r.sownFrom), to: sownDate(r.sownTo), day: dayName(r.offsetDay) })}</li>
                      ))}
                    </ul>
                  )}
                  {/* Not shown to farmers: they get no text, experts and admins get it with a note. */}
                  {task.adviceState && task.adviceState !== 'shown' && (task.instructionsMd
                    ? <p><span className="chip chip-warning">{t('farmersNotSee')}</span></p>
                    : <div><p><strong className="advice-label">{t('advice')}</strong></p><AdviceHeld state={task.adviceState} /></div>)}
                  {task.instructionsMd && (typeof task.confidence === 'number' ? (
                    <div>
                      <p className="row"><strong className="advice-label">{t('advice')}</strong> <ConfidenceTag n={task.confidence} /></p>
                      <p>{pick(task.instructionsMd, task.instructionsPa)}</p>
                    </div>
                  ) : <p>{pick(task.instructionsMd, task.instructionsPa)}</p>)}
                  {task.lateInstructionsMd && (
                    <p><strong>{t(termsFor(code).lateAdviceLabel)}:</strong> {pick(task.lateInstructionsMd, task.lateInstructionsPa)}</p>
                  )}
                  {task.weatherRule && (
                    <div>
                      <p>
                        <strong>{t(task.weatherRule.effect === 'do_now' ? 'weatherRuleDoNow' : 'weatherRuleWait')}:</strong>{' '}
                        {pick(task.weatherRule.messageEn, task.weatherRule.messagePa)}
                      </p>
                      <p className="muted">{weatherRuleText(task.weatherRule, t)}</p>
                    </div>
                  )}
                  {task.sourceRef && <p className="source">{t('source')}: {pick(task.sourceRef, task.sourceRefPa)}</p>}
                </li>
              ))}
            </ul>
          )}
          {nextUp.length > 0 && (
            <div>
              <h3 className="eyebrow">{t('comingUp')}</h3>
              <ul className="tasks">
                {nextUp.map((task) => (
                  <TaskItem key={task.id} task={task} cycleId={mine!.cycleId} cropCode={code} onChange={calendar.setData}
                            sowingDate={calendar.data!.sowingDate} tasks={calendar.data!.tasks}
                            heavyRain={calendar.data!.heavyRain} />
                ))}
              </ul>
            </div>
          )}
          <ErrorBox error={calendar.error} retry={calendar.reload} />

          <div className="row">
            {mine && selected.code !== myStage && calendar.data?.status !== 'harvested' && (
              <form onSubmit={report.onSubmit} className="row">
                <button className="btn" disabled={report.busy}>{report.busy ? t('saving') : t('reportStage')}</button>
                <button type="button" className="btn ghost" onClick={() => showStage(undefined)}>{t('backToMyStage')}</button>
              </form>
            )}
            <button type="button" className="btn ghost" aria-expanded={tipOpen}
                    onClick={() => { setTipOpen(!tipOpen); setSent(false); }}>{t('shareTip')}</button>
          </div>
          <ErrorBox error={cropRefusal(report.error, t)} />
          {sent && <p className="ok" role="status">{t('tipSent')}</p>}
          {tipOpen && (
            <form className="tip-form stack" onSubmit={tip.onSubmit}>
              <p className="muted">{t('shareTipHelp')}</p>
              <input type="hidden" name="stageCode" value={selected.code} />
              <Field label={t('tipSign')} error={tip.fields.sign}><textarea name="sign" rows={2} required maxLength={500} autoFocus /></Field>
              <Field label={t('tipAdvice')} error={tip.fields.advice}><textarea name="advice" rows={2} required maxLength={1000} /></Field>
              <ErrorBox error={tip.error} />
              <div className="row">
                <button className="btn" disabled={tip.busy}>{tip.busy ? t('saving') : t('sendRecord')}</button>
                <button type="button" className="link" onClick={() => setTipOpen(false)}>{t('cancel')}</button>
              </div>
            </form>
          )}
        </section>
      )}

      {crop && guide.data && <p className="muted">{t(termsFor(code).guideIntro, { crop: pick(crop.nameEn, crop.namePa) })}</p>}
      {edition.data && <p className="muted edition">{t(edition.data.sourceDocId ? 'followsEdition' : 'followsOwnEdition', { season: edition.data.season })}</p>}
    </div>
    </div>
  );
}
