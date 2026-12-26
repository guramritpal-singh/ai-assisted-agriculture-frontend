'use client';

import { useState } from 'react';
import { ErrorBox, Loading } from '@/common/components/ui';
import { useLoad } from '@/common/hooks/useLoad';
import { useI18n } from '@/common/i18n/i18n';
import { addDays, todayInPunjab } from '@/common/lib/dates';
import { cropsPath, cyclePath } from '@/features/crop/api/cropApi';
import { termsFor } from '@/features/crop/model/cropTerms';
import type { Calendar, Crop } from '@/features/crop/model/types';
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
  // Open on the farmer's own crop when they have one.
  const code = cropCode ?? (meKnown ? me.data?.crops[0]?.cropCode ?? crops.data?.[0]?.code : undefined);
  const guide = useLoad<GuideStage[]>(code ? guidePath(code) : null);
  const edition = useLoad<Edition>(code ? editionPath(code) : null);
  const varieties = useLoad<Variety[]>(code ? varietiesPath(code) : null);
  const crop = crops.data?.find((c) => c.code === code);
  // Dates count from the farmer's own sowing date, else from today, until another day is chosen.
  const own = me.data?.crops.find((c) => c.cropCode === code);
  const [pickedDate, setPickedDate] = useState<string>();
  const sown = pickedDate ?? own?.sowingDate ?? todayInPunjab();
  // A crop keeps the calendar it started with, which may be older than the one on this page.
  const calendar = useLoad<Calendar>(own ? cyclePath(own.cycleId) : null);
  const startedOn = calendar.data?.editionSeason;
  const shifted = calendar.data?.shiftDays ?? 0;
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
        {crops.data && crops.data.length > 1 && (
          <label className="field">
            <span className="field-label">{t('crop')}</span>
            <select value={code ?? ''} onChange={(e) => { setCropCode(e.target.value); setPickedDate(undefined); }}>
              {crops.data.map((c) => <option key={c.code} value={c.code}>{pick(c.nameEn, c.namePa)}</option>)}
            </select>
          </label>
        )}
        {code && (
          <label className="field">
            <span className="field-label">{t(termsFor(code).dateLabel)}</span>
            <input type="date" value={sown} onChange={(e) => { if (e.target.value) setPickedDate(e.target.value); }} />
            <small className="muted">{own && sown === own.sowingDate ? t('cycleOwnDate', { field: own.plotName }) : t('cycleExampleDate')}</small>
          </label>
        )}
        {crop && (
          <p className="muted">
            {pick(crop.nameEn, crop.namePa)}{edition.data && <> · {t(edition.data.sourceDocId ? 'followsEdition' : 'followsOwnEdition', { season: edition.data.season })}</>}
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
