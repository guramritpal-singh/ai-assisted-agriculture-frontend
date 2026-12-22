import { api, send } from '@/common/api/client';
import type { Calendar } from '../model/types';

export const cropsPath = '/crops';
/** Every crop now growing, newest sowing first. */
export const activeCyclesPath = '/crop-cycles';
export const cyclePath = (cycleId: string) => `/crop-cycles/${cycleId}`;
export const cyclesOnPlotPath = (plotId: string) => `/plots/${plotId}/crop-cycles`;

export const startCycle = (body: unknown) => send<Calendar>('POST', '/crop-cycles', body);
export const changeSowingDate = (cycleId: string, body: unknown) => send<Calendar>('PUT', `/crop-cycles/${cycleId}/sowing-date`, body);
/** Moves the tasks still to do; days is the new total, 0 for PAU's own days. */
export const shiftTasks = (cycleId: string, days: number) => send<Calendar>('PUT', `/crop-cycles/${cycleId}/shift`, { days });
/** Removes a crop from its field. The server keeps the record. */
export const removeCycle = (cycleId: string) => api<void>(cyclePath(cycleId), { method: 'DELETE' });
/** The farmer reports the crop has reached a stage (from today). */
export const reportStage = (cycleId: string, stageCode: string) => send<Calendar>('PUT', `/crop-cycles/${cycleId}/stage`, { stageCode });
/** doneOn is the day a wheat irrigation was done. */
export const updateTask = (taskId: string, status: 'pending' | 'done' | 'skipped', doneOn?: string) =>
  send<Calendar>('PATCH', `/tasks/${taskId}`, { status, doneOn });
