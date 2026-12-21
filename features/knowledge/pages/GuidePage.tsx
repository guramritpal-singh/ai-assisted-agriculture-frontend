'use client';

import { useState } from 'react';
import { formBody } from '@/common/api/client';
import { ErrorBox, Field, Loading, useSubmit } from '@/common/components/ui';
import { useLoad } from '@/common/hooks/useLoad';
import { useI18n } from '@/common/i18n/i18n';
import { cropsPath, reportStage } from '@/features/crop/api/cropApi';
import { termsFor } from '@/features/crop/model/cropTerms';
import type { Crop } from '@/features/crop/model/types';
import { mePath } from '@/features/farmer/api/farmerApi';
import type { FarmerProfile } from '@/features/farmer/model/types';
import { guidePath, shareTip } from '../api/knowledgeApi';
import type { GuideStage } from '../model/types';

export default function GuidePage() {
  const { t, pick, date } = useI18n();
  const crops = useLoad<Crop[]>(cropsPath);
  const me = useLoad<FarmerProfile>(mePath);
  const meKnown = me.data !== undefined || me.error !== undefined; // a 404 just means no profile yet
  const [cropCode, setCropCode] = useState<string>();
  const [picked, setPicked] = useState<string>();
  // Open on the farmer's own crop when they have one.
  const code = cropCode ?? (meKnown ? me.data?.crops[0]?.cropCode ?? crops.data?.[0]?.code : undefined);
  const guide = useLoad<GuideStage[]>(code ? guidePath(code) : null);
  const [sent, setSent] = useState(false);
  const tip = useSubmit((form) => shareTip({ ...formBody(form), cropCode: code }), (_, form) => {
    form.reset();
    setSent(true);
  });
  const crop = crops.data?.find((c) => c.code === code);
  const mine = me.data?.crops.find((c) => c.cropCode === code);
  const stages = guide.data;
  const currentIndex = stages?.findIndex((s) => s.code === mine?.stageCode) ?? -1;
  // The tile the farmer clicked, else the stage their crop is at, else the first.
  const selected = stages?.find((s) => s.code === picked) ?? stages?.[Math.max(0, currentIndex)];
  const report = useSubmit(() => reportStage(mine!.cycleId, selected!.code), () => me.reload());
  const range = (s: GuideStage) => s.endDay < 0 ? t('daysBefore', { from: -s.startDay, to: -s.endDay }) : t('days', { from: s.startDay, to: s.endDay });

  const chooseCrop = (next: string) => { setCropCode(next); setPicked(undefined); };

  return (
    <div className="guide-layout">
      {crops.data && crops.data.length > 1 && (
        <aside className="crop-side">
          <p className="eyebrow" id="crop-tabs-label">{t('cropsTitle')}</p>
          <div className="crop-tabs" role="tablist" aria-labelledby="crop-tabs-label" aria-orientation="vertical">
            {crops.data.map((c) => {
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
      <h1>{t('guideTitle')}</h1>
      <p className="notice">{t('draftNotice')}</p>
      <ErrorBox error={crops.error ?? guide.error} retry={() => { crops.reload(); guide.reload(); }} />
      {!guide.data && !guide.error && <Loading />}
      {crop && guide.data && <p className="muted">{t(termsFor(code).guideIntro, { crop: pick(crop.nameEn, crop.namePa) })}</p>}

      {stages && (
        <ol className="stage-tiles" aria-label={t('stage')}>
          {stages.map((s, i) => {
            const state = currentIndex < 0 ? '' : i < currentIndex ? 'past' : i === currentIndex ? 'now' : 'next';
            return (
              <li key={s.code}>
                <button type="button" className={`stage-tile ${state}`} aria-pressed={s.code === selected?.code}
                        style={{ ['--dot' as string]: `var(--stage-${Math.min(i, 10)})` }} onClick={() => setPicked(s.code)}>
                  <span className="tile-step">{state === 'past' ? '✓' : i + 1}</span>
                  <strong>{pick(s.nameEn, s.namePa)}</strong>
                  <span className="tile-days">{range(s)}</span>
                  <span className="tile-foot">
                    {state === 'now' ? t('yourCropIsHere') : state === 'past' ? t('stageDone') : (s.tasks.length === 1 ? t('taskCountOne') : t('taskCount', { n: s.tasks.length }))}
                  </span>
                </button>
              </li>
            );
          })}
        </ol>
      )}

      {stages && selected && (
        <section className={`card stage-panel${selected.code === mine?.stageCode ? ' now' : ''}`}
                 style={{ ['--dot' as string]: `var(--stage-${Math.min(stages.indexOf(selected), 10)})` }} aria-live="polite">
          <div className="stage-panel-head">
            <div>
              <p className="eyebrow">{t('stageOf', { n: stages.indexOf(selected) + 1, total: stages.length })} · {range(selected)}</p>
              <h2>{pick(selected.nameEn, selected.namePa)}</h2>
            </div>
            {mine && selected.code === mine.stageCode && (
              <p className="here">{t('atStageSince', { field: mine.plotName, date: date(mine.stageSince) })}</p>
            )}
          </div>
          <ul className="stack">
            {selected.tasks.map((task) => (
              <li key={task.code} className="guide-task">
                <div className="row between">
                  <strong>{pick(task.titleEn, task.titlePa)}</strong>
                  <span className="muted">{task.offsetDay < 0 ? t('dayBefore', { n: -task.offsetDay }) : t('dayOffset', { n: task.offsetDay })}</span>
                </div>
                {task.instructionsMd && <p>{task.instructionsMd}</p>}
                {task.sourceRef && <p className="source">{t('source')}: {task.sourceRef}</p>}
              </li>
            ))}
          </ul>
          {mine && selected.code !== mine.stageCode && (
            <form onSubmit={report.onSubmit} className="row">
              <button className="btn ghost" disabled={report.busy}>{report.busy ? t('saving') : t('reportStage')}</button>
              <ErrorBox error={report.error} />
            </form>
          )}
        </section>
      )}

      {guide.data && (
        <form className="card stack" onSubmit={tip.onSubmit} onChange={() => setSent(false)}>
          <h2>{t('shareTip')}</h2>
          <p className="muted">{t('shareTipHelp')}</p>
          <Field label={t('stage')}>
            <select name="stageCode" required>
              {guide.data.map((s) => <option key={s.code} value={s.code}>{pick(s.nameEn, s.namePa)}</option>)}
            </select>
          </Field>
          <Field label={t('tipSign')} error={tip.fields.sign}><textarea name="sign" rows={2} required maxLength={500} /></Field>
          <Field label={t('tipAdvice')} error={tip.fields.advice}><textarea name="advice" rows={2} required maxLength={1000} /></Field>
          <ErrorBox error={tip.error} />
          {sent && <p className="ok" role="status">{t('tipSent')}</p>}
          <button className="btn" disabled={tip.busy}>{tip.busy ? t('saving') : t('sendRecord')}</button>
        </form>
      )}
    </div>
    </div>
  );
}
