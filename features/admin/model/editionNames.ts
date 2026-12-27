import type { DayZero } from '@/features/crop/model/growingSeason';
import type { EditionSummary } from './types';

/**
 * " · Kharif" after an edition's crop, or nothing for a crop's only, main season: cauliflower's "main" among early and
 * late ones is named too.
 */
export function seasonSuffix(e: EditionSummary, editions: EditionSummary[] = []): string {
  if (!e.growingSeason) return '';
  const only = e.growingSeason === 'main'
    && !editions.some((x) => x.cropCode === e.cropCode && x.growingSeason !== e.growingSeason);
  return only ? '' : ` · ${e.growingSeasonNameEn ?? e.growingSeason}`;
}

/** Whether two editions are of the same crop and growing season: the ones that share a live edition. */
export const sameTimeline = (a: EditionSummary, b: EditionSummary) =>
  a.cropCode === b.cropCode && a.growingSeason === b.growingSeason;

/** By crop, then growing season; editions of one timeline keep the server's order. */
export const byCropAndSeason = (a: EditionSummary, b: EditionSummary) =>
  a.cropCode.localeCompare(b.cropCode) || (a.growingSeason ?? '').localeCompare(b.growingSeason ?? '');

/** The words for day 0 in the edition pages. */
export const DAY_ZERO_WORDS: Record<DayZero, { noun: string; done: string; Done: string }> = {
  sowing: { noun: 'sowing', done: 'sown', Done: 'Sown' },
  transplanting: { noun: 'transplanting', done: 'transplanted', Done: 'Transplanted' },
  planting: { noun: 'planting', done: 'planted', Done: 'Planted' },
};
