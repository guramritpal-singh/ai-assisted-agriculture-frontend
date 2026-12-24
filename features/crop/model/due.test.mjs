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
const { doneFrom } = await import('./due.ts');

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
