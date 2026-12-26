/** The languages the server writes and translates between. */
type Language = 'en' | 'pa';

/** A title and message in the other language, as the server made them. */
export type Translation = { lang: Language; title: string; body: string | null };

/** Something written in one language that may carry a translation: an expert alert, a notification. */
export type Translated = {
  title: string;
  body: string | null;
  /** The language it was written in; this and translation are missing on older items and older servers. */
  sourceLang?: Language | null;
  translation?: Translation | null;
};

/**
 * The title and message for a reader of one language: the translation if it is in that language, else as written.
 * titleLang and bodyLang are there only when that text is known to be in another language than the reader's.
 */
export function textIn(item: Translated, lang: Language): { title: string; body: string | null; titleLang?: Language; bodyLang?: Language } {
  const { translation } = item;
  const written = item.sourceLang && item.sourceLang !== lang ? item.sourceLang : undefined;
  const translated = translation?.lang === lang ? translation : undefined;
  // A translation without the message must not hide the one that was written.
  const body = translated?.body || item.body;
  return {
    title: translated ? translated.title : item.title,
    body,
    ...(!translated && written && { titleLang: written }),
    ...(!translated?.body && body && written && { bodyLang: written }),
  };
}
