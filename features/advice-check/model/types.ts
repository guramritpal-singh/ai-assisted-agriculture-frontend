import type { WeatherRule } from '@/features/expert-desk/model/types';

/** Whether farmers see a piece of advice; only "shown" reaches them. Absent from a server without confidence scores. */
export type AdviceState = 'shown' | 'low' | 'checking' | 'hidden';

/** Farmers see advice with this confidence or more, unless the server says otherwise. */
export const MIN_CONFIDENCE = 6;

export type Verdict = 'supported' | 'partly' | 'not_supported' | 'contradicted' | 'no_advice';

/** One farming claim found in the advice, and what PAU's text says about it. */
export type Claim = {
  text: string; type: 'dose' | 'chemical' | 'timing' | 'schedule' | 'other'; support: 'supported' | 'contradicted' | 'not_found';
  quote: string | null; document: string | null; page: string | null;
};

/** A scored piece of advice as experts see it: a crop task, or the wheat irrigation rule (which has no one number). */
export type AdviceItem = {
  kind: 'task' | 'rule'; subjectId: string; cropCode: string | null; season: string | null; code: string | null;
  titleEn: string | null; titlePa: string | null; instructionsMd: string | null; instructionsPa: string | null;
  lateInstructionsMd?: string | null; lateInstructionsPa?: string | null;
  weatherRule?: WeatherRule | null;
  sourceRef: string | null; confidence: number | null; state: AdviceState; verdict: Verdict | null;
  punjabiSame: boolean | null; error: string | null; checkedAt: string | null; claims: Claim[] | null;
  hidden: { by: string | null; at: string; reason: string | null } | null;
};

export type AdviceList = { active: boolean; minScore: number; waiting: number; items: AdviceItem[] };
