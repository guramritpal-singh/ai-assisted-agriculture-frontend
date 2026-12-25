// Run with: node --test features/crop-guide/model/alertText.test.mjs (Node 22.18 or later reads the TypeScript itself).
import assert from 'node:assert/strict';
import test from 'node:test';

const { alertText } = await import('./alertText.ts');

const written = { title: 'Rain tonight', body: 'Do not spray.' };
const translated = { ...written, translation: { lang: 'pa', title: 'ਅੱਜ ਰਾਤ ਮੀਂਹ', body: 'ਛਿੜਕਾਅ ਨਾ ਕਰੋ।' } };

test('a reader of the translation\'s language sees the translation', () => {
  assert.deepEqual(alertText(translated, 'pa'), { title: 'ਅੱਜ ਰਾਤ ਮੀਂਹ', body: 'ਛਿੜਕਾਅ ਨਾ ਕਰੋ।' });
});

test('a reader of the other language sees the alert as written', () => {
  assert.deepEqual(alertText(translated, 'en'), written);
});

test('an alert with a null or missing translation is shown as written', () => {
  assert.deepEqual(alertText({ ...written, translation: null }, 'pa'), written);
  assert.deepEqual(alertText(written, 'pa'), written);
});

test('a translation without a message keeps the message as written', () => {
  const alert = { ...written, translation: { lang: 'pa', title: 'ਅੱਜ ਰਾਤ ਮੀਂਹ', body: null } };
  assert.deepEqual(alertText(alert, 'pa'), { title: 'ਅੱਜ ਰਾਤ ਮੀਂਹ', body: 'Do not spray.' });
});
