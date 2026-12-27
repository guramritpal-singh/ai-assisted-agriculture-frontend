'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { api, ApiError, formBody } from '@/common/api/client';
import { ChoiceSelect } from '@/common/choices/choices';
import { ErrorBox, Field, useSubmit } from '@/common/components/ui';
import { useLoad } from '@/common/hooks/useLoad';
import { useI18n } from '@/common/i18n/i18n';
import { todayInPunjab } from '@/common/lib/dates';
import { addPlot } from '@/features/field/api/fieldApi';
import type { Plot } from '@/features/field/model/types';
import { editionPath, varietiesPath } from '@/features/crop-guide/api/cropGuideApi';
import type { Edition, Variety } from '@/features/crop-guide/model/types';
import { activeCyclesPath, cropsPath, startCycle } from '../api/cropApi';
import { termsFor } from '../model/cropTerms';
import { inSeasonCrops, pickGrowingSeason, seasonsOf, withSeason } from '../model/growingSeason';
import { sowingDateLimits, sowingError } from '../model/sowingDate';
import { inWindow, isLate } from '../model/sowingWindow';
import type { Calendar, Crop } from '../model/types';
import { CropDetailInputs, VarietyOptions } from './CropDetailInputs';
import { CropOptions } from './CropOptions';

const NEW_FIELD = 'new';
// Stands for "the field already has a growing crop" until it is shown, in the language then chosen.
const FIELD_TAKEN = 'fieldTaken';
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
  // Only what can be registered now is offered, until the farmer asks for all, as for an old or unusual record.
  const [showAll, setShowAll] = useState(false);
  const inSeason = inSeasonCrops(crops.data ?? [], todayInPunjab());
  // Whether there is anything to lift: something is left out, and not everything.
  const filtering = inSeason.length > 0
    && (inSeason.length < (crops.data?.length ?? 0) || inSeason.some((c) => !crops.data?.includes(c)));
  const offered = filtering && !showAll ? inSeason : crops.data;
  const chosenCrop = offered?.find((c) => c.code === cropCode) ?? offered?.[0];
  const chosen = chosenCrop?.code;
  const [sowingDate, setSowingDate] = useState(todayInPunjab);
  // The growing season follows the date until the farmer changes it by hand.
  const [seasonPicked, setSeason] = useState<string>();
  const seasons = seasonsOf(chosenCrop);
  const season = seasons.find((s) => s.code === seasonPicked) ?? pickGrowingSeason(seasons, sowingDate);
  // Asked for only where the crop has more than one, even if only one is in season: the server must not pick another.
  const growingSeason = seasonsOf(crops.data?.find((c) => c.code === chosen)).length > 1 ? season?.code : undefined;
  const varieties = useLoad<Variety[]>(chosen ? varietiesPath(chosen, growingSeason) : null);
  const edition = useLoad<Edition>(chosen ? editionPath(chosen, growingSeason) : null);
  const [varietyId, setVarietyId] = useState('');
  const variety = varieties.data?.find((v) => String(v.id) === varietyId);
  const usual = variety?.sowingFrom && variety.sowingTo ? variety : edition.data;
  const from = usual?.sowingFrom;
  const to = usual?.sowingTo;
  const outside = from && to && sowingDate && !inWindow(sowingDate, from, to) ? { from, to } : null;
  const late = !!outside && isLate(sowingDate, outside.from, outside.to);
  const dayZero = edition.data?.dayZero ?? season?.dayZero;
  const terms = termsFor(dayZero);
  const known = plots ?? [];
  const [picked, setPlotChoice] = useState(
    initialPlotId && known.some((p) => p.id === initialPlotId) ? initialPlotId : known[0]?.id ?? NEW_FIELD);
  // A field takes one growing crop at a time. If this cannot be loaded, the server still refuses a second one.
  const growing = useLoad<Calendar[]>(activeCyclesPath);
  const calendarOn = (id: string) => growing.data?.find((c) => c.plotId === id);
  const cropOn = (id: string) => calendarOn(id)?.cropCode;
  const plotChoice = picked !== NEW_FIELD && cropOn(picked) ? known.find((p) => !cropOn(p.id))?.id ?? NEW_FIELD : picked;
  const fieldName = (id: string, name: string) => {
    const code = cropOn(id);
    if (!code) return name;
    const crop = crops.data?.find((c) => c.code === code);
    return t('fieldGrowing', {
      field: name, crop: crop ? withSeason(pick(crop.nameEn, crop.namePa), crop, calendarOn(id), pick) : code,
    });
  };
  // Stays true once the crop is started, while its page is still opening.
  const [started, setStarted] = useState(false);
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
    try {
      return await startCycle({ ...body, plotId: target });
    } catch (e) {
      // A 409 has other causes too, so the field is looked up again before saying it is taken.
      if (e instanceof ApiError && e.status === 409) {
        const now = await api<Calendar[]>(activeCyclesPath).catch(() => []);
        if (now.some((c) => c.plotId === target)) {
          growing.reload();
          throw new ApiError(FIELD_TAKEN, 409);
        }
      }
      throw e;
    }
  }, (calendar) => {
    setStarted(true);
    router.push(`/crops/${calendar.cycleId}`);
  });
  const error = start.error instanceof ApiError && start.error.message === FIELD_TAKEN
    ? new ApiError(t('fieldTaken'), 409) : sowingError(start.error, t);
  // Until the farmer chooses the season it follows the date, so the date input must take what any of them takes; a date
  // too far ahead for the season then picked is pointed out here, as the input itself lets it through.
  const limits = sowingDateLimits(seasons.some((s) => s.code === seasonPicked) || !seasons.length
    ? season?.maxDaysAhead : Math.max(...seasons.map((s) => s.maxDaysAhead ?? 60)));
  const tooFar = sowingDate <= limits.max && sowingDate > sowingDateLimits(season?.maxDaysAhead).max;
  const saving = start.busy || started;
  // The one field this form is for already has a crop.
  const full = !!plotId && !!cropOn(plotId);

  const newField = !plotId && plotChoice === NEW_FIELD && !madeField;

  return (
    <form className="card stack" onSubmit={start.onSubmit}>
      {heading && <h2>{t('startCrop')}</h2>}
      {!plotId && (
        <Field label={t('whichField')}>
          <select name="plotChoice" value={madeField ? madeField.id : plotChoice} disabled={!!madeField}
                  onChange={(e) => setPlotChoice(e.target.value)}>
            {known.map((p) => <option key={p.id} value={p.id} disabled={!!cropOn(p.id)}>{fieldName(p.id, p.name)}</option>)}
            {madeField && <option value={madeField.id}>{madeField.name}</option>}
            <option value={NEW_FIELD}>{t('newFieldOption')}</option>
          </select>
        </Field>
      )}
      {(full || (!plotId && known.some((p) => cropOn(p.id)))) && <p className="muted">{t('fieldHasCrop')}</p>}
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
        <div>
          <Field help="crop-name" label={t('crop')} error={start.fields.cropCode}>
            <select name="cropCode" value={chosen ?? ''}
                    onChange={(e) => { setCropCode(e.target.value); setSeason(undefined); setVarietyId(''); }} required>
              <CropOptions crops={offered} />
            </select>
          </Field>
          {filtering && (
            <button type="button" className="link" onClick={() => {
              // A crop or season chosen from the full list may not be on the shorter one.
              if (showAll && !inSeason.some((c) => c.code === chosen)) { setCropCode(undefined); setVarietyId(''); }
              if (showAll) setSeason(undefined);
              setShowAll(!showAll);
            }}>
              {t(showAll ? 'showCropsInSeason' : 'showAllCrops')}
            </button>
          )}
        </div>
        {growingSeason && (
          <Field label={t('growingSeason')} hint={t('growingSeasonHint')} error={start.fields.growingSeason}>
            <select name="growingSeason" value={growingSeason}
                    onChange={(e) => { setSeason(e.target.value); setVarietyId(''); }}>
              {seasons.map((s) => <option key={s.code} value={s.code}>{pick(s.nameEn, s.namePa)}</option>)}
            </select>
          </Field>
        )}
        <Field help="variety" label={t('variety')} hint={t('optional')}>
          <select name="varietyId" value={variety ? varietyId : ''} onChange={(e) => setVarietyId(e.target.value)}>
            <VarietyOptions varieties={varieties.data} sowingDate={sowingDate} />
          </select>
        </Field>
        <Field help="sowing-date" label={t(terms.dateLabel)} hint={terms.dateHint && t(terms.dateHint)}
               error={tooFar ? t('sowingDateRefused') : error === start.error ? start.fields.sowingDate : undefined}>
          <input name="sowingDate" type="date" required min={limits.min} max={limits.max} value={sowingDate}
                 onChange={(e) => setSowingDate(e.target.value)} />
        </Field>
        <CropDetailInputs cropCode={chosen} dayZero={dayZero} errors={start.fields} />
      </div>
      {outside && (
        <div className="notice" role="status">
          <p>{t(late ? terms.lateText : terms.earlyText, { from: date(`2000-${outside.from}`), to: date(`2000-${outside.to}`) })}</p>
          {late && <p>{t('lateAskLater')}</p>}
        </div>
      )}
      <ErrorBox error={error} />
      <button className="btn" disabled={saving || full || tooFar || !chosen || (!growing.data && !growing.error)}>
        {saving ? t('saving') : t('startCrop')}
      </button>
    </form>
  );
}
