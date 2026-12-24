'use client';

import { useState } from 'react';
import { ApiError } from '@/common/api/client';
import { ErrorBox, Field, Loading, useSubmit } from '@/common/components/ui';
import { useI18n } from '@/common/i18n/i18n';
import { todayInPunjab } from '@/common/lib/dates';
import { cropRefusal } from '@/features/crop/model/refusal';
import { HelpTip } from '@/features/help/components/HelpTip';
import { addIrrigation, removeIrrigation } from '../api/irrigationApi';
import type { Irrigation } from '../model/types';
import { RainQuestion } from './RainQuestion';
import { useWater } from './useWater';
import { WaterAdviceBlock } from './WaterAdviceBlock';

/** A wheat crop's irrigation advice, then the facts behind it: its irrigations and the district's recent rain. */
export function WaterCard({ cycleId, sowingDate, changed, taskName, onIrrigationsChanged, readOnly = false }: {
  cycleId: string; sowingDate: string; changed: string;
  /** The title of the task with a template code. */
  taskName: (code: string) => string | undefined;
  /** Removing an irrigation puts its task back to do, so the crop's tasks need loading again. */
  onIrrigationsChanged: () => void;
  /** A harvested crop: the record is shown, nothing can be changed. */
  readOnly?: boolean;
}) {
  const { t, date } = useI18n();
  const water = useWater(cycleId, changed);
  const [removing, setRemoving] = useState<string>();
  const [removeError, setRemoveError] = useState<unknown>();
  const add = useSubmit(
    (form) => addIrrigation(cycleId, (form.elements.namedItem('irrigatedOn') as HTMLInputElement).value),
    (next) => { water.setData(next); onIrrigationsChanged(); });

  async function remove(i: Irrigation) {
    const linked = i.taskCode ? ` ${t('irrigationRemoveTask')}` : '';
    if (!window.confirm(t('irrigationRemoveConfirm', { date: date(i.irrigatedOn) }) + linked)) return;
    setRemoving(i.id);
    setRemoveError(undefined);
    try {
      water.setData(await removeIrrigation(cycleId, i.id));
      onIrrigationsChanged();
    } catch (e) {
      setRemoveError(e);
    } finally {
      setRemoving(undefined);
    }
  }

  const addRefused = cropRefusal(add.error, t);
  // A server without the water record yet: no card.
  if (water.error?.status === 404) return null;
  const today = todayInPunjab();
  return (
    <section className="card stack" id="water">
      <h2>{t('waterTitle')}<HelpTip id="water-rain" /></h2>
      <ErrorBox error={water.error} retry={water.reload} />
      {!water.data ? (!water.error && <Loading />) : (
        <>
          {/* A harvested crop is past advice. */}
          {!readOnly && water.data.advice && (
            <WaterAdviceBlock advice={water.data.advice} since={water.data.irrigations[0]?.irrigatedOn ?? sowingDate} />
          )}
          <h3 className="eyebrow">{t('irrigationsTitle')}</h3>
          {water.data.irrigations.length === 0 && <p className="muted">{t('noIrrigations')}</p>}
          {water.data.irrigations.length > 0 && (
            <ul className="water-list">
              {water.data.irrigations.map((i) => (
                <li key={i.id}>
                  <span>
                    <strong>{date(i.irrigatedOn)}</strong>
                    {i.taskCode && taskName(i.taskCode) && <span className="muted"> · {taskName(i.taskCode)}</span>}
                  </span>
                  {!readOnly && (
                    <button type="button" className="btn ghost" disabled={removing !== undefined} onClick={() => remove(i)}
                            aria-label={`${t('remove')} ${date(i.irrigatedOn)}`}>{t('remove')}</button>
                  )}
                </li>
              ))}
            </ul>
          )}
          <ErrorBox error={cropRefusal(removeError, t)} />
          {!readOnly && (
            <form className="stack" onSubmit={add.onSubmit}>
              <Field label={t('addIrrigation')} error={add.fields.irrigatedOn}>
                <input name="irrigatedOn" type="date" required defaultValue={today} min={sowingDate} max={today} />
              </Field>
              <ErrorBox error={addRefused === add.error && add.error instanceof ApiError && add.error.status === 409
                ? new ApiError(t('irrigationTwice'), 409) : addRefused} />
              <button className="btn ghost" disabled={add.busy}>{t('add')}</button>
            </form>
          )}

          <h3 className="eyebrow">{t('rainTitle')}</h3>
          <p className="muted">{t('rainEstimateNote')}</p>
          {water.data.rainDays.length === 0 ? <p className="muted">{t('noRainDays')}</p> : (
            <ul className="water-rain">
              {water.data.rainDays.map((d) => (
                <li key={d.day}>
                  <RainQuestion cycleId={cycleId} rain={d} onChange={water.setData} readOnly={readOnly} />
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </section>
  );
}
