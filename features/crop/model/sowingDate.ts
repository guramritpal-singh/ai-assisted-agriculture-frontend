import { ApiError } from '@/common/api/client';
import type { Key } from '@/common/i18n/i18n';
import { addDays, todayInPunjab } from '@/common/lib/dates';

/**
 * The dates the server takes for a sowing date, as far as the date input can tell. How far ahead depends on the growing
 * season (its maxDaysAhead); 60 days where that is not known.
 */
export function sowingDateLimits(maxDaysAhead?: number, today = todayInPunjab()): { min: string; max: string } {
  return { min: addDays(today, -365), max: addDays(today, maxDaysAhead ?? 60) };
}

/** A refused sowing date in the farmer's language (the server writes English only); other errors are unchanged. */
export function sowingError(error: unknown, t: (key: Key) => string): unknown {
  if (!(error instanceof ApiError)) return error;
  if (error.status === 400 && (error.fields.sowingDate || /sowing|season/i.test(error.message))) {
    return new ApiError(t('sowingDateRefused'), 400);
  }
  if (error.status === 409 && /irrigation/i.test(error.message)) return new ApiError(t('sowingAfterIrrigation'), 409);
  return error;
}
