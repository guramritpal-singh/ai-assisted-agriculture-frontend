import { doneFrom } from '@/features/crop/model/due';
import type { Task } from './types';

/**
 * Which marking buttons a task's card has. A skipped task can be marked done straight away, without Undo first. A
 * read-only card or a harvested crop has none. today is "YYYY-MM-DD" in Punjab.
 */
export function taskButtons(task: Task, today: string, { readOnly, closed }: { readOnly: boolean; closed: boolean }) {
  const open = task.status === 'pending' || task.status === 'overdue';
  const active = !readOnly && !closed;
  // "Did you irrigate?" stands in place of Done and Skip on an open task.
  const askMissed = active && open && !!task.askIfIrrigated;
  const markable = active && !askMissed && (open || task.status === 'skipped');
  // Too early for Done; Skip and Undo stay.
  const opensOn = markable ? doneFrom(task, today) : null;
  return {
    askMissed,
    /** Done may be offered now or later, so the irrigation date form belongs on this card. */
    markable,
    opensOn,
    done: markable && !opensOn,
    skip: active && open && !askMissed,
    undo: active && !open,
  };
}
