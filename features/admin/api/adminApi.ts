import { api, ApiError } from '@/common/api/client';
import type { Crop } from '@/features/crop/model/types';
import type { AdminStatus, AdminUser, NewUser, UserChange, EditionDetail, EditionSummary, EditionWeatherRule, IngestJob, ActiveSession } from '../model/types';

// The backend checks the signed-in person's role on every /api/admin call (experts and admins; /admin/users is admins only).
function admin<T>(path: string, init: RequestInit = {}) {
  return api<T>('/admin' + path, init);
}

export const adminStatus = () => admin<AdminStatus>('/status');
export const listJobs = () => admin<IngestJob[]>('/documents');
export const uploadPdf = (file: File, title: string) => {
  const body = new FormData();
  body.append('file', file);
  if (title) body.append('title', title);
  return admin<IngestJob>('/documents', { method: 'POST', body });
};
export const resumeJob = (id: string) => admin<IngestJob>(`/documents/${id}/resume`, { method: 'POST' });
export const pauseJob = (id: string) => admin<IngestJob>(`/documents/${id}/pause`, { method: 'POST' });
export const setSearchable = (id: string, searchable: boolean) => admin<IngestJob>(`/documents/${id}/searchable`, {
  method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ searchable }),
});
export { knowledgeOutline, sectionText, searchKnowledge } from '@/features/booklet-library/api/knowledgeBaseApi';

const json = (method: string, body?: unknown): RequestInit => ({
  method, headers: { 'Content-Type': 'application/json' }, body: body === undefined ? undefined : JSON.stringify(body),
});
/**
 * Every crop, offered or not, with all its growing seasons. That list is the admin's only; anyone else, and an older
 * server, has the farmers' list.
 */
export const listAdminCrops = () => admin<Crop[]>('/crops').catch((e) => {
  if (e instanceof ApiError && (e.status === 403 || e.status === 404)) return api<Crop[]>('/crops');
  throw e;
});
export const listEditions = () => admin<EditionSummary[]>('/editions');
export const editionDetail = (id: number) => admin<EditionDetail>(`/editions/${id}`);
export const draftEdition = (body: { cropCode: string; growingSeason?: string; documentId: string; season: string; title: string }) =>
  admin<EditionDetail>('/editions/draft', json('POST', body));
export const copyEdition = (body: { cropCode: string; growingSeason?: string; season: string; title: string }) =>
  admin<EditionDetail>('/editions/copy', json('POST', body));
export type StageChange = { startDay: number; endDay: number; nameEn?: string; namePa?: string };
export type NewStage = { code: string; nameEn: string; namePa: string | null; startDay: number; endDay: number };
export type TaskChange = {
  offsetDay: number; windowDays: number; sourcePage?: string; kind?: string; stageCode?: string; titleEn?: string;
  titlePa?: string; instructionsMd?: string; instructionsPa?: string; requiresPhoto?: boolean; followsCrop?: boolean;
  lateInstructionsMd?: string; lateInstructionsPa?: string;
};
export type NewTask = {
  code: string; stageCode: string; kind: string; titleEn: string; titlePa: string | null; instructionsMd: string | null;
  instructionsPa: string | null; offsetDay: number; windowDays: number; requiresPhoto: boolean; followsCrop?: boolean;
  lateInstructionsMd?: string | null; lateInstructionsPa?: string | null;
};
export type VarietyBody = { name: string; durationDays: number | null; sowingFrom: string | null; sowingTo: string | null };
export const setSowingWindow = (id: number, body: { sowingFrom: string | null; sowingTo: string | null }) =>
  admin<EditionDetail>(`/editions/${id}/sowing-window`, json('PUT', body));
export const changeStage = (id: number, code: string, body: StageChange) =>
  admin<EditionDetail>(`/editions/${id}/stages/${code}`, json('PUT', body));
export const addStage = (id: number, body: NewStage) => admin<EditionDetail>(`/editions/${id}/stages`, json('POST', body));
export const deleteStage = (id: number, code: string) => admin<EditionDetail>(`/editions/${id}/stages/${code}`, { method: 'DELETE' });
export const changeTask = (id: number, code: string, body: TaskChange) =>
  admin<EditionDetail>(`/editions/${id}/tasks/${code}`, json('PUT', body));
export const addTask = (id: number, body: NewTask) => admin<EditionDetail>(`/editions/${id}/tasks`, json('POST', body));
export const deleteTask = (id: number, code: string) => admin<EditionDetail>(`/editions/${id}/tasks/${code}`, { method: 'DELETE' });
export const saveTaskWeather = (id: number, code: string, body: EditionWeatherRule) =>
  admin<EditionDetail>(`/editions/${id}/tasks/${code}/weather`, json('PUT', body));
export const deleteTaskWeather = (id: number, code: string) =>
  admin<EditionDetail>(`/editions/${id}/tasks/${code}/weather`, { method: 'DELETE' });
export const addVariety = (id: number, body: VarietyBody) => admin<EditionDetail>(`/editions/${id}/varieties`, json('POST', body));
export const changeVariety = (id: number, varietyId: number, body: VarietyBody) =>
  admin<EditionDetail>(`/editions/${id}/varieties/${varietyId}`, json('PUT', body));
export const deleteVariety = (id: number, varietyId: number) =>
  admin<EditionDetail>(`/editions/${id}/varieties/${varietyId}`, { method: 'DELETE' });
export const publishEdition = (id: number) => admin<EditionDetail>(`/editions/${id}/publish`, json('POST'));
export const discardEdition = (id: number) => admin<void>(`/editions/${id}`, { method: 'DELETE' });

export const listUsers = () => admin<AdminUser[]>('/users');
export const createUser = (body: NewUser) => admin<AdminUser>('/users', json('POST', body));
export const updateUser = (id: number, body: UserChange) => admin<AdminUser>(`/users/${id}`, json('PUT', body));
export const resetPassword = (id: number, password: string) => admin<void>(`/users/${id}/password`, json('PUT', { password }));
export const deleteUser = (id: number) => admin<void>(`/users/${id}`, { method: 'DELETE' });
/** Switches an account back on; for one waiting to be deleted, cancels the deletion. */
export const enableUser = (id: number) => admin<void>(`/users/${id}/enable`, { method: 'POST' });

// Who is using the app (admins only).
export const sessionUsersPath = '/admin/sessions/users';
export const activeSessionsPath = '/admin/sessions/active';
export const sessionDaysPath = (userId: number) => `/admin/sessions/users/${userId}/days?days=30`;
export const signOutSession = (id: ActiveSession['id']) =>
  admin<void>(`/sessions/active/${encodeURIComponent(id)}`, { method: 'DELETE' });
