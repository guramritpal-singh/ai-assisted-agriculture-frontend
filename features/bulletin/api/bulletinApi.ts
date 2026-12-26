import { api, send } from '@/common/api/client';
import type { Bulletin, BulletinItem, Id, ItemChange } from '../model/types';

export const bulletinsPath = '/expert/bulletins';
export const bulletinPath = (id: Id) => `${bulletinsPath}/${encodeURIComponent(id)}`;
/** The uploaded PDF, for a link: it includes the /api prefix the client adds to other calls. */
export const bulletinFileUrl = (id: Id) => `/api${bulletinPath(id)}/file`;
/** The published advice that applies to the signed-in farmer. */
export const bulletinAdvicePath = '/bulletin-advice';

/** Answers 202 at once, 'extracting' and with no items: the AI reads the PDF afterwards. */
export const uploadBulletin = (file: File) => {
  const body = new FormData();
  body.append('file', file);
  return api<Bulletin>(bulletinsPath, { method: 'POST', body });
};
/** Sets the last day a draft holds. */
export const setBulletinValidUntil = (id: Id, validUntil: string) => send<Bulletin>('PUT', bulletinPath(id), { validUntil });
export const changeItem = (id: Id, itemId: Id, change: ItemChange) =>
  send<BulletinItem>('PUT', `${bulletinPath(id)}/items/${encodeURIComponent(itemId)}`, change);
/** Starts filling the empty Punjabi fields: 202 with `translating` true. Answers 503 without a translator. */
export const translateBulletin = (id: Id) => api<Bulletin>(`${bulletinPath(id)}/translate`, { method: 'POST' });
/** Reads a failed bulletin's PDF again. */
export const retryBulletin = (id: Id) => api<Bulletin>(`${bulletinPath(id)}/retry`, { method: 'POST' });
export const publishBulletin = (id: Id) => api<Bulletin>(`${bulletinPath(id)}/publish`, { method: 'POST' });
export const withdrawBulletin = (id: Id) => api<Bulletin>(`${bulletinPath(id)}/withdraw`, { method: 'POST' });
export const deleteBulletin = (id: Id) => api<void>(bulletinPath(id), { method: 'DELETE' });
