import type { AdviceState } from '@/features/advice-check/model/types';
import type { CropCategory, DayZero, GrowingSeason } from './growingSeason';

export type Stage = {
  code: string; nameEn: string; namePa: string | null; startDay: number; endDay: number;
  /** Set on the crop's own stages (Calendar.stages). */
  startDate?: string; endDate?: string;
};

export type TaskStatus = 'pending' | 'done' | 'skipped' | 'overdue';

export type Task = {
  id: string; code: string; stage: string | null; kind: string; titleEn: string; titlePa: string | null;
  windowStart: string; dueDate: string; windowEnd: string; status: TaskStatus; completedAt: string | null;
  notes: string | null; instructionsMd: string | null; instructionsPa: string | null; sourceRef: string | null;
  sourceRefPa: string | null; requiresPhoto: boolean; photoGuide: string | null; photoGuidePa: string | null;
  /** When the field was irrigated, on a done wheat irrigation task; null or absent on others. */
  irrigatedOn?: string | null;
  /** True for an overdue wheat irrigation the farmer is asked about; absent from an older server, like the two below. */
  askIfIrrigated?: boolean;
  /** Why it was not irrigated, on a task skipped by that answer; the note is for 'other'. */
  missedReason?: 'rained' | 'no_water' | 'other' | null; missedNote?: string | null;
  /** The advice's confidence out of 10, and whether farmers see it; its text is null for a farmer unless shown. */
  confidence?: number | null; adviceState?: AdviceState | null;
  /** True when the instructions are the ones written for a late-sown crop; absent from an older server. */
  lateAdvice?: boolean;
  /** Set while the district's forecast meets the task's weather rule; absent from an older server. */
  weather?: TaskWeather | null;
  /** On a follow-up task (kind "follow_up"), the question whose answer made it; absent from an older server. */
  answerId?: string | null;
  /** On a task made from a point of PAU's weekly bulletin (kind "bulletin"), that point; null or absent on others. */
  bulletinItemId?: string | null;
  /**
   * The last day the farmer is holding the task because PAU's bulletin said to wait; until then it is not overdue or
   * due. Null when not held; absent from an older server.
   */
  heldUntil?: string | null;
};

/** The farmer's answer to "Did you irrigate?". */
export type MissedAnswer = 'irrigated' | NonNullable<Task['missedReason']>;

/** A task's weather notice: the rule's effect and message, the forecast days that met it, and where. */
export type TaskWeather = {
  effect: 'do_now' | 'wait'; messageEn: string; messagePa: string | null; days: string[]; district: string;
  /** True for a notice from the AI Expert, not an expert's rule; absent from an older server. */
  byAi?: boolean;
  /** 'bulletin' for a notice from PAU's weekly bulletin, with the day it was issued; absent from an older server. */
  source?: 'bulletin' | null; issued?: string | null;
  /** The last day a bulletin's "wait" holds; bulletin notices only, absent from an older server. */
  until?: string | null;
};

/** What the farmer entered about a crop besides its sowing date; null where left out. */
export type CropDetails = {
  varietyId: number | null; sowingMethod: string | null; seedRateKgAcre: number | null;
  previousCrop: string | null; residueHandling: string | null;
};

/** Heavy rain forecast for the field's district, today and/or tomorrow. */
export type HeavyRain = {
  district: string; days: { date: string; rainMm: number; severity: 'warning' | 'danger' }[];
};

export type Calendar = {
  cycleId: string; plotId: string; cropCode: string; sowingDate: string; expectedHarvest: string | null;
  status: string; daysAfterSowing: number; currentStage: Stage | null; tasks: Task[];
  /** The stage the farmer last reported, which can differ from the one the sowing date suggests. */
  reportedStage: Stage | null; reportedStageSince: string | null;
  editionSeason: string | null;
  // The rest are absent from an older server.
  /** The crop's own stages in order, with their dates: its edition's and variety's, not the live guide's. */
  stages?: Stage[];
  /** The variety's usual sowing window, else the crop's, as "MM-DD". */
  sowingWindowFrom?: string | null; sowingWindowTo?: string | null; sownLate?: boolean;
  /** Days the tasks still to do were moved; 0 means PAU's days. */
  shiftDays?: number;
  /** Days the reported stage is behind (+) or ahead (-) of the dates, and whether the tasks can be moved by that. */
  stageGap?: number | null; canShift?: boolean;
  heavyRain?: HeavyRain | null;
} & StartedSeason & Partial<CropDetails>;

export type CropCycle = {
  id: string; plotId: string; cropId: number; varietyId: number | null; sowingDate: string; status: string;
  expectedHarvest: string | null; sowingMethod: string | null;
} & StartedSeason;

/** The growing season a crop was started in, and what its day 0 is; absent from an older server. */
export type StartedSeason = {
  growingSeason?: string; growingSeasonNameEn?: string; growingSeasonNamePa?: string | null; dayZero?: DayZero;
};

export type Crop = {
  id: number; code: string; nameEn: string; namePa: string | null;
  /** Both absent from an older server. growingSeasons are those with a live timeline, in order. */
  category?: CropCategory; growingSeasons?: GrowingSeason[];
};
