'use client';

import { useState } from 'react';
import { ErrorBox, Loading } from '@/common/components/ui';
import { useLoad } from '@/common/hooks/useLoad';
import { useI18n } from '@/common/i18n/i18n';
import { cropsPath } from '@/features/crop/api/cropApi';
import type { Crop } from '@/features/crop/model/types';
import { mePath } from '@/features/farmer/api/farmerApi';
import type { FarmerProfile } from '@/features/farmer/model/types';
import { editionPath, guidePath, varietiesPath } from '../api/knowledgeApi';
import type { Edition, GuideStage, Variety } from '../model/types';

/** A crop's whole cycle on one page, to read only: its stages, tasks and varieties. */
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

  return (
    <div className="stack-lg">
      <div className="stack">
        <h1>{t('cycleTitle')}</h1>
        <p className="muted">{t('cycleIntro')}</p>
        {crops.data && crops.data.length > 1 && (
          <label className="field">
            <span className="field-label">{t('crop')}</span>
            <select value={code ?? ''} onChange={(e) => setCropCode(e.target.value)}>
              {crops.data.map((c) => <option key={c.code} value={c.code}>{pick(c.nameEn, c.namePa)}</option>)}
            </select>
          </label>
        )}
        {crop && (
          <p className="muted">
            {pick(crop.nameEn, crop.namePa)}{edition.data && <> · {t('followsEdition', { season: edition.data.season })}</>}
          </p>
        )}
      </div>
      <ErrorBox error={crops.error ?? guide.error} retry={() => { crops.reload(); guide.reload(); }} />
      {!stages && !guide.error && !crops.error && <Loading />}

      {stages && (
        <section className="card stack-lg">
          <section className="stack">
            <h2>{t('cycleStages')}</h2>
            <div className="table-wrap">
              <table className="edition-table">
                <thead><tr><th scope="col">{t('stage')}</th><th scope="col">{t('cycleDays')}</th></tr></thead>
                <tbody>
                  {stages.map((s) => <tr key={s.code}><td>{pick(s.nameEn, s.namePa)}</td><td>{range(s)}</td></tr>)}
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
                    <th scope="col">{t('cycleTask')}</th><th scope="col">{t('cycleDay')}</th><th scope="col">{t('cycleWindow')}</th>
                    {hasPages && <th scope="col">{t('cyclePage')}</th>}
                  </tr>
                </thead>
                <tbody>
                  {tasks.map(({ stage, task }) => {
                    // Days that depend on the sowing date are listed under the task instead of in the day columns.
                    const bySowing = task.bySowing ?? [];
                    return (
                      <tr key={`${stage.code}-${task.code}`}>
                        <td>
                          {pick(task.titleEn, task.titlePa)}
                          <small className="muted" style={{ display: 'block' }}>{pick(stage.nameEn, stage.namePa)}</small>
                          {bySowing.map((r) => (
                            <small key={r.sownFrom} style={{ display: 'block' }}>
                              {t('sownDay', { from: sownDate(r.sownFrom), to: sownDate(r.sownTo), day: `${dayName(r.offsetDay)} (±${r.windowDays})` })}
                            </small>
                          ))}
                        </td>
                        <td>{bySowing.length ? '—' : dayName(task.offsetDay)}</td>
                        <td>{bySowing.length ? '—' : `±${task.windowDays}`}</td>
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
