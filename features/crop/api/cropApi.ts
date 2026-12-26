import { api, send } from '@/common/api/client';
import type { Calendar, CropDetails, MissedAnswer } from '../model/types';

export const cropsPath = '/crops';
/** Every crop now growing, newest sowing first. */
export const activeCyclesPath = '/crop-cycles';
export const cyclePath = (cycleId: string) => `/crop-cycles/${cycleId}`;
export const cyclesOnPlotPath = (plotId: string) => `/plots/${plotId}/crop-cycles`;

export const startCycle = (body: unknown) => send<Calendar>('POST', '/crop-cycles', body);
export const changeSowingDate = (cycleId: string, body: unknown) => send<Calendar>('PUT', `/crop-cycles/${cycleId}/sowing-date`, body);
/** Replaces the details of a growing crop: a null clears that one. */
export const changeCropDetails = (cycleId: string, body: CropDetails) => send<Calendar>('PATCH', cyclePath(cycleId), body);
/** The varieties a started crop may be changed to. */
export const cycleVarietiesPath = (cycleId: string) => `/crop-cycles/${cycleId}/varieties`;
/** Moves the tasks still to do; days is the new total, 0 for PAU's own days. */
export const shiftTasks = (cycleId: string, days: number) => send<Calendar>('PUT', `/crop-cycles/${cycleId}/shift`, { days });
/** Removes a crop from its field. The server keeps the record. */
export const removeCycle = (cycleId: string) => api<void>(cyclePath(cycleId), { method: 'DELETE' });
/** The farmer reports the crop has reached a stage (from today). */
export const reportStage = (cycleId: string, stageCode: string) => send<Calendar>('PUT', `/crop-cycles/${cycleId}/stage`, { stageCode });
/** doneOn is the day a wheat irrigation was done. */
export const updateTask = (taskId: string, status: 'pending' | 'done' | 'skipped', doneOn?: string) =>
  send<Calendar>('PATCH', `/tasks/${taskId}`, { status, doneOn });
/** Holds a task while PAU's bulletin says to wait; false takes the hold off. */
export const holdTask = (taskId: string, hold: boolean) => send<Calendar>('PUT', `/tasks/${taskId}/hold`, { hold });
/** Marks a task made from a bulletin point, which updateTask cannot; 'pending' undoes. */
export const markBulletinTask = (itemId: string, cycleId: string, status: 'pending' | 'done' | 'skipped') =>
  send<Calendar>('PUT', `/bulletin-tasks/${encodeURIComponent(itemId)}`, { cycleId, status });
/** Answers "Did you irrigate?" on an overdue wheat irrigation; the dates go with 'irrigated' and 'rained', the note with 'other'. */
export const answerMissedIrrigation = (taskId: string, body: { answer: MissedAnswer; irrigatedOn?: string; rainedOn?: string; note?: string }) =>
  send<Calendar>('PUT', `/tasks/${taskId}/missed-irrigation`, body);
