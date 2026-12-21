import { api, send } from '@/common/api/client';
import type { Account } from '../model/types';

export const login = (username: string, password: string) => send<Account>('POST', '/auth/login', { username, password });
export const logout = () => api<void>('/auth/logout', { method: 'POST' });
export const currentAccount = () => api<Account>('/auth/me');
