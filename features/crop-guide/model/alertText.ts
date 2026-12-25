import type { Alert } from './types';

/** An alert's title and message for a reader of one language: the translation if it is in that language, else as written. */
export function alertText(alert: Pick<Alert, 'title' | 'body' | 'translation'>, lang: 'en' | 'pa'): { title: string; body: string | null } {
  const { translation } = alert;
  if (translation?.lang !== lang) return { title: alert.title, body: alert.body };
  // A translation without the message must not hide the one the expert wrote.
  return { title: translation.title, body: translation.body || alert.body };
}
