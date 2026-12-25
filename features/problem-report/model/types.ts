export type ProblemReason = 'wrong_dates' | 'wrong_advice' | 'missing_advice' | 'not_applicable' | 'translation' | 'other';
export type ProblemStatus = 'open' | 'fixed' | 'dismissed';

/** A farmer's own report that something in the app is wrong with a task. */
export interface ProblemReport { id: string; taskId: string; reason: ProblemReason; note: string | null; status: ProblemStatus; createdAt: string }

/** One report as experts see it. */
export interface DeskReport { id: string; reason: ProblemReason; note: string | null; noteTranslated: string | null; language: string; confidence: number | null; adviceState: string | null; status: ProblemStatus; createdAt: string; cycleId: string }

/** The reports on one guide task, from every farmer who has it. */
export interface ProblemGroup { templateId: number; cropCode: string; cropEn: string; cropPa: string; titleEn: string; titlePa: string; editionId: number | null; count: number; reasons: Partial<Record<ProblemReason, number>>; latestAt: string; reports: DeskReport[] }
