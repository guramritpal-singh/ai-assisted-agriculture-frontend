'use client';

import { ChoiceSelect } from '@/common/choices/choices';
import { Field } from '@/common/components/ui';
import { useI18n } from '@/common/i18n/i18n';
import type { Variety } from '@/features/knowledge/model/types';
import { termsFor } from '../model/cropTerms';
import type { CropDetails } from '../model/types';

/** The options of a variety dropdown, "not sure" first. */
export function VarietyOptions({ varieties }: { varieties: Variety[] | undefined }) {
  const { t } = useI18n();
  return (
    <>
      <option value="">{t('chooseVariety')}</option>
      {varieties?.map((v) => (
        <option key={v.id} value={v.id}>{v.name}{v.durationDays ? ` (${v.durationDays} d)` : ''}</option>
      ))}
    </>
  );
}

/** The optional inputs about how a crop was sown: the same when it is started and when it is edited. */
export function CropDetailInputs({ cropCode, errors, defaults }: {
  cropCode: string | undefined; errors: Record<string, string>; defaults?: Partial<CropDetails>;
}) {
  const { t } = useI18n();
  return (
    <>
      <Field help="sowing-method" label={t(termsFor(cropCode).methodLabel)} hint={t('optional')} error={errors.sowingMethod}>
        <ChoiceSelect list="sowing_method" name="sowingMethod" cropCode={cropCode} defaultValue={defaults?.sowingMethod} />
      </Field>
      <Field help="seed-rate" label={t('seedRate')} hint={t('optional')} error={errors.seedRateKgAcre}>
        <input name="seedRateKgAcre" type="number" min="0.1" step="0.1" inputMode="decimal"
               defaultValue={defaults?.seedRateKgAcre ?? ''} />
      </Field>
      <Field help="previous-crop" label={t('previousCrop')} hint={t('optional')} error={errors.previousCrop}>
        <ChoiceSelect list="previous_crop" name="previousCrop" cropCode={cropCode} defaultValue={defaults?.previousCrop} />
      </Field>
      <Field help="residue" label={t('residueHandling')} hint={t('optional')} error={errors.residueHandling}>
        <ChoiceSelect list="residue_handling" name="residueHandling" cropCode={cropCode} defaultValue={defaults?.residueHandling} />
      </Field>
    </>
  );
}
