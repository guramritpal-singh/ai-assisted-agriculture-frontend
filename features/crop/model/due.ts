import type { Task } from './types';

/**
 * Whether a task needs doing now: it is overdue, or still pending and its window has started. A task the weather calls
 * for is today's work, even before its window starts. today is "YYYY-MM-DD" in Punjab.
 */
export function isDueNow(task: Task, today: string): boolean {
  return task.status === 'overdue'
    || (task.status === 'pending' && (task.windowStart <= today || task.weather?.effect === 'do_now'));
}
