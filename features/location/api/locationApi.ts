import { api, send } from '@/common/api/client';
import type { Tehsil, Village, VillageDetail } from '../model/types';

export const listTehsils = (district: string) => api<Tehsil[]>(`/locations/tehsils?district=${encodeURIComponent(district)}`);
export const listVillages = (tehsilId: number) => api<Village[]>(`/locations/villages?tehsil=${tehsilId}`);
export const getVillage = (id: number) => api<VillageDetail>(`/locations/villages/${id}`);

// Admin only.
export const addTehsil = (body: { district: string; name: string; namePa?: string }) =>
  send<Tehsil>('POST', '/admin/locations/tehsils', body);
export const addVillage = (body: { tehsilId: number; name: string; namePa?: string; pinCode?: string }) =>
  send<Village>('POST', '/admin/locations/villages', body);
export const updateVillage = (id: number, body: { name: string; namePa?: string; pinCode?: string }) =>
  send<Village>('PUT', `/admin/locations/villages/${id}`, body);
