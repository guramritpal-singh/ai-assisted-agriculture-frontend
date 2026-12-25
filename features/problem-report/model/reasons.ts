import type { ProblemReason } from './types';

/** The reasons a farmer can choose, in the order the form lists them, with the text key of each. */
export const REASON_KEYS = {
  wrong_dates: 'prReasonDates',
  wrong_advice: 'prReasonAdvice',
  missing_advice: 'prReasonMissing',
  not_applicable: 'prReasonNotApplicable',
  translation: 'prReasonTranslation',
  other: 'prReasonOther',
} as const satisfies Record<ProblemReason, string>;

export const REASONS = Object.keys(REASON_KEYS) as ProblemReason[];
