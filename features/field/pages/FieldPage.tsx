'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { use, useState } from 'react';
import { formBody } from '@/common/api/client';
import { ErrorBox, Field, Loading, StatusChip, useSubmit } from '@/common/components/ui';
import { useLoad } from '@/common/hooks/useLoad';
import { useI18n } from '@/common/i18n/i18n';
import { todayInPunjab } from '@/common/lib/dates';
import { cropsPath, cyclesOnPlotPath, startCycle } from '@/features/crop/api/cropApi';
import type { Crop, CropCycle } from '@/features/crop/model/types';
import { varietiesPath } from '@/features/knowledge/api/knowledgeApi';
import type { Variety } from '@/features/knowledge/model/types';
import { plotsPath } from '../api/fieldApi';
import type { Plot } from '../model/types';

export default function FieldPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { t, pick, date } = useI18n();
  const router = useRouter();
  const plots = useLoad<Plot[]>(plotsPath);
  const cycles = useLoad<CropCycle[]>(cyclesOnPlotPath(id));
  const crops = useLoad<Crop[]>(cropsPath);
  const [cropCode, setCropCode] = useState<string>();
  const chosen = cropCode ?? crops.data?.[0]?.code;
  const varieties = useLoad<Variety[]>(chosen ? varietiesPath(chosen) : null);
  const start = useSubmit(
    (form) => startCycle({ ...formBody(form), plotId: id }),
    (calendar) => router.push(`/crops/${calendar.cycleId}`),
  );

  if (plots.error) return <ErrorBox error={plots.error} retry={plots.reload} />;
  if (!plots.data) return <Loading />;
  const plot = plots.data.find((p) => p.id === id);
  if (!plot) return <p className="error">{t('fieldNotFound')}</p>;
  const cropOf = (cropId: number) => crops.data?.find((c) => c.id === cropId);

  return (
    <div className="stack-lg">
      <div>
        <Link href="/fields" className="link">← {t('fieldsTitle')}</Link>
        <h1>{plot.name}</h1>
        <p className="muted">
          {[plot.village, plot.district, plot.areaAcres != null && `${plot.areaAcres} ac`, plot.soilType, plot.irrigationSource]
            .filter(Boolean).join(' · ')}
        </p>
      </div>

      <section className="stack">
        <h2>{t('cropsOnField')}</h2>
        <ErrorBox error={cycles.error} retry={cycles.reload} />
        {cycles.data?.length === 0 && <p className="muted">{t('noCyclesOnField')}</p>}
        <ul className="list">
          {cycles.data?.map((c) => {
            const crop = cropOf(c.cropId);
            return (
              <li key={c.id}>
                <Link href={`/crops/${c.id}`} className="list-item">
                  <strong>{crop ? pick(crop.nameEn, crop.namePa) : '—'}</strong>
                  <span className="muted">{t('sown', { date: date(c.sowingDate) })}</span>
                  <StatusChip status={c.status} />
                </Link>
              </li>
            );
          })}
        </ul>
      </section>

      <form className="card stack" onSubmit={start.onSubmit}>
        <h2>{t('startCrop')}</h2>
        <div className="grid2">
          <Field label={t('crop')} error={start.fields.cropCode}>
            <select name="cropCode" value={chosen ?? ''} onChange={(e) => setCropCode(e.target.value)} required>
              {crops.data?.map((c) => <option key={c.code} value={c.code}>{pick(c.nameEn, c.namePa)}</option>)}
            </select>
          </Field>
          <Field label={t('variety')} hint={t('optional')}>
            <select name="varietyId" defaultValue="" key={chosen}>
              <option value="">{t('chooseVariety')}</option>
              {varieties.data?.map((v) => (
                <option key={v.id} value={v.id}>{v.name}{v.durationDays ? ` (${v.durationDays} d)` : ''}</option>
              ))}
            </select>
          </Field>
          <Field label={t('sowingDate')} error={start.fields.sowingDate}>
            <input name="sowingDate" type="date" required defaultValue={todayInPunjab()} />
          </Field>
          <Field label={t('sowingMethod')} hint={t('optional')}>
            <select name="sowingMethod" defaultValue="">
              <option value="" />
              {['Seed drill', 'Happy Seeder', 'Super Seeder', 'Smart Seeder', 'Zero till drill', 'Broadcast'].map((m) =>
                <option key={m}>{m}</option>)}
            </select>
          </Field>
          <Field label={t('seedRate')} hint={t('optional')} error={start.fields.seedRateKgAcre}>
            <input name="seedRateKgAcre" type="number" min="0.1" step="0.1" inputMode="decimal" />
          </Field>
          <Field label={t('previousCrop')} hint={t('optional')}>
            <input name="previousCrop" maxLength={50} list="previous-crops" />
          </Field>
          <Field label={t('residueHandling')} hint={t('optional')}>
            <select name="residueHandling" defaultValue="">
              <option value="" />
              {['Mulched with Happy Seeder', 'Incorporated', 'Baled and removed', 'Chopped and spread', 'Burnt', 'No residue'].map((r) =>
                <option key={r}>{r}</option>)}
            </select>
          </Field>
        </div>
        <datalist id="previous-crops">
          {['Paddy', 'Basmati', 'Cotton', 'Maize', 'Moong', 'Potato', 'Fallow'].map((c) => <option key={c} value={c} />)}
        </datalist>
        <ErrorBox error={start.error} />
        <button className="btn" disabled={start.busy || !chosen}>{start.busy ? t('saving') : t('startCrop')}</button>
      </form>
    </div>
  );
}
