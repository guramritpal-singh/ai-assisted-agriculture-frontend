// Run with: node --test features/crop/model/growingSeason.test.mjs (Node 22.18 or later reads the TypeScript itself).
import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import test from 'node:test';

// Resolves the imports written without ".ts".
registerHooks({
  resolve: (specifier, context, next) => (specifier === './sowingWindow'
    ? next('./sowingWindow.ts', context) : next(specifier, context)),
});
const { byCategory, dayZeroOf, guideList, inSeasonCrops, isInSeason, pickGrowingSeason, withSeason } = await import('./growingSeason.ts');

const season = (code, sowingFrom = null, sowingTo = null) => ({ code, sowingFrom, sowingTo, dayZero: 'sowing' });
const picked = (seasons, date) => pickGrowingSeason(seasons, date)?.code;
const onion = [season('kharif', '08-01', '08-10'), season('rabi', '12-20', '01-15')];

test('the season whose window holds the date is picked', () => {
  assert.equal(picked(onion, '2026-08-05'), 'kharif');
  assert.equal(picked(onion, '2026-08-10'), 'kharif');
});

test('a window may run past the new year', () => {
  assert.equal(picked(onion, '2026-12-25'), 'rabi');
  assert.equal(picked(onion, '2027-01-15'), 'rabi');
});

test('outside every window the nearest is picked, either way round the year', () => {
  assert.equal(picked(onion, '2026-07-01'), 'kharif');
  assert.equal(picked(onion, '2026-09-01'), 'kharif');
  assert.equal(picked(onion, '2026-11-20'), 'rabi');
  assert.equal(picked([season('spring', '03-01', '03-10'), season('winter', '11-01', '11-30')], '2027-01-05'), 'winter');
});

test('seasons without a window rank last', () => {
  assert.equal(picked([season('early'), season('late', '10-01', '10-10')], '2026-04-01'), 'late');
  assert.equal(picked([season('early'), season('late')], '2026-04-01'), 'early');
});

test('a tie goes to the season listed first', () => {
  assert.equal(picked([season('a', '06-01', '06-10'), season('b', '06-01', '06-10')], '2026-06-05'), 'a');
});

test('a single season, no seasons and no date', () => {
  assert.equal(picked([season('main', '10-25', '11-15')], '2026-05-01'), 'main');
  assert.equal(picked([], '2026-05-01'), undefined);
  assert.equal(picked(onion, ''), 'kharif');
});

test('the season follows a crop name only when the crop has more than one', () => {
  const pick = (en) => en;
  const started = { growingSeasonNameEn: 'Kharif' };
  assert.equal(withSeason('Onion', { growingSeasons: onion }, started, pick), 'Onion · Kharif');
  assert.equal(withSeason('Wheat', { growingSeasons: [onion[0]] }, started, pick), 'Wheat');
  assert.equal(withSeason('Wheat', {}, started, pick), 'Wheat');
  assert.equal(withSeason('Onion', { growingSeasons: onion }, undefined, pick), 'Onion');
});

test('day 0 comes from the started crop, else its only season', () => {
  const potato = { growingSeasons: [{ code: 'main', dayZero: 'planting' }] };
  assert.equal(dayZeroOf(potato), 'planting');
  assert.equal(dayZeroOf(potato, { dayZero: 'transplanting' }), 'transplanting');
  assert.equal(dayZeroOf({ growingSeasons: onion }), undefined);
  assert.equal(dayZeroOf(undefined), undefined);
});

test('crops are grouped by category, a crop without one being a field crop', () => {
  const crops = [{ code: 'onion', category: 'vegetable' }, { code: 'wheat' }];
  assert.deepEqual(byCategory(crops).map((g) => [g.category, g.crops.map((c) => c.code)]),
    [['field_crop', ['wheat']], ['vegetable', ['onion']]]);
  assert.equal(byCategory([{ code: 'wheat' }]).length, 1);
});

const span = (registerFrom, registerTo) => ({ registerFrom, registerTo });

test('a season is in season inside its registering span, ends included', () => {
  const s = span('03-10', '08-20');
  assert.equal(isInSeason(s, '2026-05-01'), true);
  assert.equal(isInSeason(s, '2026-03-10'), true);
  assert.equal(isInSeason(s, '2026-08-20'), true);
  assert.equal(isInSeason(s, '2026-03-09'), false);
  assert.equal(isInSeason(s, '2026-08-21'), false);
});

test('a registering span may run past the new year', () => {
  const s = span('11-01', '02-15');
  for (const date of ['2026-11-01', '2026-12-31', '2027-01-01', '2027-02-15']) assert.equal(isInSeason(s, date), true, date);
  for (const date of ['2026-10-31', '2027-02-16', '2027-06-01']) assert.equal(isInSeason(s, date), false, date);
});

test('a season with no span, or from an older server, is always in season', () => {
  assert.equal(isInSeason(span(null, null), '2026-06-01'), true);
  assert.equal(isInSeason({}, '2026-06-01'), true);
});

test('only crops and seasons in season are kept', () => {
  const summer = { code: 'kharif', ...span('05-01', '09-30') };
  const winter = { code: 'rabi', ...span('10-01', '04-30') };
  const crops = [
    { code: 'onion', growingSeasons: [summer, winter] },
    { code: 'carrot', growingSeasons: [winter] },
    { code: 'old' },
  ];
  assert.deepEqual(inSeasonCrops(crops, '2026-06-01').map((c) => [c.code, c.growingSeasons?.map((s) => s.code)]),
    [['onion', ['kharif']], ['old', undefined]]);
});

test('a date of a hidden season picks the nearest season still shown', () => {
  const shown = [season('kharif', '08-01', '08-10'), season('late', '10-01', '10-10')];
  assert.equal(picked(shown, '2026-12-25'), 'late');
});

const summer = { code: 'kharif', ...span('05-01', '09-30') };
const winter = { code: 'rabi', ...span('10-01', '04-30') };
const catalogue = [{ code: 'onion', growingSeasons: [summer, winter] }, { code: 'carrot', growingSeasons: [winter] }];
const guide = (options) => {
  const { crops, filtering } = guideList(catalogue, {
    today: '2026-06-01', staff: false, showAll: false, growing: [], ...options,
  });
  return [crops.map((c) => `${c.code}:${c.growingSeasons.map((s) => s.code).join('+')}`), filtering];
};
const everything = ['onion:kharif+rabi', 'carrot:rabi'];

test('the guide lists what is in season, with a link to the rest', () => {
  assert.deepEqual(guide({}), [['onion:kharif'], true]);
  assert.deepEqual(guide({ showAll: true }), [everything, true]);
});

test('what the farmer is growing is always listed, in season or not', () => {
  assert.deepEqual(guide({ growing: [{ cropCode: 'carrot', growingSeason: 'rabi' }] }), [['onion:kharif', 'carrot:rabi'], true]);
  assert.deepEqual(guide({ growing: [{ cropCode: 'onion', growingSeason: 'rabi' }] }), [['onion:kharif+rabi'], true]);
  assert.deepEqual(guide({ growing: [{ cropCode: 'carrot' }] }), [['onion:kharif', 'carrot:rabi'], true]);
});

test('no link where lifting the filter would change nothing on the page', () => {
  const growing = [{ cropCode: 'carrot', growingSeason: 'rabi' }];
  assert.equal(guide({ growing, listed: ['carrot'] })[1], false);
  assert.equal(guide({ growing: [{ cropCode: 'onion', growingSeason: 'kharif' }], listed: ['onion'] })[1], true);
});

test('staff are never filtered and have no link', () => {
  assert.deepEqual(guide({ staff: true }), [everything, false]);
});

test('with nothing in season everything is listed, with no link', () => {
  const crops = [{ code: 'carrot', growingSeasons: [winter] }];
  assert.deepEqual(guideList(crops, { today: '2026-06-01', staff: false, showAll: false, growing: [] }),
    { crops, filtering: false });
});
