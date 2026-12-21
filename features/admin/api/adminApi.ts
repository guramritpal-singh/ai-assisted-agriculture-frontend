import { api } from '@/common/api/client';
import type { AdminStatus, DocumentOutline, IngestJob, SectionText } from '../model/types';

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
export const knowledgeOutline = () => admin<DocumentOutline[]>('/knowledge');
export const sectionText = (id: string) => admin<SectionText>(`/knowledge/sections/${id}`);
