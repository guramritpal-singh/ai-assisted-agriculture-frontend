import { addDays } from '@/common/lib/dates';
import type { HeavyRain, Task } from './types';

/** Whether the farmer is holding the task today, because PAU's bulletin said to wait. */
export function isHeld(task: Task, today: string): boolean {
  return !!task.heldUntil && today <= task.heldUntil;
}

/**
 * The day a task could be held to on a tap: the last day of the bulletin's "wait" on it. Null when there is nothing to
 * hold: not pending, no such notice, the wait is over, already held, or a task without a task id of its own.
 */
export function holdableUntil(task: Task, today: string): string | null {
  const w = task.weather;
  if (task.status !== 'pending' || task.kind === 'bulletin' || task.kind === 'follow_up' || isHeld(task, today)) return null;
  return w?.source === 'bulletin' && w.effect === 'wait' && w.until && today <= w.until ? w.until : null;
}

/**
 * Whether a task needs doing now: it is overdue, or still pending and its window has started. A task the weather calls
 * for is today's work, even before its window starts, and so is a bulletin task for as long as it is listed. A held
 * task is not.
 * today is "YYYY-MM-DD" in Punjab.
 */
export function isDueNow(task: Task, today: string): boolean {
  if (isHeld(task, today)) return false;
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
