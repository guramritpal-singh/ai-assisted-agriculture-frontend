import { addDays, timeInPunjab } from '@/common/lib/dates';
import type { AdminUser, SessionUser } from './types';

const at = (instant: string | null) => (instant ? Date.parse(instant) : -Infinity);

/** Most recently active first, never-active last; equal ones by name. The list given is left as it is. */
export function byLastActive(people: SessionUser[]): SessionUser[] {
  return [...people].sort((a, b) => {
    const x = at(a.lastActiveAt);
    const y = at(b.lastActiveAt);
    return x === y ? a.name.localeCompare(b.name) : y - x;
  });
}

/** The people of a role (or all) whose name or username holds the typed text. */
export function matching(people: SessionUser[], role: AdminUser['role'] | 'all', text: string): SessionUser[] {
  const wanted = text.trim().toLowerCase();
  return people.filter((p) => (role === 'all' || p.role === role)
    && (p.name.toLowerCase().includes(wanted) || p.username.toLowerCase().includes(wanted)));
}

/** How many accounts were active today (in Punjab), in the last 7 days, and never. today is "YYYY-MM-DD". */
export function activity(people: SessionUser[], today: string) {
  return {
    today: people.filter((p) => p.lastActiveAt && timeInPunjab(p.lastActiveAt).date === today).length,
    week: people.filter((p) => p.activeDays7 > 0).length,
    never: people.filter((p) => !p.lastActiveAt).length,
  };
}

/** How long before now a moment was, in the largest whole unit. A moment slightly ahead (clocks differ) is "now". */
export function since(instant: string, now: number): { key: 'justNow' | 'minutesAgo' | 'hoursAgo' | 'daysAgo'; n: number } {
  const minutes = Math.floor((now - Date.parse(instant)) / 60_000);
  if (minutes < 1) return { key: 'justNow', n: 0 };
  if (minutes < 60) return { key: 'minutesAgo', n: minutes };
  if (minutes < 24 * 60) return { key: 'hoursAgo', n: Math.floor(minutes / 60) };
  return { key: 'daysAgo', n: Math.floor(minutes / (24 * 60)) };
}

/** The last count days ending today, oldest first, each marked when it is one of the used days. */
export function dayStrip(used: { day: string }[], today: string, count = 30): { day: string; used: boolean }[] {
  const days = new Set(used.map((u) => u.day));
  return Array.from({ length: count }, (_, i) => {
    const day = addDays(today, i - count + 1);
    return { day, used: days.has(day) };
  });
}
