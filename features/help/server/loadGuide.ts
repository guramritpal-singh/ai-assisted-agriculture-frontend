import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { GUIDE_NAMES, parseGuide, type GuideName, type Guides } from '@/features/help/model/guide';

export const HELP_LANGS = ['en', 'pa'] as const;
export type HelpLang = (typeof HELP_LANGS)[number];

async function read(name: GuideName, lang: HelpLang) {
  try {
    return await readFile(path.join(process.cwd(), 'content', 'help', lang, `${name}.md`), 'utf8');
  } catch {
    return null;
  }
}

/**
 * Every guide there is in a language, from content/help/<lang>/<name>.md, read when the app is built. A guide
 * with no file in the language falls back to English (the admin guide is English only, like its screens).
 */
export async function loadGuides(lang: HelpLang): Promise<Guides> {
  const guides: Guides = {};
  for (const name of GUIDE_NAMES) {
    const text = (await read(name, lang)) ?? (lang === 'en' ? null : await read(name, 'en'));
    if (text) guides[name] = parseGuide(text);
  }
  return guides;
}
