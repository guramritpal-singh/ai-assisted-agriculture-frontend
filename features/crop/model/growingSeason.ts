import { fromWindow, inWindow } from './sowingWindow';

/** What day 0 of a crop's timeline is; decides the farmer-facing wording. */
export type DayZero = 'sowing' | 'transplanting' | 'planting';

export type CropCategory = 'field_crop' | 'vegetable';

/** One of the times of year a crop is grown, each with its own timeline. */
export type GrowingSeason = {
  code: string; nameEn: string; namePa: string | null; dayZero: DayZero;
  /** The usual sowing window of its live timeline as "MM-DD", if it has one. */
  sowingFrom: string | null; sowingTo: string | null;
  /** How many days ahead of today its day 0 may be; absent from an older server, which takes 60. */
  maxDaysAhead?: number;
  /**
   * The part of the year in which the season can sensibly be registered, as "MM-DD", both or neither; absent from an
   * older server.
   */
  registerFrom?: string | null; registerTo?: string | null;
  /** Only on the admin's list of crops: whether the season has a live timeline. */
  live?: boolean;
};

/** A crop's growing seasons; none from an older server. */
export function seasonsOf(crop: { growingSeasons?: GrowingSeason[] } | undefined): GrowingSeason[] {
  return crop?.growingSeasons ?? [];
}

/**
 * The growing season for a date, by the same rules as the server: the only one; else the first whose sowing window
 * holds the date; else the one whose window is nearest in days, either way round the year. Seasons without a window
 * rank last, and ties go to the one listed first (the list is in the server's sort order). With no date, the first.
 */
export function pickGrowingSeason(seasons: GrowingSeason[], date: string | undefined): GrowingSeason | undefined {
  if (seasons.length < 2 || !date) return seasons[0];
  const away = (s: GrowingSeason) => {
    if (!s.sowingFrom || !s.sowingTo) return Infinity;
    if (inWindow(date, s.sowingFrom, s.sowingTo)) return 0;
    const { since, until } = fromWindow(date, s.sowingFrom, s.sowingTo);
    return Math.min(since, until);
  };
  return seasons.reduce((best, s) => (away(s) < away(best) ? s : best));
}

/**
 * Whether a growing season can sensibly be registered on a date: it lies in the season's registering span, both ends
 * included, which may run past the new year. A season without a span is always in season.
 */
export function isInSeason(season: { registerFrom?: string | null; registerTo?: string | null }, today: string): boolean {
  return !season.registerFrom || !season.registerTo || inWindow(today, season.registerFrom, season.registerTo);
}

/**
 * The crops with a growing season in season on a date, each with only those seasons. A crop whose seasons are not known,
 * as from an older server, stays.
 */
export function inSeasonCrops<T extends { growingSeasons?: GrowingSeason[] }>(crops: T[], today: string): T[] {
  return crops.flatMap((crop) => {
    const all = seasonsOf(crop);
    const now = all.filter((s) => isInSeason(s, today));
    if (now.length === all.length) return [crop];
    return now.length ? [{ ...crop, growingSeasons: now }] : [];
  });
}

/**
 * What the Crop Guide lists, and whether it offers the link that lifts (or restores) the in-season filter. A farmer sees
 * the crops and growing seasons in season, and always those they are growing now; staff see everything, as does anyone
 * when nothing is in season. `listed` is the crops the page shows when it does not show them all, so that the link is
 * offered only where it would change something there.
 */
export function guideList<T extends { code: string; growingSeasons?: GrowingSeason[] }>(crops: T[], {
  today, staff, showAll, growing, listed,
}: {
  today: string; staff: boolean; showAll: boolean; growing: { cropCode: string; growingSeason?: string }[];
  listed?: string[];
}): { crops: T[]; filtering: boolean } {
  if (staff || inSeasonCrops(crops, today).length === 0) return { crops, filtering: false };
  let filtering = false;
  const shown = crops.flatMap((crop) => {
    const all = seasonsOf(crop);
    const grown = growing.filter((g) => g.cropCode === crop.code);
    // A record that does not say its season (an older server) keeps them all.
    const now = all.filter((s) => isInSeason(s, today) || grown.some((g) => !g.growingSeason || g.growingSeason === s.code));
    const kept = now.length === all.length ? crop : now.length || grown.length ? { ...crop, growingSeasons: now } : undefined;
    if (kept !== crop && (!listed || listed.includes(crop.code))) filtering = true;
    return kept ? [kept] : [];
  });
  return { crops: filtering && !showAll ? shown : crops, filtering };
}

/** A crop's name, followed by the growing season's when the crop has more than one. */
export function withSeason(
  name: string, crop: { growingSeasons?: GrowingSeason[] } | undefined,
  started: { growingSeasonNameEn?: string | null; growingSeasonNamePa?: string | null } | undefined,
  pick: (en: string, pa: string | null | undefined) => string,
): string {
  if (seasonsOf(crop).length < 2 || !started?.growingSeasonNameEn) return name;
  return `${name} · ${pick(started.growingSeasonNameEn, started.growingSeasonNamePa)}`;
}

/** Day 0 of a crop: the started crop's own, else that of its only (or named) growing season. */
export function dayZeroOf(
  crop: { growingSeasons?: GrowingSeason[] } | undefined,
  started?: { dayZero?: DayZero; growingSeason?: string } | null,
): DayZero | undefined {
  if (started?.dayZero) return started.dayZero;
  const seasons = seasonsOf(crop);
  if (started?.growingSeason) return seasons.find((s) => s.code === started.growingSeason)?.dayZero;
  return seasons.length === 1 ? seasons[0].dayZero : undefined;
}

/**
 * Crops under their categories, field crops first, keeping their order within each. A crop with no category (an older
 * server) is a field crop.
 */
export function byCategory<T extends { category?: CropCategory }>(crops: T[]): { category: CropCategory; crops: T[] }[] {
  return (['field_crop', 'vegetable'] as const)
    .map((category) => ({ category, crops: crops.filter((c) => (c.category ?? 'field_crop') === category) }))
    .filter((g) => g.crops.length > 0);
}
