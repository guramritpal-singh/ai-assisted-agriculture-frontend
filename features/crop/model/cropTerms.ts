import type { Key } from '@/common/i18n/i18n';
import type { DayZero } from './growingSeason';

/**
 * How the start form and the crop pages word day 0, which each growing season of a crop names (its dayZero). Paddy,
 * for one, counts from transplanting, because PAU times its fertiliser, weedkiller and water in days after
 * transplanting; the nursery comes before day 0.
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

const TERMS: Record<DayZero, Terms> = {
  sowing: SOWN,
  transplanting: {
    dateLabel: 'transplantDate', dateHint: 'transplantDateHint', startedOn: 'transplanted', correctDate: 'changeTransplant',
    methodLabel: 'transplantMethod', guideIntro: 'guideIntroTransplant',
    lateText: 'lateTransplant', earlyText: 'earlyTransplant', checkDate: 'checkTransplantDate', lateAdviceLabel: 'lateCropAdviceTransplanted',
  },
  planting: { ...SOWN, lateText: 'latePlanting', earlyText: 'earlyPlanting', checkDate: 'checkPlantingDate', lateAdviceLabel: 'lateCropAdvicePlanted' },
};

/** Sowing wording where day 0 is not known, as from an older server. */
export function termsFor(dayZero: DayZero | null | undefined): Terms {
  return (dayZero && TERMS[dayZero]) || SOWN;
}
