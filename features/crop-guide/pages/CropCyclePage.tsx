'use client';

import { useState } from 'react';
import { ErrorBox, Loading } from '@/common/components/ui';
import { useLoad } from '@/common/hooks/useLoad';
import { useI18n } from '@/common/i18n/i18n';
import { addDays, todayInPunjab } from '@/common/lib/dates';
import { cropsPath, cyclePath } from '@/features/crop/api/cropApi';
import { CropOptions } from '@/features/crop/components/CropOptions';
import { termsFor } from '@/features/crop/model/cropTerms';
import { guideList, pickGrowingSeason, seasonsOf } from '@/features/crop/model/growingSeason';
import type { Calendar, Crop } from '@/features/crop/model/types';
import { useAccount } from '@/features/account/components/AccountProvider';
import { mePath } from '@/features/profile/api/farmerApi';
import type { FarmerProfile } from '@/features/profile/model/types';
import { editionPath, guidePath, varietiesPath } from '../api/cropGuideApi';
import type { Edition, GuideStage, GuideTask, Variety } from '../model/types';

/** The week a day falls in, counted from 1: days 0 to 6 are week 1, and the 7 days before day 0 are the first week before. */
const weekOf = (day: number) => (day < 0 ? Math.ceil(-day / 7) : Math.floor(day / 7) + 1);

/** A task's days for a crop sown on this date, picked as the server does: the range covering it, else the task's own days. */
function daysFor(task: GuideTask, sown: string): { offsetDay: number; windowDays: number } {
  const day = sown.slice(5);
  return task.bySowing?.find(({ sownFrom, sownTo }) => (sownFrom <= sownTo
    ? day >= sownFrom && day <= sownTo : day >= sownFrom || day <= sownTo)) ?? task;
}

/** A crop's whole cycle on one page, to read only: its stages and tasks with their dates, and its varieties. */
export default function CropCyclePage() {
  const { t, pick, date } = useI18n();
  const crops = useLoad<Crop[]>(cropsPath);
  const me = useLoad<FarmerProfile>(mePath);
  const meKnown = me.data !== undefined || me.error !== undefined; // a 404 just means no profile yet
  const [cropCode, setCropCode] = useState<string>();
  // As on the guide: farmers see what is in season, and what they are growing; staff see everything.
  const { account, loading: accountLoading } = useAccount();
  const [showAll, setShowAll] = useState(false);
  const view = guideList(crops.data ?? [], {
    today: todayInPunjab(), staff: !!account && account.role !== 'farmer', showAll, growing: me.data?.crops ?? [],
  });
  // Open on the farmer's own crop when they have one. A crop the restored filter hides gives way to the first listed.
  const code = meKnown && !accountLoading
    ? (view.crops.some((c) => c.code === cropCode) ? cropCode : undefined) ?? me.data?.crops[0]?.cropCode ?? view.crops[0]?.code
    : undefined;
  const crop = crops.data?.find((c) => c.code === code);
  // Whether a season must be asked for goes by all the crop has; the picker lists those on view.
  const multi = seasonsOf(crop).length > 1;
  const seasons = seasonsOf(view.crops.find((c) => c.code === code));
  const mine = me.data?.crops.find((c) => c.cropCode === code);
  const [pickedDate, setPickedDate] = useState<string>();
  // A crop keeps the calendar it started with, which may be older than the one on this page.
  const calendar = useLoad<Calendar>(mine ? cyclePath(mine.cycleId) : null);
  // The season chosen here, else the farmer's own crop's, else the one for the date.
  const [seasonPicked, setSeason] = useState<string>();
  const season = seasons.find((s) => s.code === (seasonPicked ?? mine?.growingSeason ?? calendar.data?.growingSeason))
    ?? pickGrowingSeason(seasons, pickedDate ?? todayInPunjab());
  const growingSeason = multi ? season?.code : undefined;
  // Their own crop's date and calendar say nothing about another season.
  const own = !multi || (mine?.growingSeason ?? calendar.data?.growingSeason) === growingSeason ? mine : undefined;
  // Dates count from the farmer's own sowing date, else from today, until another day is chosen.
  const sown = pickedDate ?? own?.sowingDate ?? todayInPunjab();
  // Nothing is asked for until it is known which season to ask for.
  const ready = !!code && (!!crops.data || !!crops.error)
    && !(multi && mine && !mine.growingSeason && !calendar.data && !calendar.error);
  const guide = useLoad<GuideStage[]>(ready ? guidePath(code!, growingSeason) : null);
  const edition = useLoad<Edition>(ready ? editionPath(code!, growingSeason) : null);
  const varieties = useLoad<Variety[]>(ready ? varietiesPath(code!, growingSeason) : null);
  const terms = termsFor(edition.data?.dayZero ?? season?.dayZero);
  const startedOn = own ? calendar.data?.editionSeason : undefined;
  const shifted = own ? calendar.data?.shiftDays ?? 0 : 0;
  const stages = guide.data;
  const tasks = stages?.flatMap((stage) => stage.tasks.map((task) => ({ stage, task }))) ?? [];
  const hasPages = tasks.some(({ task }) => task.sourcePage);

  const dayName = (n: number) => (n < 0 ? t('dayBefore', { n: -n }) : t('dayOffset', { n }));
  const range = (s: GuideStage) => {
    if (s.endDay < 0) return t('daysBefore', { from: -s.startDay, to: -s.endDay });
    // A stage that starts before sowing and ends after it names each end in full.
    if (s.startDay < 0) return `${dayName(s.startDay)} – ${dayName(s.endDay)}`;
    return t('days', { from: s.startDay, to: s.endDay });
  };
  // date() reads a full date; the year is not shown.
  const sownDate = (monthDay: string) => date(`2000-${monthDay}`);

  const week = (n: number) => {
    if (n >= 0) return t('cycleWeek', { n: weekOf(n) });
    return weekOf(n) === 1 ? t('cycleWeekBefore') : t('cycleWeeksBefore', { n: weekOf(n) });
  };
  const weeks = (from: number, to: number) => {
    if (week(from) === week(to)) return week(from);
    if (from >= 0) return t('cycleWeeks', { from: weekOf(from), to: weekOf(to) });
    return to < 0 ? t('cycleWeeksBefore', { n: `${weekOf(from)}–${weekOf(to)}` }) : `${week(from)} – ${week(to)}`;
  };
  /** The dates for a run of days after sowing, with the weeks and the days themselves in small text below. */
  const when = (from: number, to: number, days: string) => (
    <>
      {date(addDays(sown, from))}{to !== from && ` – ${date(addDays(sown, to))}`}
      <small className="muted" style={{ display: 'block' }}>{weeks(from, to)} · {days}</small>
    </>
  );

  return (
    <div className="stack-lg">
      <div className="stack">
        <h1>{t('cycleTitle')}</h1>
        <p className="muted">{t('cycleIntro')}</p>
        {view.crops.length > 1 && (
          <label className="field">
            <span className="field-label">{t('crop')}</span>
            <select value={code ?? ''} onChange={(e) => { setCropCode(e.target.value); setPickedDate(undefined); setSeason(undefined); }}>
              <CropOptions crops={view.crops} />
            </select>
          </label>
        )}
        {growingSeason && (
          <label className="field">
            <span className="field-label">{t('chooseGrowingSeason')}</span>
            <select value={growingSeason} onChange={(e) => setSeason(e.target.value)}>
              {seasons.map((s) => <option key={s.code} value={s.code}>{pick(s.nameEn, s.namePa)}</option>)}
            </select>
          </label>
        )}
        {view.filtering && (
          <div>
            <button type="button" className="link" onClick={() => { if (showAll) setSeason(undefined); setShowAll(!showAll); }}>
              {t(showAll ? 'showCropsInSeason' : 'showAllCrops')}
            </button>
          </div>
        )}
        {code && (
          <label className="field">
            <span className="field-label">{t(terms.dateLabel)}</span>
            <input type="date" value={sown} onChange={(e) => { if (e.target.value) setPickedDate(e.target.value); }} />
            <small className="muted">{own && sown === own.sowingDate ? t('cycleOwnDate', { field: own.plotName }) : t('cycleExampleDate')}</small>
          </label>
        )}
        {crop && (
          <p className="muted">
            {pick(crop.nameEn, crop.namePa)}{growingSeason && season && ` · ${pick(season.nameEn, season.namePa)}`}{edition.data && <> · {t(edition.data.sourceDocId ? 'followsEdition' : 'followsOwnEdition', { season: edition.data.season })}</>}
          </p>
        )}
      </div>
      {startedOn && edition.data && startedOn !== edition.data.season && (
        <p className="notice">{t('cycleOlder', { season: startedOn })}</p>
      )}
      {!!shifted && (
        <p className="notice">{t(shifted > 0 ? 'cycleMovedLater' : 'cycleMovedEarlier', { n: Math.abs(shifted) })}</p>
      )}
      <ErrorBox error={crops.error ?? guide.error} retry={() => { crops.reload(); guide.reload(); }} />
      {!stages && !guide.error && !crops.error && <Loading />}

      {stages && (
        <section className="card stack-lg">
          <section className="stack">
            <h2>{t('cycleStages')}</h2>
            <div className="table-wrap">
              <table className="edition-table">
                <thead><tr><th scope="col">{t('stage')}</th><th scope="col">{t('cycleWhen')}</th></tr></thead>
                <tbody>
                  {stages.map((s) => <tr key={s.code}><td>{pick(s.nameEn, s.namePa)}</td><td>{when(s.startDay, s.endDay, range(s))}</td></tr>)}
                </tbody>
              </table>
            </div>
          </section>

          <section className="stack">
            <h2>{t('cycleTasks')}</h2>
            <div className="table-wrap">
              <table className="edition-table">
                <thead>
                  <tr>
                    <th scope="col">{t('cycleTask')}</th><th scope="col">{t('cycleWhen')}</th>
                    {hasPages && <th scope="col">{t('cyclePage')}</th>}
                  </tr>
                </thead>
                <tbody>
                  {tasks.map(({ stage, task }) => {
                    const { offsetDay, windowDays } = daysFor(task, sown);
                    return (
                      <tr key={`${stage.code}-${task.code}`}>
                        <td>
                          {pick(task.titleEn, task.titlePa)}
                          <small className="muted" style={{ display: 'block' }}>{pick(stage.nameEn, stage.namePa)}</small>
                        </td>
                        <td>{when(offsetDay - windowDays, offsetDay + windowDays, `${dayName(offsetDay)}${windowDays ? ` (±${windowDays})` : ''}`)}</td>
                        {hasPages && <td>{task.sourcePage ?? '—'}</td>}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>
        </section>
      )}

      {code && (
        <section className="card stack">
          <h2>{t('varietiesTitle')}</h2>
          <ErrorBox error={varieties.error} retry={varieties.reload} />
          {!varieties.data ? !varieties.error && <Loading />
            : varieties.data.length === 0 ? <p className="muted">{t('cycleNoVarieties')}</p> : (
              <div className="table-wrap">
                <table className="edition-table">
                  <thead>
                    <tr><th scope="col">{t('variety')}</th><th scope="col">{t('cycleMaturity')}</th><th scope="col">{t('cycleSowing')}</th></tr>
                  </thead>
                  <tbody>
                    {varieties.data.map((v) => (
                      <tr key={v.id}>
                        <td>{v.name}</td>
                        <td>{v.durationDays ?? '—'}</td>
                        <td>{v.sowingFrom && v.sowingTo ? `${sownDate(v.sowingFrom)} – ${sownDate(v.sowingTo)}` : '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
        </section>
      )}
    </div>
  );
}
