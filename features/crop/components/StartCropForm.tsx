'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { formBody } from '@/common/api/client';
import { ErrorBox, Field, useSubmit } from '@/common/components/ui';
import { useLoad } from '@/common/hooks/useLoad';
import { useI18n } from '@/common/i18n/i18n';
import { todayInPunjab } from '@/common/lib/dates';
import { addPlot } from '@/features/field/api/fieldApi';
import { PUNJAB_DISTRICTS } from '@/features/field/model/districts';
import type { Plot } from '@/features/field/model/types';
import { varietiesPath } from '@/features/knowledge/api/knowledgeApi';
import type { Variety } from '@/features/knowledge/model/types';
import { cropsPath, startCycle } from '../api/cropApi';
import type { Crop } from '../model/types';

const NEW_FIELD = 'new';
// Inputs that describe the field, not the crop: they are taken out before the crop is sent.
const FIELD_INPUTS = ['plotChoice', 'newFieldName', 'newVillage', 'newDistrict'];

/**
 * Starts a crop and opens its calendar. Given plotId, the crop goes on that field. Otherwise the farmer picks one of
 * their fields or names a new one here, so a first crop takes one form instead of two.
 */
export function StartCropForm({ plotId, plots, initialPlotId, heading = true }: {
  plotId?: string; plots?: Plot[]; initialPlotId?: string; /** false when the page title already says "Start a crop" */ heading?: boolean;
}) {
  const { t, pick } = useI18n();
  const router = useRouter();
  const crops = useLoad<Crop[]>(cropsPath);
  const [cropCode, setCropCode] = useState<string>();
  const chosen = cropCode ?? crops.data?.[0]?.code;
  const varieties = useLoad<Variety[]>(chosen ? varietiesPath(chosen) : null);
  const known = plots ?? [];
  const [plotChoice, setPlotChoice] = useState(
    initialPlotId && known.some((p) => p.id === initialPlotId) ? initialPlotId : known[0]?.id ?? NEW_FIELD);
  // A field made here is kept, so trying again after a crop error does not add the same field twice.
  const [madeField, setMadeField] = useState<Plot>();

  const start = useSubmit(async (form) => {
    const body = formBody(form);
    let target = plotId ?? plotChoice;
    if (!plotId && plotChoice === NEW_FIELD) {
      let field = madeField;
      if (!field) {
        field = await addPlot({ name: body.newFieldName, village: body.newVillage, district: body.newDistrict });
        setMadeField(field);
      }
      target = field.id;
    }
    for (const name of FIELD_INPUTS) delete body[name];
    return startCycle({ ...body, plotId: target });
  }, (calendar) => router.push(`/crops/${calendar.cycleId}`));

  const newField = !plotId && plotChoice === NEW_FIELD && !madeField;

  return (
    <form className="card stack" onSubmit={start.onSubmit}>
      {heading && <h2>{t('startCrop')}</h2>}
      {!plotId && (
        <Field label={t('whichField')}>
          <select name="plotChoice" value={madeField ? madeField.id : plotChoice} disabled={!!madeField}
                  onChange={(e) => setPlotChoice(e.target.value)}>
            {known.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
            {madeField && <option value={madeField.id}>{madeField.name}</option>}
            <option value={NEW_FIELD}>{t('newFieldOption')}</option>
          </select>
        </Field>
      )}
      {newField && (
        <div className="grid2">
          <Field label={t('fieldName')} hint={t('fieldNameHint')} error={start.fields.name}>
            <input name="newFieldName" required maxLength={200} />
          </Field>
          <Field label={t('village')} hint={t('optional')}><input name="newVillage" maxLength={100} /></Field>
          <Field label={t('district')} hint={t('optional')}>
            <input name="newDistrict" maxLength={100} list="start-crop-districts" />
          </Field>
          <datalist id="start-crop-districts">{PUNJAB_DISTRICTS.map((d) => <option key={d} value={d} />)}</datalist>
        </div>
      )}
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
  );
}
