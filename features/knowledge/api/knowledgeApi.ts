import { api, send } from '@/common/api/client';
import type { Alert, GuideStage, Product, Rule, Variety } from '../model/types';

export const guidePath = (cropCode: string) => `/crops/${cropCode}/guide`;
export const editionPath = (cropCode: string) => `/crops/${cropCode}/edition`;
export const varietiesPath = (cropCode: string) => `/crops/${cropCode}/varieties`;
export const productsPath = '/products';
export const rulesPath = '/rules';
export const alertsPath = '/alerts';

// Each crop's guide is fetched once per page load and shared by everything that shows that crop.
const guides = new Map<string, Promise<GuideStage[]>>();
export function guideOf(cropCode: string): Promise<GuideStage[]> {
  if (!guides.has(cropCode)) {
    guides.set(cropCode, api<GuideStage[]>(guidePath(cropCode)).catch((e) => { guides.delete(cropCode); throw e; }));
  }
  return guides.get(cropCode)!;
}

export const addVariety = (cropCode: string, body: unknown) => send<Variety>('POST', varietiesPath(cropCode), body);
export const addProduct = (body: unknown) => send<Product>('POST', productsPath, body);
/** A farmer's tip. The server always files it for review. */
export const shareTip = (body: unknown) => send<Rule>('POST', rulesPath, body);
export const setRuleStatus = (ruleId: number, status: Rule['status']) => send<Rule>('PATCH', `/rules/${ruleId}`, { status });
export const publishAlert = (body: unknown) => send<Alert>('POST', alertsPath, body);
