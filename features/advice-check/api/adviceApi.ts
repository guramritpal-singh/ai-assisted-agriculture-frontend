import { api, send } from '@/common/api/client';
import type { AdviceItem } from '../model/types';

/** Experts and admins only. */
export const advicePath = '/expert/advice';
const one = (item: AdviceItem) => `${advicePath}/${item.kind}/${encodeURIComponent(item.subjectId)}`;
export const checkAdvice = (item: AdviceItem) => api<void>(`${one(item)}/check`, { method: 'POST' });
export const setAdviceHidden = (item: AdviceItem, hidden: boolean, reason: string | null) =>
  send<AdviceItem>('PUT', `${one(item)}/hidden`, { hidden, reason });
