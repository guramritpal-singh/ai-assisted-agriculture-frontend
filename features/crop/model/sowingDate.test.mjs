// Run with: node --test features/crop/model/sowingDate.test.mjs (Node 22.18 or later reads the TypeScript itself).
import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import test from 'node:test';

// Resolves the "@/" paths that tsconfig.json gives the app. The API client, which Node cannot read (it has TypeScript
// parameter properties), is not needed for the dates, so an empty class stands in for its error.
registerHooks({
  resolve: (specifier, context, next) => {
    if (specifier === '@/common/api/client') {
      return { url: 'data:text/javascript,export class ApiError {}', shortCircuit: true };
    }
    return specifier.startsWith('@/')
      ? next(new URL(`../../../${specifier.slice(2)}.ts`, import.meta.url).href, context)
      : next(specifier, context);
  },
});
const { sowingDateLimits } = await import('./sowingDate.ts');
const { addDays } = await import('../../../common/lib/dates.ts');

const today = '2026-03-01';
// What the date input does with its max.
const accepts = (maxDaysAhead, daysAhead) => addDays(today, daysAhead) <= sowingDateLimits(maxDaysAhead, today).max;

test('a growing season that allows 174 days takes 170 days ahead and refuses 175', () => {
  assert.equal(accepts(174, 170), true);
  assert.equal(accepts(174, 174), true);
  assert.equal(accepts(174, 175), false);
});

test('without a figure from the server, 60 days ahead is the most', () => {
  assert.equal(accepts(undefined, 60), true);
  assert.equal(accepts(undefined, 61), false);
});

test('the past limit is a year', () => {
  assert.equal(sowingDateLimits(174, today).min, '2025-03-01');
});
