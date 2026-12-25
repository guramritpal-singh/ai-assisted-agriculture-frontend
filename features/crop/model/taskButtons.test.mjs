// Run with: node --test features/crop/model/taskButtons.test.mjs (Node 22.18 or later reads the TypeScript itself).
import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import test from 'node:test';

// Resolves the "@/" paths that tsconfig.json gives the app.
registerHooks({
  resolve: (specifier, context, next) => (specifier.startsWith('@/')
    ? next(new URL(`../../../${specifier.slice(2)}.ts`, import.meta.url).href, context)
    : next(specifier, context)),
});
const { taskButtons } = await import('./taskButtons.ts');

const task = (status, more) => ({ status, windowStart: '2026-01-20', weather: null, ...more });
const buttons = (t, more, today = '2026-01-22') => taskButtons(t, today, { readOnly: false, closed: false, ...more });
const shown = (b) => ['done', 'skip', 'undo'].filter((name) => b[name]);

test('an open task has Done and Skip', () => {
  assert.deepEqual(shown(buttons(task('pending'))), ['done', 'skip']);
  assert.deepEqual(shown(buttons(task('overdue'))), ['done', 'skip']);
});

test('a skipped task has Done and Undo', () => {
  assert.deepEqual(shown(buttons(task('skipped'))), ['done', 'undo']);
});

test('a done task has only Undo', () => {
  const b = buttons(task('done'));
  assert.deepEqual(shown(b), ['undo']);
  assert.equal(b.markable, false);
});

test('a skipped task has no Done while it is too early', () => {
  const b = buttons(task('skipped'), {}, '2026-01-12');
  assert.deepEqual(shown(b), ['undo']);
  assert.equal(b.opensOn, '2026-01-13');
});

test('a harvested crop or a read-only card has none', () => {
  for (const status of ['pending', 'skipped', 'done']) {
    for (const more of [{ closed: true }, { readOnly: true }]) {
      const b = buttons(task(status), more);
      assert.deepEqual(shown(b), []);
      assert.equal(b.markable, false);
    }
  }
});

test('the missed-irrigation question stands in for Done and Skip on an open task only', () => {
  const asked = buttons(task('overdue', { askIfIrrigated: true }));
  assert.equal(asked.askMissed, true);
  assert.deepEqual(shown(asked), []);
  const skipped = buttons(task('skipped', { askIfIrrigated: true, missedReason: 'no_water' }));
  assert.equal(skipped.askMissed, false);
  assert.equal(skipped.markable, true);
  assert.deepEqual(shown(skipped), ['done', 'undo']);
});
