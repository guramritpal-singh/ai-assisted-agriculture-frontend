'use client';

import Link from 'next/link';
import { use } from 'react';
import { useChoices } from '@/common/choices/choices';
import { ErrorBox, Loading, StatusChip } from '@/common/components/ui';
import { useLoad } from '@/common/hooks/useLoad';
import { useI18n } from '@/common/i18n/i18n';
import { cropsPath, cyclesOnPlotPath } from '@/features/crop/api/cropApi';
import { StartCropForm } from '@/features/crop/components/StartCropForm';
import { termsFor } from '@/features/crop/model/cropTerms';
import type { Crop, CropCycle } from '@/features/crop/model/types';
import { plotsPath } from '../api/fieldApi';
import type { Plot } from '../model/types';

export default function FieldPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { t, pick, date } = useI18n();
  const { label } = useChoices();
  const plots = useLoad<Plot[]>(plotsPath);
  const cycles = useLoad<CropCycle[]>(cyclesOnPlotPath(id));
  const crops = useLoad<Crop[]>(cropsPath);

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
          {[plot.village, label('district', plot.district), plot.areaAcres != null && `${plot.areaAcres} ac`,
            label('soil_type', plot.soilType), label('irrigation_source', plot.irrigationSource)]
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
                  <span className="muted">{t(termsFor(crop?.code).startedOn, { date: date(c.sowingDate) })}</span>
                  <StatusChip status={c.status} />
                </Link>
              </li>
            );
          })}
        </ul>
      </section>

      <StartCropForm plotId={id} />
    </div>
  );
}
