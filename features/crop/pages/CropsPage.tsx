'use client';

import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
import { api } from '@/common/api/client';
import { ErrorBox, Loading, StatusChip } from '@/common/components/ui';
import { useLoad } from '@/common/hooks/useLoad';
import { useI18n } from '@/common/i18n/i18n';
import { plotsPath } from '@/features/field/api/fieldApi';
import type { Plot } from '@/features/field/model/types';
import { HelpTip } from '@/features/help/components/HelpTip';
import { cropsPath, cyclesOnPlotPath, removeCycle } from '../api/cropApi';
import { EditCropDialog } from '../components/EditCropDialog';
import { termsFor } from '../model/cropTerms';
import { dayZeroOf, withSeason } from '../model/growingSeason';
import type { Crop, CropCycle } from '../model/types';

/** Every crop on every one of the farmer's fields, growing ones first. */
export default function CropsPage() {
  const { t, pick, date } = useI18n();
  const plots = useLoad<Plot[]>(plotsPath);
  const crops = useLoad<Crop[]>(cropsPath);
  const { cycles, error: cyclesError, reload, setCycles } = useAllCycles(plots.data);
  const [removing, setRemoving] = useState<string[]>([]);
  const [removeError, setRemoveError] = useState<unknown>();
  const [editing, setEditing] = useState<CropCycle>();

  const remove = async (cycleId: string, crop: string, started: string) => {
    if (!window.confirm(t('cropDeleteConfirm', { crop, started }))) return;
    setRemoving((ids) => [...ids, cycleId]);
    setRemoveError(undefined);
    try {
      await removeCycle(cycleId);
      setCycles((list) => list.filter((c) => c.id !== cycleId));
    } catch (e) {
      setRemoveError(e);
    } finally {
      setRemoving((ids) => ids.filter((x) => x !== cycleId));
    }
  };

  const loadError = plots.error ?? crops.error ?? cyclesError;
  const retry = () => { plots.reload(); crops.reload(); reload(); };
  // Growing first, then harvested; newest sowing first within each.
  const shown = cycles && [...cycles].sort((a, b) =>
    Number(a.status === 'harvested') - Number(b.status === 'harvested') || b.sowingDate.localeCompare(a.sowingDate));

  return (
    <div className="stack-lg">
      <div className="row between">
        <h1>{t('myCrops')}<HelpTip id="crops-list" /></h1>
        <Link href="/crops/new" className="btn">+ {t('startCrop')}</Link>
      </div>

      <section className="stack">
        {loadError ? <ErrorBox error={loadError} retry={retry} /> : (!shown || !crops.data) && <Loading />}
        <ErrorBox error={removeError} />
        {shown?.length === 0 && <p className="muted">{t('noCrops')}</p>}
        {crops.data && shown && shown.length > 0 && (
          <ul className="list">
            {shown.map((c) => {
              const crop = crops.data?.find((x) => x.id === c.cropId);
              const name = crop ? withSeason(pick(crop.nameEn, crop.namePa), crop, c, pick) : '—';
              const started = t(termsFor(dayZeroOf(crop, c)).startedOn, { date: date(c.sowingDate) });
              return (
                <li key={c.id} className="list-item crops-card">
                  <div className="crops-card-head">
                    <strong>{name}</strong>
                    <StatusChip status={c.status} />
                  </div>
                  <span className="muted">{plots.data?.find((p) => p.id === c.plotId)?.name} · {started}</span>
                  <div className="crops-card-actions">
                    <Link href={`/crops/${c.id}`} className="btn" aria-label={t('cropOpenLabel', { crop: name })}>
                      {t('cropOpen')}
                    </Link>
                    {c.status !== 'harvested' && (
                      <button type="button" className="btn ghost" aria-label={t('cropEditLabel', { crop: name })}
                        onClick={() => setEditing(c)}>
                        {t('cropEdit')}
                      </button>
                    )}
                    <button type="button" className="link crops-card-delete" disabled={removing.includes(c.id)}
                      aria-label={t('cropDeleteLabel', { crop: name })} onClick={() => remove(c.id, name, started)}>
                      {t('cropDelete')}
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      {editing && (
        <EditCropDialog key={editing.id} cycleId={editing.id} onClose={() => setEditing(undefined)}
          onSaved={(next) => setCycles((list) => list.map((c) => (c.id === next.cycleId
            ? { ...c, sowingDate: next.sowingDate, expectedHarvest: next.expectedHarvest, status: next.status,
                varietyId: next.varietyId ?? null, sowingMethod: next.sowingMethod ?? null }
            : c)))} />
      )}
    </div>
  );
}

/** The crops of all the fields as one list; the server has them by field. Undefined until every field has answered. */
function useAllCycles(plots: Plot[] | undefined) {
  const [cycles, setList] = useState<CropCycle[]>();
  const [error, setError] = useState<unknown>();
  const [version, setVersion] = useState(0);

  useEffect(() => {
    if (!plots) return;
    let current = true;
    setError(undefined);
    Promise.all(plots.map((p) => api<CropCycle[]>(cyclesOnPlotPath(p.id))))
      .then((lists) => { if (current) setList(lists.flat()); })
      .catch((e) => { if (current) setError(e); });
    return () => { current = false; };
  }, [plots, version]);

  const reload = useCallback(() => setVersion((v) => v + 1), []);
  const setCycles = useCallback((change: (list: CropCycle[]) => CropCycle[]) => setList((l) => l && change(l)), []);
  return { cycles, error, reload, setCycles };
}
