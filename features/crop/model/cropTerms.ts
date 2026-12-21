import type { Key } from '@/common/i18n/i18n';

/**
 * What day 0 means for each crop, and how the start form words it. (Its dropdown options come from the backend.) Paddy counts from transplanting, because
 * PAU times its fertiliser, weedkiller and water in days after transplanting; the nursery comes before day 0.
 * A crop not listed here is treated like wheat.
 */
type Terms = {
  dateLabel: Key; dateHint?: Key; startedOn: Key; correctDate: Key; methodLabel: Key; guideIntro: Key;
};

const SOWN: Terms = {
  dateLabel: 'sowingDate', startedOn: 'sown', correctDate: 'changeSowing', methodLabel: 'sowingMethod', guideIntro: 'guideIntro',
};

const TERMS: Record<string, Terms> = {
  rice: {
    dateLabel: 'transplantDate', dateHint: 'transplantDateHint', startedOn: 'transplanted', correctDate: 'changeTransplant',
    methodLabel: 'transplantMethod', guideIntro: 'guideIntroTransplant',
  },
};

export function termsFor(cropCode: string | undefined): Terms {
  return (cropCode && TERMS[cropCode]) || SOWN;
}
