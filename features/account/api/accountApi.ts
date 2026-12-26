import { api, send } from '@/common/api/client';
import type { Account } from '../model/types';

export const login = (username: string, password: string) => send<Account>('POST', '/auth/login', { username, password });
export const logout = () => api<void>('/auth/logout', { method: 'POST' });
export const currentAccount = () => api<Account>('/auth/me');

/** For a farmer whose data is waiting to be deleted: cancels that and signs in. */
export const cancelDeletion = (username: string, password: string) =>
  send<Account>('POST', '/auth/cancel-deletion', { username, password });

export const myAccountPath = '/account';
/** Both sign the person out everywhere. */
export const disableAccount = (password: string) => send<void>('POST', '/account/disable', { password });
export const deleteAccount = (password: string) => send<{ deleteAfter: string }>('POST', '/account/delete', { password });
