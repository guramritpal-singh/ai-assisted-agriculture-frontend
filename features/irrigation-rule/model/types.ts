import type { AdviceState } from '@/features/advice-check/model/types';

/** The template codes of wheat's four irrigation tasks: ticking one done asks for the date the field was irrigated. */
export const WHEAT_IRRIGATION_CODES = ['WHEAT_FIRST_IRRIGATION', 'WHEAT_SECOND_IRRIGATION', 'WHEAT_THIRD_IRRIGATION',
  'WHEAT_FOURTH_IRRIGATION'];

export type Irrigation = { id: string; irrigatedOn: string; taskCode: string | null; dateFromFarmer: boolean };

/** estimatedMm is for the district; rained and mm are the farmer's answer, null until given. */
export type RainDay = { day: string; estimatedMm: number; rained: boolean | null; mm: number | null };

/** Why the rule's confidence is lower than it starts. */
export type Deduction = { code: 'DATE_GUESSED' | 'RAIN_UNCONFIRMED' | 'NO_FORECAST' | 'NUMBER_NOT_DECIDED'; points: number };

/**
 * What the rule advises for one crop. A farmer gets the result only when it is "shown": "low" has just the confidence
 * and deductions, "hidden" just the state.
 */
export type WaterAdvice = {
  state: AdviceState; confidence: number | null; result: Result | null; number: number | null;
  windowStart: string | null; windowEnd: string | null; waitDay: string | null; rainMm: number | null;
  rainDaysAdded: number | null; source: string | null; deductions: Deduction[] | null;
};

/** A wheat crop's irrigations and recent rain, both newest first. */
export type Water = { irrigations: Irrigation[]; rainDays: RainDay[]; advice?: WaterAdvice | null };

/** null means the experts have not decided that setting. */
export type RuleSettings = {
  forecastRainMm: number | null; forecastRainChance: number | null; forecastRainDays: number | null;
  lightRainMm: number | null; maxRainMm: number | null; windyKmh: number | null; rainBeforeFirst: boolean | null;
  heavySoils: string[] | null;
};

export type Rule = {
  settings: RuleSettings; changedBy: string | null; changedAt: string | null; undecided: string[];
};

/** In the order the server sorts crops. */
export const RESULTS = ['LATE', 'DUE', 'WAIT_FOR_RAIN', 'WINDY', 'NOT_YET', 'FINISHED', 'NOT_KNOWN'] as const;
export type Result = (typeof RESULTS)[number];

export type Decision = {
  result: Result; notKnown: string | null; number: number | null; baseStart: string | null; baseEnd: string | null;
  windowStart: string | null; windowEnd: string | null; rainMm: number | null; rainDaysAdded: number | null;
  waitDay: string | null; reasons: string[] | null; source: string | null;
};

export type RuleCrop = {
  cycleId: string; farmerId: string | null; farmerName: string | null; plotName: string; district: string | null;
  sowingDate: string; soilType: string | null; previousCrop: string | null; irrigationSource: string | null;
  lastIrrigation: string | null; lastIrrigationFromFarmer: boolean | null;
  taskWindowStart: string | null; taskWindowEnd: string | null; decision: Decision;
  confidence?: number | null; deductions?: Deduction[] | null;
};
