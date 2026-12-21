import { api } from '@/common/api/client';
import type { AdminStatus, DocumentOutline, EditionDetail, EditionSummary, IngestJob, SearchHit, SectionText } from '../model/types';

// The admin token is typed in on the admin page and kept for this browser tab only. The backend checks it on every
// /api/admin call (X-Admin-Token), on top of the API key the frontend's server adds.
const TOKEN_KEY = 'adminToken';
export const adminToken = () => sessionStorage.getItem(TOKEN_KEY) ?? '';
export const setAdminToken = (token: string) =>
  token ? sessionStorage.setItem(TOKEN_KEY, token) : sessionStorage.removeItem(TOKEN_KEY);

function admin<T>(path: string, init: RequestInit = {}) {
  return api<T>('/admin' + path, { ...init, headers: { ...init.headers, 'X-Admin-Token': adminToken() } });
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
export const knowledgeOutline = () => admin<DocumentOutline[]>('/knowledge');
export const sectionText = (id: string) => admin<SectionText>(`/knowledge/sections/${id}`);
export const searchKnowledge = (question: string, crop: string, limit = 8) => admin<SearchHit[]>('/knowledge/search', {
  method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ question, crop: crop || null, limit }),
});

const json = (method: string, body?: unknown): RequestInit => ({
  method, headers: { 'Content-Type': 'application/json' }, body: body === undefined ? undefined : JSON.stringify(body),
});
export const listEditions = () => admin<EditionSummary[]>('/editions');
export const editionDetail = (id: number) => admin<EditionDetail>(`/editions/${id}`);
export const draftEdition = (body: { cropCode: string; documentId: string; season: string; title: string }) =>
  admin<EditionDetail>('/editions/draft', json('POST', body));
export const changeStage = (id: number, code: string, body: { startDay: number; endDay: number }) =>
  admin<EditionDetail>(`/editions/${id}/stages/${code}`, json('PUT', body));
export const changeTask = (id: number, code: string, body: { offsetDay: number; windowDays: number; sourcePage: string }) =>
  admin<EditionDetail>(`/editions/${id}/tasks/${code}`, json('PUT', body));
export const publishEdition = (id: number) => admin<EditionDetail>(`/editions/${id}/publish`, json('POST'));
export const discardEdition = (id: number) => admin<void>(`/editions/${id}`, { method: 'DELETE' });
