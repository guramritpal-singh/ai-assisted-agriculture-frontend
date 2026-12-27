'use client';

import { useI18n } from '@/common/i18n/i18n';
import { byCategory, type CropCategory } from '../model/growingSeason';

export const CATEGORY_KEYS = { field_crop: 'categoryFieldCrop', vegetable: 'categoryVegetable' } as const;

const ENGLISH = { field_crop: 'Field crops', vegetable: 'Vegetables' } as const;

/** The options of a crop dropdown, under category headings when the list holds more than one category. */
export function CropOptions({ crops, english }: {
  /** For the admin's English-only forms. */
  english?: boolean;
  crops: { code: string; nameEn: string; namePa: string | null; category?: CropCategory }[] | undefined;
}) {
  const { t, pick } = useI18n();
  const groups = byCategory(crops ?? []);
  const option = (c: { code: string; nameEn: string; namePa: string | null }) => (
    <option key={c.code} value={c.code}>{english ? c.nameEn : pick(c.nameEn, c.namePa)}</option>
  );
  if (groups.length < 2) return <>{crops?.map(option)}</>;
  return <>{groups.map((g) => <optgroup key={g.category} label={english ? ENGLISH[g.category] : t(CATEGORY_KEYS[g.category])}>{g.crops.map(option)}</optgroup>)}</>;
}
