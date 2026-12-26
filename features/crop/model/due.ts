import { addDays } from '@/common/lib/dates';
import type { HeavyRain, Task } from './types';

/**
 * Whether a task needs doing now: it is overdue, or still pending and its window has started. A task the weather calls
 * for is today's work, even before its window starts, and so is a bulletin task for as long as it is listed.
 * today is "YYYY-MM-DD" in Punjab.
 */
export function isDueNow(task: Task, today: string): boolean {
  return task.status === 'overdue'
    || (task.status === 'pending'
      && (task.kind === 'bulletin' || task.windowStart <= today || task.weather?.effect === 'do_now'));
}

/**
 * The day Done opens on a task it is still too early for, else null. The server refuses Done more than a week before
 * the window, unless the weather says to do the task now.
 */
export function doneFrom(task: Task, today: string): string | null {
  if (task.kind === 'bulletin' || task.weather?.effect === 'do_now') return null;
  const from = addDays(task.windowStart, -7);
  return today < from ? from : null;
}

/**
 * The heavy-rain days to show on a task: none unless it is still to do and due now (the Today page's "Due now" group).
 * Days before today are dropped, as the calendar may have been loaded before midnight.
 */
export function heavyRainFor(task: Task, rain: HeavyRain | null | undefined, today: string): HeavyRain['days'] {
  if (!rain || task.status !== 'pending' || !isDueNow(task, today)) return [];
  return rain.days.filter((d) => d.date >= today);
}
