'use client';

import { ChoiceSelect, useChoices } from '@/common/choices/choices';
import { Field } from '@/common/components/ui';
import { useI18n } from '@/common/i18n/i18n';
import type { Variety } from '@/features/crop-guide/model/types';
import { termsFor } from '../model/cropTerms';
import type { DayZero } from '../model/growingSeason';
import { inWindow } from '../model/sowingWindow';
import type { CropDetails } from '../model/types';

const option = (v: Variety) => (
  <option key={v.id} value={v.id}>{v.name}{v.durationDays ? ` (${v.durationDays} d)` : ''}</option>
);

/**
 * The options of a variety dropdown, "not sure" first. Given a sowing date that some varieties' windows cover and
 * others' do not, those that cover it are listed first, in their own group.
 */
export function VarietyOptions({ varieties, sowingDate }: { varieties: Variety[] | undefined; sowingDate?: string }) {
  const { t } = useI18n();
  const suits: Variety[] = [];
  const rest: Variety[] = [];
  let outside = false;
  for (const v of varieties ?? []) {
    const window = sowingDate && v.sowingFrom && v.sowingTo ? { from: v.sowingFrom, to: v.sowingTo } : null;
    const covers = !!window && inWindow(sowingDate!, window.from, window.to);
    if (window && !covers) outside = true;
    (covers ? suits : rest).push(v);
  }
  return (
    <>
      <option value="">{t('chooseVariety')}</option>
      {suits.length && outside ? (
        <>
          <optgroup label={t('varietiesForDate')}>{suits.map(option)}</optgroup>
          <optgroup label={t('otherVarieties')}>{rest.map(option)}</optgroup>
        </>
      ) : varieties?.map(option)}
    </>
  );
}

/** The optional inputs about how a crop was sown: the same when it is started and when it is edited. */
export function CropDetailInputs({ cropCode, dayZero, errors, defaults }: {
  cropCode: string | undefined; dayZero: DayZero | undefined; errors: Record<string, string>; defaults?: Partial<CropDetails>;
}) {
  const { t } = useI18n();
  const { none } = useChoices();
  return (
    <>
      {!none('sowing_method', cropCode) && (
        <Field help="sowing-method" label={t(termsFor(dayZero).methodLabel)} hint={t('optional')} error={errors.sowingMethod}>
          <ChoiceSelect list="sowing_method" name="sowingMethod" cropCode={cropCode} defaultValue={defaults?.sowingMethod} />
        </Field>
      )}
      <Field help="seed-rate" label={t('seedRate')} hint={t('optional')} error={errors.seedRateKgAcre}>
        <input name="seedRateKgAcre" type="number" min="0.1" step="0.1" inputMode="decimal"
               defaultValue={defaults?.seedRateKgAcre ?? ''} />
      </Field>
      {!none('previous_crop', cropCode) && (
        <Field help="previous-crop" label={t('previousCrop')} hint={t('optional')} error={errors.previousCrop}>
          <ChoiceSelect list="previous_crop" name="previousCrop" cropCode={cropCode} defaultValue={defaults?.previousCrop} />
        </Field>
      )}
      {!none('residue_handling', cropCode) && (
        <Field help="residue" label={t('residueHandling')} hint={t('optional')} error={errors.residueHandling}>
          <ChoiceSelect list="residue_handling" name="residueHandling" cropCode={cropCode} defaultValue={defaults?.residueHandling} />
        </Field>
      )}
    </>
  );
}
