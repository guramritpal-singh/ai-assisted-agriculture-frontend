import { send } from '@/common/api/client';
import { alertsPath, productsPath, varietiesPath } from '@/features/crop-guide/api/cropGuideApi';
import type { Alert, Product, Rule, Variety } from '@/features/crop-guide/model/types';

// What only an expert sends. The lists these change are read through the crop guide's paths.
export const addVariety = (cropCode: string, body: unknown) => send<Variety>('POST', varietiesPath(cropCode), body);
export const addProduct = (body: unknown) => send<Product>('POST', productsPath, body);
export const setRuleStatus = (ruleId: number, status: Rule['status']) => send<Rule>('PATCH', `/rules/${ruleId}`, { status });
export const publishAlert = (body: unknown) => send<Alert>('POST', alertsPath, body);
