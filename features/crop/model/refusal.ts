import { ApiError } from '@/common/api/client';
import type { Key } from '@/common/i18n/i18n';

/**
 * The server's refusals of a change to a crop, in the farmer's language (it writes English only): a harvested crop, a
 * task marked done too early, and a wheat irrigation date out of order or out of range. Other errors are unchanged.
 */
export function cropRefusal(error: unknown, t: (key: Key) => string): unknown {
  if (!(error instanceof ApiError)) return error;
  const said = (key: Key) => new ApiError(t(key), error.status);
  if (error.status === 409 && /is harvested/i.test(error.message)) return said('cropHarvestedRefused');
  if (error.status === 409 && /too early/i.test(error.message)) return said('tooEarlyRefused');
  if (error.status === 400 && (error.fields.doneOn || /irrigation/i.test(error.message))) {
    return said(/sowing date to today/i.test(error.fields.doneOn ?? '') ? 'irrigationDateRange' : 'irrigationOrderRefused');
  }
  return error;
}
