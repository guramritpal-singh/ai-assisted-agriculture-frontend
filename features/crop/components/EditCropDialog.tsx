'use client';

import { formBody } from '@/common/api/client';
import { type ChoiceList, useChoices } from '@/common/choices/choices';
import { ErrorBox, Field, Loading, useSubmit } from '@/common/components/ui';
import { useLoad } from '@/common/hooks/useLoad';
import { useI18n } from '@/common/i18n/i18n';
import { HelpTip } from '@/features/help/components/HelpTip';
import type { Variety } from '@/features/crop-guide/model/types';
import { changeCropDetails, changeSowingDate, cropsPath, cyclePath, cycleVarietiesPath } from '../api/cropApi';
import { termsFor } from '../model/cropTerms';
import { seasonsOf } from '../model/growingSeason';
import { cropRefusal } from '../model/refusal';
import { sowingDateLimits, sowingError } from '../model/sowingDate';
import type { Calendar, Crop, CropDetails } from '../model/types';
import { CropDetailInputs, VarietyOptions } from './CropDetailInputs';
import { PageDialog } from './PageDialog';

/**
 * Corrects a growing crop: the day it was sown, and what else was entered when it was started. Only what was changed is
 * sent. onSaved gets each calendar the server answers with, so the page behind is right even if the second save fails.
 */
export function EditCropDialog({ cycleId, onClose, onSaved }: {
  cycleId: string; onClose: () => void; onSaved: (next: Calendar) => void;
}) {
  const { t } = useI18n();
  const calendar = useLoad<Calendar>(cyclePath(cycleId));
  // The varieties of the edition this crop follows, which may be older than the one a new crop would get.
  const varieties = useLoad<Variety[]>(cycleVarietiesPath(cycleId));
  const { options } = useChoices();
  const c = calendar.data;
  const terms = termsFor(c?.dayZero);
  // How far ahead the date may be is that of the growing season the crop was started in.
  const crops = useLoad<Crop[]>(cropsPath);
  const season = seasonsOf(crops.data?.find((x) => x.code === c?.cropCode)).find((s) => s.code === c?.growingSeason);
  // Until its dropdowns have their options a detail would read as cleared, so none is shown as editable or sent.
  const ready = !!varieties.data && options('sowing_method').length > 0;

  const edit = useSubmit(async (form) => {
    const { sowingDate, ...entered } = formBody(form);
    let current = c!;
    const keep = (next: Calendar) => {
      current = next;
      calendar.setData(next);
      onSaved(next);
    };
    if (sowingDate !== current.sowingDate) keep(await changeSowingDate(cycleId, { sowingDate }));
    if (ready) {
      // A field the crop has no options for is not on the form: what the record has is kept.
      const chosen = (name: 'sowingMethod' | 'previousCrop' | 'residueHandling', list: ChoiceList) =>
        options(list, current.cropCode).length ? (entered[name] as string) ?? null : current[name] ?? null;
      const details: CropDetails = {
        varietyId: entered.varietyId ? Number(entered.varietyId) : null,
        sowingMethod: chosen('sowingMethod', 'sowing_method'),
        seedRateKgAcre: (entered.seedRateKgAcre as number) ?? null,
        previousCrop: chosen('previousCrop', 'previous_crop'),
        residueHandling: chosen('residueHandling', 'residue_handling'),
      };
      const changed = (Object.keys(details) as (keyof CropDetails)[]).some((k) => details[k] !== (current[k] ?? null));
      if (changed) keep(await changeCropDetails(cycleId, details));
    }
  }, onClose);
  const error = cropRefusal(sowingError(edit.error, t), t);
  const limits = sowingDateLimits(season?.maxDaysAhead);

  return (
    <PageDialog title={t('editCrop')} onClose={onClose}>
      <h2>{t('editCrop')}<HelpTip id="correct-sowing" /></h2>
      {!c ? (calendar.error ? <ErrorBox error={calendar.error} retry={calendar.reload} /> : <Loading />) : (
        <form className="stack" onSubmit={edit.onSubmit}>
          <h3>{t(terms.correctDate)}</h3>
          <p className="muted">{t('changeSowingHelp')}</p>
          <Field help="sowing-date" label={t(terms.dateLabel)} error={error === edit.error ? edit.fields.sowingDate : undefined}>
            {/* A saved date outside the limits must not stop the details below from being saved. */}
            <input name="sowingDate" type="date" required defaultValue={c.sowingDate}
                   min={c.sowingDate < limits.min ? c.sowingDate : limits.min}
                   max={c.sowingDate > limits.max ? c.sowingDate : limits.max} />
          </Field>
          <h3>{t('cropDetails')}</h3>
          {varieties.error ? <ErrorBox error={varieties.error} retry={varieties.reload} /> : !ready && <Loading />}
          <fieldset className="grid2 edit-crop-details" disabled={!ready}>
            <Field help="variety" label={t('variety')} hint={t('optional')} error={edit.fields.varietyId}>
              <select name="varietyId" defaultValue={c.varietyId ?? ''} key={varieties.data ? 'ready' : 'loading'}>
                <VarietyOptions varieties={varieties.data} sowingDate={c.sowingDate} />
              </select>
            </Field>
            <CropDetailInputs cropCode={c.cropCode} dayZero={c.dayZero} errors={edit.fields} defaults={c} />
          </fieldset>
          <ErrorBox error={error} />
          <button className="btn" disabled={edit.busy}>{edit.busy ? t('saving') : t('save')}</button>
        </form>
      )}
    </PageDialog>
  );
}
