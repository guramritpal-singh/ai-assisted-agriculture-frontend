// Run with: node --test features/crop/model/due.test.mjs (Node 22.18 or later reads the TypeScript itself).
import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import test from 'node:test';

// Resolves the "@/" paths that tsconfig.json gives the app.
registerHooks({
  resolve: (specifier, context, next) => (specifier.startsWith('@/')
    ? next(new URL(`../../../${specifier.slice(2)}.ts`, import.meta.url).href, context)
    : next(specifier, context)),
});
const { doneFrom, heavyRainFor, holdableUntil, isDueNow, isHeld } = await import('./due.ts');

const task = (effect) => ({ windowStart: '2026-01-20', weather: effect ? { effect } : null });

test('Done opens a week before the window', () => {
  assert.equal(doneFrom(task(), '2026-01-12'), '2026-01-13');
  assert.equal(doneFrom(task(), '2026-01-13'), null);
  assert.equal(doneFrom(task(), '2026-01-25'), null);
});

test('a do-now weather notice opens Done at any time', () => {
  assert.equal(doneFrom(task('do_now'), '2025-12-01'), null);
});

test('a wait notice changes nothing', () => {
  assert.equal(doneFrom(task('wait'), '2026-01-12'), '2026-01-13');
});

const day = (date) => ({ date, rainMm: 70, severity: 'warning' });
const rain = { district: 'ludhiana', days: [day('2026-01-20'), day('2026-01-21')] };
const pending = { status: 'pending', windowStart: '2026-01-20', weather: null };
const dates = (t, today, r = rain) => heavyRainFor(t, r, today).map((d) => d.date);

test('a task due now gets each rainy day', () => {
  assert.deepEqual(dates(pending, '2026-01-20'), ['2026-01-20', '2026-01-21']);
});

test('days before today are dropped', () => {
  assert.deepEqual(dates(pending, '2026-01-21'), ['2026-01-21']);
  assert.deepEqual(dates(pending, '2026-01-22'), []);
});

test('a task coming up gets none, unless the weather says to do it now', () => {
  const later = { ...pending, windowStart: '2026-01-25' };
  assert.deepEqual(dates(later, '2026-01-20'), []);
  assert.deepEqual(dates({ ...later, weather: { effect: 'do_now' } }, '2026-01-20'), ['2026-01-20', '2026-01-21']);
});

test('done, skipped and overdue tasks get none', () => {
  for (const status of ['done', 'skipped', 'overdue']) assert.deepEqual(dates({ ...pending, status }, '2026-01-20'), []);
});

test('no forecast, or an older server without the field, gives none', () => {
  assert.deepEqual(heavyRainFor(pending, null, '2026-01-20'), []);
  assert.deepEqual(heavyRainFor(pending, undefined, '2026-01-20'), []);
});

test('a pending bulletin task is due now and can be done at once', () => {
  const bulletin = { kind: 'bulletin', status: 'pending', windowStart: '2026-02-20', weather: null };
  assert.deepEqual(dates(bulletin, '2026-01-20'), ['2026-01-20', '2026-01-21']);
  assert.equal(doneFrom(bulletin, '2026-01-20'), null);
});

const wait = { effect: 'wait', source: 'bulletin', until: '2026-01-23' };
const waiting = { kind: 'irrigation', status: 'pending', windowStart: '2026-01-20', weather: wait };

test('a held task is not due now until the day after the hold', () => {
  const held = { ...waiting, heldUntil: '2026-01-23' };
  assert.equal(isHeld(held, '2026-01-23'), true);
  assert.equal(isDueNow(held, '2026-01-21'), false);
  assert.equal(isDueNow({ ...held, status: 'overdue' }, '2026-01-23'), false);
  assert.equal(isDueNow(held, '2026-01-24'), true);
  assert.equal(isHeld(waiting, '2026-01-21'), false);
  assert.deepEqual(dates(held, '2026-01-20'), []);
});

test('a pending task with a bulletin wait can be held to its last day', () => {
  assert.equal(holdableUntil(waiting, '2026-01-21'), '2026-01-23');
  assert.equal(holdableUntil(waiting, '2026-01-23'), '2026-01-23');
});

test('nothing else can be held', () => {
  const today = '2026-01-21';
  for (const other of [
    { ...waiting, heldUntil: '2026-01-23' }, { ...waiting, status: 'done' }, { ...waiting, status: 'overdue' },
    { ...waiting, kind: 'bulletin' }, { ...waiting, kind: 'follow_up' }, { ...waiting, weather: null },
    { ...waiting, weather: { ...wait, effect: 'do_now' } }, { ...waiting, weather: { ...wait, source: null } },
    { ...waiting, weather: { ...wait, until: null } }, { ...waiting, weather: { ...wait, until: '2026-01-20' } },
  ]) assert.equal(holdableUntil(other, today), null);
});
