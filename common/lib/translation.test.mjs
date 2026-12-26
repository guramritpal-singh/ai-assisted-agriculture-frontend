// Run with: node --test common/lib/translation.test.mjs (Node 22.18 or later reads the TypeScript itself).
import assert from 'node:assert/strict';
import test from 'node:test';

const { textIn } = await import('./translation.ts');

const written = { title: 'Rain tonight', body: 'Do not spray.' };
const translated = { ...written, translation: { lang: 'pa', title: 'ਅੱਜ ਰਾਤ ਮੀਂਹ', body: 'ਛਿੜਕਾਅ ਨਾ ਕਰੋ।' } };

test('a reader of the translation\'s language sees the translation', () => {
  assert.deepEqual(textIn(translated, 'pa'), { title: 'ਅੱਜ ਰਾਤ ਮੀਂਹ', body: 'ਛਿੜਕਾਅ ਨਾ ਕਰੋ।' });
});

test('a reader of the other language sees the alert as written', () => {
  assert.deepEqual(textIn(translated, 'en'), written);
});

test('an alert with a null or missing translation is shown as written', () => {
  assert.deepEqual(textIn({ ...written, translation: null }, 'pa'), written);
  assert.deepEqual(textIn(written, 'pa'), written);
});

test('a translation without a message keeps the message as written', () => {
  const alert = { ...written, translation: { lang: 'pa', title: 'ਅੱਜ ਰਾਤ ਮੀਂਹ', body: null } };
  assert.deepEqual(textIn(alert, 'pa'), { title: 'ਅੱਜ ਰਾਤ ਮੀਂਹ', body: 'Do not spray.' });
});

test('text shown in another language than the reader\'s says which', () => {
  const item = { ...translated, sourceLang: 'en' };
  assert.deepEqual(textIn(item, 'pa'), { title: 'ਅੱਜ ਰਾਤ ਮੀਂਹ', body: 'ਛਿੜਕਾਅ ਨਾ ਕਰੋ।' });
  assert.deepEqual(textIn(item, 'en'), written);
  assert.deepEqual(textIn({ ...written, sourceLang: 'en', translation: null }, 'pa'), { ...written, titleLang: 'en', bodyLang: 'en' });
});

test('a message left as written is marked as such under a translated title', () => {
  const item = { ...written, sourceLang: 'en', translation: { lang: 'pa', title: 'ਅੱਜ ਰਾਤ ਮੀਂਹ', body: null } };
  assert.deepEqual(textIn(item, 'pa'), { title: 'ਅੱਜ ਰਾਤ ਮੀਂਹ', body: 'Do not spray.', bodyLang: 'en' });
});

test('no message and a null source language mark nothing', () => {
  assert.deepEqual(textIn({ title: 'Rain', body: null, sourceLang: 'en' }, 'pa'), { title: 'Rain', body: null, titleLang: 'en' });
  assert.deepEqual(textIn({ ...written, sourceLang: null, translation: null }, 'pa'), written);
});
