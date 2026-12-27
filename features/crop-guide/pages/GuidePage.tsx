'use client';

import { Fragment, useState } from 'react';
import { formBody } from '@/common/api/client';
import { ErrorBox, Field, Loading, useSubmit } from '@/common/components/ui';
import { useLoad } from '@/common/hooks/useLoad';
import { useI18n } from '@/common/i18n/i18n';
import { todayInPunjab } from '@/common/lib/dates';
import { AdviceHeld } from '@/features/advice-check/components/AdviceHeld';
import { ConfidenceTag } from '@/features/advice-check/components/ConfidenceTag';
import { bulletinAdvicePath } from '@/features/bulletin/api/bulletinApi';
import { CropBulletinTile } from '@/features/bulletin/components/CropBulletinTile';
import type { BulletinAdvice } from '@/features/bulletin/model/types';
import { cropsPath, cyclePath, reportStage } from '@/features/crop/api/cropApi';
import { ShiftOffer } from '@/features/crop/components/ShiftOffer';
import { TaskItem } from '@/features/crop/components/TaskItem';
import { CATEGORY_KEYS } from '@/features/crop/components/CropOptions';
import { isBulletinTask, isStageTask } from '@/features/crop/model/followUp';
import { termsFor } from '@/features/crop/model/cropTerms';
import { byCategory, guideList, seasonsOf } from '@/features/crop/model/growingSeason';
import { cropRefusal } from '@/features/crop/model/refusal';
import type { Calendar, Crop } from '@/features/crop/model/types';
import { useAccount } from '@/features/account/components/AccountProvider';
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
  // The farmer's own crops come from their profile, names and all. The master list of crops names the crops until they
  // start one, and says each crop's category and growing seasons.
  const grows = !!me.data?.crops.length;
  const crops = useLoad<Crop[]>(meKnown ? cropsPath : null);
  const [cropCode, setCropCode] = useState<string>();
  const [picked, setPicked] = useState<string>();
  // Farmers see what is in season, and what they are growing; staff see everything.
  const { account, loading: accountLoading } = useAccount();
  const [showAll, setShowAll] = useState(false);
  const view = guideList(crops.data ?? [], {
    today: todayInPunjab(), staff: !!account && account.role !== 'farmer', showAll, growing: me.data?.crops ?? [],
    listed: grows ? me.data!.crops.map((c) => c.cropCode) : undefined,
  });
  const listed: { code: string; nameEn: string; namePa: string | null; plotName?: string }[] | undefined = grows
    ? me.data!.crops
        .filter((c, i, all) => all.findIndex((x) => x.cropCode === c.cropCode) === i) // one tab per crop, even on two fields
        .map((c) => ({ code: c.cropCode, nameEn: c.cropNameEn, namePa: c.cropNamePa, plotName: c.plotName }))
    : crops.data && view.crops;
  // Open on the farmer's own crop when they have one. A crop the restored filter hides gives way to the first listed.
  const code = meKnown && !accountLoading
    ? (listed?.some((c) => c.code === cropCode) ? cropCode : undefined) ?? me.data?.crops[0]?.cropCode ?? listed?.[0]?.code
    : undefined;
  // Whether a season must be asked for goes by all the crop has; the switch lists those on view.
  const multi = seasonsOf(crops.data?.find((c) => c.code === code)).length > 1;
  const seasons = seasonsOf(view.crops.find((c) => c.code === code));
  // The same crop can be growing on more than one field; the farmer picks which one this is about.
  const cropFields = me.data?.crops.filter((c) => c.cropCode === code) ?? [];
  const [pickedCycle, setPickedCycle] = useState<string>();
  // The season chosen here, else that of the farmer's own crop, else the first, as the server picks without a date.
  const [seasonPicked, setSeason] = useState<string>();
  const first = cropFields.find((c) => c.cycleId === pickedCycle) ?? cropFields[0];
  const season = seasons.find((s) => s.code === (seasonPicked ?? first?.growingSeason)) ?? seasons[0];
  const growingSeason = multi ? season?.code : undefined;
  // Nothing is asked for until it is known which season to ask for.
  const ready = !!code && (!!crops.data || !!crops.error);
  const guide = useLoad<GuideStage[]>(ready ? guidePath(code!, growingSeason) : null);
  const edition = useLoad<Edition>(ready ? editionPath(code!, growingSeason) : null);
  const terms = termsFor(edition.data?.dayZero ?? season?.dayZero);
  // No error shown: an older server or a failed load reads the same as no points.
  const advice = useLoad<BulletinAdvice[]>(bulletinAdvicePath);
  const [sent, setSent] = useState(false);
  const [tipOpen, setTipOpen] = useState(false);
  const tip = useSubmit((form) => shareTip({ ...formBody(form), cropCode: code }), (_, form) => {
    form.reset();
    setSent(true);
    setTipOpen(false);
  });
  const crop = listed?.find((c) => c.code === code);
  // Only the fields growing the season on show have tasks in this guide. An older server does not say their season.
  const fields = multi ? cropFields.filter((c) => !c.growingSeason || c.growingSeason === growingSeason) : cropFields;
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
  const chooseCrop = (next: string) => { setCropCode(next); setSeason(undefined); showStage(undefined); };
  const chooseSeason = (next: string) => { setSeason(next); showStage(undefined); report.setError(undefined); };
  const toggleAll = () => {
    if (showAll) { setSeason(undefined); showStage(undefined); }
    setShowAll(!showAll);
  };
  const filterLink = view.filtering && (
    <div>
      <button type="button" className="link" onClick={toggleAll}>{t(showAll ? 'showCropsInSeason' : 'showAllCrops')}</button>
    </div>
  );
  const tabbed = !!listed && listed.length > 1;
  const categoryOf = (c: string) => crops.data?.find((x) => x.code === c)?.category;
  const groups = byCategory((listed ?? []).map((c) => ({ ...c, category: categoryOf(c.code) })));

  return (
    <div className="guide-layout">
      {tabbed && (
        <aside className="crop-side">
          <p className="eyebrow" id="crop-tabs-label">{t('cropsTitle')}</p>
          <div className="crop-tabs" role="tablist" aria-labelledby="crop-tabs-label" aria-orientation="vertical">
            {groups.map((g) => (
              <Fragment key={g.category}>
                {groups.length > 1 && <p className="eyebrow" role="presentation">{t(CATEGORY_KEYS[g.category])}</p>}
                {g.crops.map((c) => {
                  const grown = me.data?.crops.find((x) => x.cropCode === c.code);
                  return (
                    <button key={c.code} type="button" role="tab" aria-selected={c.code === code}
                            className="crop-tab" onClick={() => chooseCrop(c.code)}>
                      <strong>{pick(c.nameEn, c.namePa)}</strong>
                      {grown && <small>{t('yourCropOn', { field: grown.plotName })}</small>}
                    </button>
                  );
                })}
              </Fragment>
            ))}
          </div>
          {filterLink}
        </aside>
      )}
    <div className="stack-lg guide-main">
      <h1>{t('guideTitle')}<HelpTip id="guide" /></h1>
      {growingSeason && (
        <label className="field">
          <span className="field-label">{t('chooseGrowingSeason')}</span>
          <select value={growingSeason} onChange={(e) => chooseSeason(e.target.value)}>
            {seasons.map((s) => <option key={s.code} value={s.code}>{pick(s.nameEn, s.namePa)}</option>)}
          </select>
        </label>
      )}
      {/* Under the crop tabs where there are any. */}
      {!tabbed && filterLink}
      {/* The guide of a farmer's own crop does not need the list of crops. */}
      <ErrorBox error={(grows ? undefined : crops.error) ?? guide.error} retry={() => { crops.reload(); guide.reload(); }} />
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
          {code && <CropBulletinTile key={code} advice={advice.data} cropCode={code} 
                                     ask={mine && calendar.data ? { cycleId: mine.cycleId, tasks: calendar.data.tasks } : undefined} />}
          {mine && calendar.data && <ShiftOffer key={mine.cycleId} calendar={calendar.data} onChange={calendar.setData} />}
          {bulletinTasks.length > 0 && (
            <div>
              <h3 className="eyebrow">{t('blTaskSection')}</h3>
              <ul className="tasks">
                {bulletinTasks.map((task) => (
                  <TaskItem key={task.id} task={task} cycleId={mine!.cycleId} dayZero={calendar.data!.dayZero} onChange={calendar.setData}
                            tasks={calendar.data!.tasks} heavyRain={calendar.data!.heavyRain}
                            closed={calendar.data!.status === 'harvested'} />
                ))}
              </ul>
            </div>
          )}

          {myTasks ? (
            <ul className="tasks">
              {myTasks.map((task) => (
                <TaskItem key={task.id} task={task} cycleId={mine!.cycleId} dayZero={calendar.data!.dayZero} onChange={calendar.setData}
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
                    <p><strong>{t(terms.lateAdviceLabel)}:</strong> {pick(task.lateInstructionsMd, task.lateInstructionsPa)}</p>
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
                  <TaskItem key={task.id} task={task} cycleId={mine!.cycleId} dayZero={calendar.data!.dayZero} onChange={calendar.setData}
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

      {crop && guide.data && <p className="muted">{t(terms.guideIntro, { crop: pick(crop.nameEn, crop.namePa) })}</p>}
      {edition.data && <p className="muted edition">{t(edition.data.sourceDocId ? 'followsEdition' : 'followsOwnEdition', { season: edition.data.season })}</p>}
    </div>
    </div>
  );
}
