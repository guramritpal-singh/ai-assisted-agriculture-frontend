import { api } from '@/common/api/client';
import type { DocumentOutline, SearchHit, SectionText } from '@/features/admin/model/types';

// Read-only: the backend lets experts and admins call these (uploads and the rest of /api/admin stay with admins).
export const knowledgeOutline = () => api<DocumentOutline[]>('/admin/knowledge');
export const sectionText = (id: string) => api<SectionText>(`/admin/knowledge/sections/${id}`);
export const searchKnowledge = (question: string, crop: string, limit = 8) => api<SearchHit[]>('/admin/knowledge/search', {
  method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ question, crop: crop || null, limit }),
});
