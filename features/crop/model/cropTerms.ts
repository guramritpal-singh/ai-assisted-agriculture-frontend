import type { Key } from '@/common/i18n/i18n';

/**
 * What day 0 means for each crop, and how the start form words it. (Its dropdown options come from the backend.) Paddy counts from transplanting, because
 * PAU times its fertiliser, weedkiller and water in days after transplanting; the nursery comes before day 0.
 * A crop not listed here is treated like wheat.
 */
type Terms = {
  dateLabel: Key; dateHint?: Key; startedOn: Key; correctDate: Key; methodLabel: Key; guideIntro: Key;
  /** Said when the crop went in after its usual window, and when the reported stage is far from the dates. */
  lateText: Key; checkDate: Key;
  /** Said on the start form when the date is before the usual window. */
  earlyText: Key;
  /** Marks a task's advice that was written for a late crop. */
  lateAdviceLabel: Key;
};

const SOWN: Terms = {
  dateLabel: 'sowingDate', startedOn: 'sown', correctDate: 'changeSowing', methodLabel: 'sowingMethod', guideIntro: 'guideIntro',
  lateText: 'lateSowing', earlyText: 'earlySowing', checkDate: 'checkSowingDate', lateAdviceLabel: 'lateCropAdvice',
};

const TERMS: Record<string, Terms> = {
  rice: {
    dateLabel: 'transplantDate', dateHint: 'transplantDateHint', startedOn: 'transplanted', correctDate: 'changeTransplant',
    methodLabel: 'transplantMethod', guideIntro: 'guideIntroTransplant',
    lateText: 'lateTransplant', earlyText: 'earlyTransplant', checkDate: 'checkTransplantDate', lateAdviceLabel: 'lateCropAdviceTransplanted',
  },
  potato: { ...SOWN, lateText: 'latePlanting', earlyText: 'earlyPlanting', checkDate: 'checkPlantingDate', lateAdviceLabel: 'lateCropAdvicePlanted' },
};

export function termsFor(cropCode: string | undefined): Terms {
  return (cropCode && TERMS[cropCode]) || SOWN;
}
