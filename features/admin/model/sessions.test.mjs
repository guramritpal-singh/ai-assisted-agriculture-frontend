// Run with: node --test features/admin/model/sessions.test.mjs (Node 22.18 or later reads the TypeScript itself).
import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import test from 'node:test';

// Resolves the "@/" paths that tsconfig.json gives the app.
registerHooks({
  resolve: (specifier, context, next) => (specifier.startsWith('@/')
    ? next(new URL(`../../../${specifier.slice(2)}.ts`, import.meta.url).href, context)
    : next(specifier, context)),
});
const { activity, byLastActive, dayStrip, duration, matching, since } = await import('./sessions.ts');

const person = (name, lastActiveAt, extra = {}) =>
  ({ name, username: name.toLowerCase(), role: 'farmer', lastActiveAt, activeDays7: 0, ...extra });

test('the most recently active come first, across offsets, and never-active last', () => {
  const sorted = byLastActive([
    person('Zed', null),
    person('Old', '2026-12-20T10:00:00+05:30'),
    person('New', '2026-12-24T05:00:00Z'),
    person('Mid', '2026-12-24T10:00:00+05:30'),
    person('Amy', null),
  ]);
  assert.deepEqual(sorted.map((p) => p.name), ['New', 'Mid', 'Old', 'Amy', 'Zed']);
});

test('the filters take a role and part of a name or username', () => {
  const people = [person('Gurpreet Singh', null, { username: 'gp1' }), person('Harman', null, { role: 'expert' })];
  assert.equal(matching(people, 'all', '  ').length, 2);
  assert.equal(matching(people, 'expert', '').length, 1);
  assert.equal(matching(people, 'all', 'SINGH')[0].username, 'gp1');
  assert.equal(matching(people, 'all', 'gp1').length, 1);
  assert.equal(matching(people, 'expert', 'singh').length, 0);
});

test('today is the day in Punjab', () => {
  const counts = activity([
    // 23 Dec 20:00 UTC is already 24 Dec in Punjab.
    person('A', '2026-12-23T20:00:00Z', { activeDays7: 1 }),
    person('B', '2026-12-23T23:00:00+05:30', { activeDays7: 2 }),
    person('C', '2026-12-01T10:00:00+05:30'),
    person('D', null),
  ], '2026-12-24');
  assert.deepEqual(counts, { today: 1, week: 2, never: 1 });
});

test('relative time takes the largest whole unit', () => {
  const now = Date.parse('2026-12-24T12:00:00Z');
  const ago = (minutes) => since(new Date(now - minutes * 60_000).toISOString(), now);
  assert.deepEqual(ago(-5), { key: 'justNow', n: 0 });
  assert.deepEqual(ago(0.5), { key: 'justNow', n: 0 });
  assert.deepEqual(ago(59), { key: 'minutesAgo', n: 59 });
  assert.deepEqual(ago(119), { key: 'hoursAgo', n: 1 });
  assert.deepEqual(ago(24 * 60), { key: 'daysAgo', n: 1 });
  assert.deepEqual(ago(45 * 24 * 60), { key: 'daysAgo', n: 45 });
});

test('the day strip ends today and marks each used day once', () => {
  const strip = dayStrip([{ day: '2026-12-24' }, { day: '2026-12-24' }, { day: '2026-12-01' }, { day: '2026-10-01' }], '2026-12-24');
  assert.equal(strip.length, 30);
  assert.equal(strip[0].day, '2026-11-25');
  assert.equal(strip[29].day, '2026-12-24');
  assert.deepEqual(strip.filter((d) => d.used).map((d) => d.day), ['2026-12-01', '2026-12-24']);
});

test('minutes of use read as hours and minutes, and unknown stays unknown', () => {
  assert.deepEqual(duration(0), { key: 'durationMinutes', h: 0, n: 0 });
  assert.deepEqual(duration(45), { key: 'durationMinutes', h: 0, n: 45 });
  assert.deepEqual(duration(80), { key: 'durationHoursMinutes', h: 1, n: 20 });
  assert.deepEqual(duration(720), { key: 'durationHours', h: 12, n: 0 });
  assert.equal(duration(undefined), null);
});
