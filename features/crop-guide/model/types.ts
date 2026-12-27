import type { AdviceState } from '@/features/advice-check/model/types';
import type { DayZero } from '@/features/crop/model/growingSeason';
import type { Stage } from '@/features/crop/model/types';

export type Variety = {
  id: number; cropId: number; name: string; durationDays: number | null;
  /** Sowing window as month-day, "10-25"; the variety's PAU edition says which season. */
  sowingFrom: string | null; sowingTo: string | null;
};

export type Product = {
  id: number; name: string; activeIngredient: string | null; category: string | null; labelDose: string | null;
  pauApproved: boolean; restrictions: string | null;
};

/** A task's days for crops sown between two month-days ("11-01"; the range may run past the new year). */
export type SowingDay = { sownFrom: string; sownTo: string; offsetDay: number; windowDays: number };

/**
 * A task's weather rule, entered by an expert: when the district's forecast meets every bound set, on `daysInRow` days
 * running within `withinDays` days from today, the farmer is told to do the task now or to wait.
 */
export type WeatherRule = {
  effect: 'do_now' | 'wait'; daysInRow: number; withinDays: number;
  maxTempAtLeast: number | null; maxTempAtMost: number | null; minTempAtLeast: number | null; minTempAtMost: number | null;
  humidityAtLeast: number | null; rainMmAtLeast: number | null; rainChanceAtLeast: number | null;
  /** Days after sowing between which the rule watches; both null to watch around the task's own window. */
  fromDay: number | null; toDay: number | null;
  messageEn: string; messagePa: string | null;
};

export type GuideTask = {
  code: string; kind: string; titleEn: string; titlePa: string | null; offsetDay: number; windowDays: number;
  instructionsMd: string | null; instructionsPa: string | null; sourceRef: string | null; sourceRefPa: string | null;
  sourcePage: string | null;
  /** Empty when the days do not depend on the sowing date; offsetDay and windowDays are then the whole answer. */
  bySowing?: SowingDay[];
  confidence?: number | null; adviceState?: AdviceState | null;
  /** Advice for a late-sown crop; absent from an older server. */
  lateInstructionsMd?: string | null; lateInstructionsPa?: string | null;
  /** Null when the task has none or the reader may not see its advice; absent from an older server. */
  weatherRule?: WeatherRule | null;
};

export type GuideStage = Stage & { tasks: GuideTask[] };

/** One season's PAU Package of Practices for a crop; the guide and new crop records follow the live one. */
export type Edition = {
  id: number; cropCode: string; season: string; title: string | null; sourceDocId: string | null;
  status: 'draft' | 'live' | 'retired'; notes: string | null; liveSince: string | null;
  /** The crop's usual sowing window as "MM-DD"; absent from an older server. */
  sowingFrom?: string | null; sowingTo?: string | null;
  growingSeason?: string; growingSeasonNameEn?: string; growingSeasonNamePa?: string | null; dayZero?: DayZero;
};

export type Rule = {
  id: number; cropCode: string | null; stageCode: string | null; condition: Record<string, unknown>;
  action: Record<string, unknown>; origin: string; status: 'draft' | 'review' | 'live' | 'retired';
};

/** An alert's text in the other language, made when it was published. */
export type AlertTranslation = { lang: 'en' | 'pa'; title: string; body: string | null };

export type Alert = {
  id: string; district: string | null; cropCode: string | null; title: string; body: string | null;
  severity: 'info' | 'warning' | 'urgent'; validFrom: string; validTo: string | null;
  /** The language the expert wrote in; this and translation are missing on older alerts and older servers. */
  sourceLang?: 'en' | 'pa';
  translation?: AlertTranslation | null;
};
