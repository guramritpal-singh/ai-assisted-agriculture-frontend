import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { parseGuide, type Guide } from '@/features/help/model/guide';

export const HELP_LANGS = ['en', 'pa'] as const;
export type HelpLang = (typeof HELP_LANGS)[number];

/** A guide from content/help/<lang>/<name>.md, read when the page is built. */
export async function loadGuide(name: 'farmer', lang: HelpLang): Promise<Guide> {
  const file = path.join(process.cwd(), 'content', 'help', lang, `${name}.md`);
  return parseGuide(await readFile(file, 'utf8'));
}
