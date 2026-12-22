import type { Calendar } from '@/features/crop/model/types';
import { WHEAT_IRRIGATION_CODES } from '../model/types';

/** What about a crop alters its water record: the sowing date and how its irrigation tasks are marked. */
export function waterKey(c: Calendar) {
  return [c.sowingDate, ...c.tasks.filter((x) => WHEAT_IRRIGATION_CODES.includes(x.code))
    .map((x) => `${x.status} ${x.irrigatedOn ?? ''}`)].join('|');
}
