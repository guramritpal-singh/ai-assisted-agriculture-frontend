import { api, send } from '@/common/api/client';
import type { Rule, RuleSettings, Water } from '../model/types';

export const waterPath = (cycleId: string) => `/crop-cycles/${cycleId}/water`;
export const addIrrigation = (cycleId: string, irrigatedOn: string) =>
  send<Water>('POST', `/crop-cycles/${cycleId}/irrigations`, { irrigatedOn });
export const removeIrrigation = (cycleId: string, id: string) =>
  api<Water>(`/crop-cycles/${cycleId}/irrigations/${id}`, { method: 'DELETE' });
export const answerRain = (cycleId: string, day: string, rained: boolean, mm: number | null) =>
  send<Water>('PUT', `/crop-cycles/${cycleId}/rain/${day}`, { rained, mm });

/** Experts and admins only. */
export const rulePath = '/expert/irrigation-rule';
export const ruleCropsPath = '/expert/irrigation-rule/crops';
export const saveRule = (settings: RuleSettings) => send<Rule>('PUT', rulePath, settings);
