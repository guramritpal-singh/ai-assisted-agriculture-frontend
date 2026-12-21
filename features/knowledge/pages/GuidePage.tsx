'use client';

import { useState } from 'react';
import { formBody } from '@/common/api/client';
import { ErrorBox, Field, Loading, useSubmit } from '@/common/components/ui';
import { useLoad } from '@/common/hooks/useLoad';
import { useI18n } from '@/common/i18n/i18n';
import { cropsPath } from '@/features/crop/api/cropApi';
import { termsFor } from '@/features/crop/model/cropTerms';
import type { Crop } from '@/features/crop/model/types';
import { guidePath, shareTip } from '../api/knowledgeApi';
import type { GuideStage } from '../model/types';

export default function GuidePage() {
  const { t, pick } = useI18n();
  const crops = useLoad<Crop[]>(cropsPath);
  const [cropCode, setCropCode] = useState<string>();
  const code = cropCode ?? crops.data?.[0]?.code;
  const guide = useLoad<GuideStage[]>(code ? guidePath(code) : null);
  const [sent, setSent] = useState(false);
  const tip = useSubmit((form) => shareTip({ ...formBody(form), cropCode: code }), (_, form) => {
    form.reset();
    setSent(true);
  });
  const crop = crops.data?.find((c) => c.code === code);

  return (
    <div className="stack-lg">
      <div className="row between">
        <h1>{t('guideTitle')}</h1>
        {crops.data && crops.data.length > 1 && (
          <select value={code} onChange={(e) => setCropCode(e.target.value)} aria-label={t('crop')}>
            {crops.data.map((c) => <option key={c.code} value={c.code}>{pick(c.nameEn, c.namePa)}</option>)}
          </select>
        )}
      </div>
      <p className="notice">{t('draftNotice')}</p>
      <ErrorBox error={crops.error ?? guide.error} retry={() => { crops.reload(); guide.reload(); }} />
      {!guide.data && !guide.error && <Loading />}
      {crop && guide.data && <p className="muted">{t(termsFor(code).guideIntro, { crop: pick(crop.nameEn, crop.namePa) })}</p>}

      <ol className="guide">
        {guide.data?.map((s, i) => (
          <li key={s.code} style={{ ['--dot' as string]: `var(--stage-${Math.min(i, 10)})` }}>
            <div className="guide-head">
              <h2>{pick(s.nameEn, s.namePa)}</h2>
              <span className="muted">{s.endDay < 0 ? t('daysBefore', { from: -s.startDay, to: -s.endDay }) : t('days', { from: s.startDay, to: s.endDay })}</span>
            </div>
            <ul className="stack">
              {s.tasks.map((task) => (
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
          </li>
        ))}
      </ol>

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
  );
}
