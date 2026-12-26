// Run with: node --test features/profile/model/pendingLanguage.test.mjs (Node 22.18 or later reads the TypeScript itself).
import assert from 'node:assert/strict';
import test from 'node:test';

const { createLanguageSync } = await import('./pendingLanguage.ts');

const memory = () => {
  const values = new Map();
  return {
    getItem: (k) => values.get(k) ?? null,
    setItem: (k, v) => values.set(k, v),
    removeItem: (k) => values.delete(k),
    size: () => values.size,
  };
};

/** A server whose saves are answered by hand. */
const server = () => {
  const calls = [];
  const save = (language, account) => new Promise((ok, fail) => calls.push({ language, account, ok, fail }));
  return { calls, save };
};
const tick = () => new Promise((done) => setImmediate(done));

const setup = () => {
  const store = memory();
  const api = server();
  return { store, api, sync: createLanguageSync(() => store, api.save) };
};

test('a saved switch is no longer pending', async () => {
  const { store, api, sync } = setup();
  const done = sync.choose(1, 'pa');
  assert.equal(sync.pendingFor(1), 'pa');
  api.calls[0].ok();
  await done;
  assert.equal(store.size(), 0);
});

test('a failed save stays pending, is not repeated by itself, and is saved on the next event', async () => {
  const { store, api, sync } = setup();
  const done = sync.choose(1, 'pa');
  api.calls[0].fail();
  await done;
  assert.equal(api.calls.length, 1);
  assert.equal(sync.pendingFor(1), 'pa');
  const retry = sync.flush(1);
  api.calls[1].ok();
  await retry;
  assert.equal(api.calls[1].language, 'pa');
  assert.equal(store.size(), 0);
});

test('an older save finishing does not clear a newer choice, which is saved after it', async () => {
  const { store, api, sync } = setup();
  const done = sync.choose(1, 'pa');
  sync.choose(1, 'en');
  assert.equal(api.calls.length, 1, 'one save at a time');
  api.calls[0].ok();
  await tick();
  assert.equal(sync.pendingFor(1), 'en');
  assert.equal(api.calls[1].language, 'en');
  api.calls[1].ok();
  await done;
  assert.equal(store.size(), 0);
});

test('a newer choice is tried when the older save fails', async () => {
  const { api, sync } = setup();
  const done = sync.choose(1, 'pa');
  sync.choose(1, 'en');
  api.calls[0].fail();
  await tick();
  assert.equal(api.calls[1].language, 'en');
  api.calls[1].fail();
  await done;
  assert.equal(api.calls.length, 2);
  assert.equal(sync.pendingFor(1), 'en');
});

test('an event during a save that then fails tries once more', async () => {
  const { api, sync } = setup();
  const done = sync.choose(1, 'pa');
  sync.flush(1);
  api.calls[0].fail();
  await tick();
  api.calls[1].fail();
  await done;
  assert.equal(api.calls.length, 2);
});

test('a choice of another account is dropped, never saved', async () => {
  const { store, api, sync } = setup();
  const done = sync.choose(1, 'pa');
  api.calls[0].fail();
  await done;
  await sync.flush(2);
  assert.equal(api.calls.length, 1);
  assert.equal(store.size(), 0);
  assert.equal(sync.pendingFor(1), null);
});

test('a forgotten choice is not saved', async () => {
  const { api, sync } = setup();
  const done = sync.choose(1, 'pa');
  api.calls[0].fail();
  await done;
  sync.forget();
  await sync.flush(1);
  assert.equal(api.calls.length, 1);
});

test('an unreadable entry is dropped', () => {
  const { store, sync } = setup();
  store.setItem('pending-language', 'pa');
  assert.equal(sync.pendingFor(1), null);
  assert.equal(store.size(), 0);
});

test('without storage a switch is saved once, and a failure is ignored', async () => {
  const api = server();
  const sync = createLanguageSync(() => { throw new Error('private mode'); }, api.save);
  const done = sync.choose(1, 'pa');
  api.calls[0].fail();
  await done;
  await sync.flush(1);
  assert.equal(api.calls.length, 1);
  assert.equal(sync.pendingFor(1), null);
});

const farmer = { id: 1, role: 'farmer', language: 'en' };

test('a language picked on the sign-in screen beats the profile and is saved to it', async () => {
  const { store, api, sync } = setup();
  assert.equal(sync.atSignIn(farmer, 'pa'), 'pa');
  assert.deepEqual([api.calls[0].language, api.calls[0].account], ['pa', 1]);
  api.calls[0].ok();
  await tick();
  assert.equal(store.size(), 0);
});

test('a picked language whose save fails waits, like any other switch', async () => {
  const { api, sync } = setup();
  sync.atSignIn(farmer, 'pa');
  api.calls[0].fail();
  await tick();
  assert.equal(sync.pendingFor(1), 'pa');
});

test('picking the profile\'s own language drops an older switch still waiting, and saves nothing', async () => {
  const { store, api, sync } = setup();
  const done = sync.choose(1, 'pa');
  api.calls[0].fail();
  await done;
  assert.equal(sync.atSignIn(farmer, 'en'), 'en');
  assert.equal(store.size(), 0);
  assert.equal(api.calls.length, 1);
});

test('with nothing picked, a waiting switch comes first and then the profile', async () => {
  const { api, sync } = setup();
  assert.equal(sync.atSignIn(farmer), 'en');
  const done = sync.choose(1, 'pa');
  api.calls[0].fail();
  await done;
  assert.equal(sync.atSignIn(farmer), 'pa');
  assert.equal(sync.atSignIn({ id: 1, role: 'farmer', language: null }), 'pa');
  assert.equal(sync.atSignIn({ id: 2, role: 'farmer', language: null }), null);
});

test('staff keep the language on screen, picked or not: their account holds only the default', () => {
  const { store, api, sync } = setup();
  assert.equal(sync.atSignIn({ id: 3, role: 'admin', language: 'pa' }), null);
  assert.equal(sync.atSignIn({ id: 3, role: 'expert', language: 'pa' }, 'en'), null);
  assert.equal(api.calls.length, 0);
  assert.equal(store.size(), 0);
});
