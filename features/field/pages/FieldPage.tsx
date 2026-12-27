'use client';

import Link from 'next/link';
import { use, useState } from 'react';
import { useChoices } from '@/common/choices/choices';
import { ErrorBox, Loading, StatusChip } from '@/common/components/ui';
import { useLoad } from '@/common/hooks/useLoad';
import { useI18n } from '@/common/i18n/i18n';
import { cropsPath, cyclesOnPlotPath, removeCycle } from '@/features/crop/api/cropApi';
import { StartCropForm } from '@/features/crop/components/StartCropForm';
import { termsFor } from '@/features/crop/model/cropTerms';
import { dayZeroOf, withSeason } from '@/features/crop/model/growingSeason';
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
  const [removing, setRemoving] = useState<string[]>([]);
  const [removed, setRemoved] = useState<string[]>([]);
  const [removeError, setRemoveError] = useState<unknown>();

  if (plots.error) return <ErrorBox error={plots.error} retry={plots.reload} />;
  if (!plots.data) return <Loading />;
  const plot = plots.data.find((p) => p.id === id);
  if (!plot) return <p className="error">{t('fieldNotFound')}</p>;
  const cropOf = (cropId: number) => crops.data?.find((c) => c.id === cropId);
  // Deleted rows are filtered out, so that two deletes under way cannot bring each other's row back.
  const shown = cycles.data?.filter((c) => !removed.includes(c.id));

  const remove = async (cycleId: string, crop: string, started: string) => {
    if (!window.confirm(t('cropDeleteConfirm', { crop, started }))) return;
    setRemoving((ids) => [...ids, cycleId]);
    setRemoveError(undefined);
    try {
      await removeCycle(cycleId);
      setRemoved((ids) => [...ids, cycleId]);
    } catch (e) {
      setRemoveError(e);
    } finally {
      setRemoving((ids) => ids.filter((x) => x !== cycleId));
    }
  };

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
        <ErrorBox error={removeError} />
        {shown?.length === 0 && <p className="muted">{t('noCyclesOnField')}</p>}
        <ul className="list">
          {shown?.map((c) => {
            const crop = cropOf(c.cropId);
            const name = crop ? withSeason(pick(crop.nameEn, crop.namePa), crop, c, pick) : '—';
            const started = t(termsFor(dayZeroOf(crop, c)).startedOn, { date: date(c.sowingDate) });
            return (
              <li key={c.id} className="list-item crop-row">
                <Link href={`/crops/${c.id}`}>
                  <strong>{name}</strong>
                  <span className="muted">{started}</span>
                  <StatusChip status={c.status} />
                </Link>
                <button type="button" className="link" disabled={removing.includes(c.id)}
                  aria-label={t('cropDeleteLabel', { crop: name })} onClick={() => remove(c.id, name, started)}>
                  {t('cropDelete')}
                </button>
              </li>
            );
          })}
        </ul>
      </section>

      {/* Loads again once a crop is removed, so the field is free to take another. */}
      <StartCropForm key={removed.length} plotId={id} />
    </div>
  );
}
