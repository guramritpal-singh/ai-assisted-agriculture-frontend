'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { formBody } from '@/common/api/client';
import { ChoiceSelect } from '@/common/choices/choices';
import { ErrorBox, Field, useSubmit } from '@/common/components/ui';
import { useLoad } from '@/common/hooks/useLoad';
import { useI18n } from '@/common/i18n/i18n';
import { todayInPunjab } from '@/common/lib/dates';
import { addPlot } from '@/features/field/api/fieldApi';
import type { Plot } from '@/features/field/model/types';
import { editionPath, varietiesPath } from '@/features/knowledge/api/knowledgeApi';
import type { Edition, Variety } from '@/features/knowledge/model/types';
import { cropsPath, startCycle } from '../api/cropApi';
import { termsFor } from '../model/cropTerms';
import { isLate } from '../model/sowingWindow';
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
  const { t, pick, date } = useI18n();
  const router = useRouter();
  const crops = useLoad<Crop[]>(cropsPath);
  const [cropCode, setCropCode] = useState<string>();
  const chosen = cropCode ?? crops.data?.[0]?.code;
  const varieties = useLoad<Variety[]>(chosen ? varietiesPath(chosen) : null);
  const edition = useLoad<Edition>(chosen ? editionPath(chosen) : null);
  const [varietyId, setVarietyId] = useState('');
  const [sowingDate, setSowingDate] = useState(todayInPunjab);
  const variety = varieties.data?.find((v) => String(v.id) === varietyId);
  const usual = variety?.sowingFrom && variety.sowingTo ? variety : edition.data;
  const from = usual?.sowingFrom;
  const to = usual?.sowingTo;
  const late = from && to && sowingDate && isLate(sowingDate, from, to) ? { from, to } : null;
  const terms = termsFor(chosen);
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
          <Field help="field-name" label={t('fieldName')} hint={t('fieldNameHint')} error={start.fields.name}>
            <input name="newFieldName" required maxLength={200} />
          </Field>
          <Field help="village" label={t('village')} hint={t('optional')}><input name="newVillage" maxLength={100} /></Field>
          <Field help="district" label={t('district')} hint={t('optional')} error={start.fields.district}>
            <ChoiceSelect list="district" name="newDistrict" />
          </Field>
        </div>
      )}
      <div className="grid2">
        <Field help="crop-name" label={t('crop')} error={start.fields.cropCode}>
          <select name="cropCode" value={chosen ?? ''} onChange={(e) => { setCropCode(e.target.value); setVarietyId(''); }} required>
            {crops.data?.map((c) => <option key={c.code} value={c.code}>{pick(c.nameEn, c.namePa)}</option>)}
          </select>
        </Field>
        <Field help="variety" label={t('variety')} hint={t('optional')}>
          <select name="varietyId" value={varietyId} onChange={(e) => setVarietyId(e.target.value)}>
            <option value="">{t('chooseVariety')}</option>
            {varieties.data?.map((v) => (
              <option key={v.id} value={v.id}>{v.name}{v.durationDays ? ` (${v.durationDays} d)` : ''}</option>
            ))}
          </select>
        </Field>
        <Field help="sowing-date" label={t(terms.dateLabel)} hint={terms.dateHint && t(terms.dateHint)} error={start.fields.sowingDate}>
          <input name="sowingDate" type="date" required value={sowingDate} onChange={(e) => setSowingDate(e.target.value)} />
        </Field>
        <Field help="sowing-method" label={t(terms.methodLabel)} hint={t('optional')} error={start.fields.sowingMethod}>
          <ChoiceSelect list="sowing_method" name="sowingMethod" cropCode={chosen} />
        </Field>
        <Field help="seed-rate" label={t('seedRate')} hint={t('optional')} error={start.fields.seedRateKgAcre}>
          <input name="seedRateKgAcre" type="number" min="0.1" step="0.1" inputMode="decimal" />
        </Field>
        <Field help="previous-crop" label={t('previousCrop')} hint={t('optional')} error={start.fields.previousCrop}>
          <ChoiceSelect list="previous_crop" name="previousCrop" cropCode={chosen} />
        </Field>
        <Field help="residue" label={t('residueHandling')} hint={t('optional')} error={start.fields.residueHandling}>
          <ChoiceSelect list="residue_handling" name="residueHandling" cropCode={chosen} />
        </Field>
      </div>
      {late && (
        <div className="notice" role="status">
          <p>{t(terms.lateText, { from: date(`2000-${late.from}`), to: date(`2000-${late.to}`) })}</p>
          <p>{t('lateAskLater')}</p>
        </div>
      )}
      <ErrorBox error={start.error} />
      <button className="btn" disabled={start.busy || !chosen}>{start.busy ? t('saving') : t('startCrop')}</button>
    </form>
  );
}
