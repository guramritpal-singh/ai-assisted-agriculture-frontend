/** Whether a date falls inside a window given as "MM-DD", both ends included; it may run past the new year. */
export function inWindow(date: string, from: string, to: string): boolean {
  const day = date.slice(5);
  return from <= to ? day >= from && day <= to : day >= from || day <= to;
}

/**
 * Whether a date falls after a sowing window given as "MM-DD" (it may run past the new year). Outside the window, the
 * date is late when the window ended more recently than it next begins. The same rule as the backend.
 */
export function isLate(date: string, from: string, to: string): boolean {
  if (inWindow(date, from, to)) return false;
  const { since, until } = fromWindow(date, from, to);
  return since < until;
}

/**
 * For a date outside a sowing window: the time since the window last ended and until it next begins, in milliseconds.
 */
export function fromWindow(date: string, from: string, to: string): { since: number; until: number } {
  const day = date.slice(5);
  const year = Number(date.slice(0, 4));
  const at = (y: number, monthDay: string) => Date.parse(`${y}-01-01T00:00:00Z`) + dayOfYear(y, monthDay);
  const now = at(year, day);
  const ended = at(day > to ? year : year - 1, to);
  const next = at(day < from ? year : year + 1, from);
  return { since: now - ended, until: next - now };
}

/** Milliseconds from 1 January to the month-day; 29 February in other years counts as 1 March. */
function dayOfYear(year: number, monthDay: string): number {
  const [month, day] = monthDay.split('-').map(Number);
  return Date.UTC(year, month - 1, day) - Date.UTC(year, 0, 1);
}
