import { api, send } from '@/common/api/client';
import type { GuideStage, Rule } from '../model/types';

// Without a growing season the server picks one, which only matters for a crop that has more than one.
const cropPath = (cropCode: string, what: string, growingSeason?: string) =>
  `/crops/${cropCode}/${what}${growingSeason ? `?growingSeason=${encodeURIComponent(growingSeason)}` : ''}`;
export const guidePath = (cropCode: string, growingSeason?: string) => cropPath(cropCode, 'guide', growingSeason);
export const editionPath = (cropCode: string, growingSeason?: string) => cropPath(cropCode, 'edition', growingSeason);
export const varietiesPath = (cropCode: string, growingSeason?: string) => cropPath(cropCode, 'varieties', growingSeason);
export const productsPath = '/products';
export const rulesPath = '/rules';
export const alertsPath = '/alerts';

// Each crop's guide (per growing season) is fetched once per page load and shared by everything that shows that crop.
const guides = new Map<string, Promise<GuideStage[]>>();
export function guideOf(cropCode: string, growingSeason?: string): Promise<GuideStage[]> {
  const path = guidePath(cropCode, growingSeason);
  if (!guides.has(path)) {
    guides.set(path, api<GuideStage[]>(path).catch((e) => { guides.delete(path); throw e; }));
  }
  return guides.get(path)!;
}

/** A farmer's tip. The server always files it for review. */
export const shareTip = (body: unknown) => send<Rule>('POST', rulesPath, body);
