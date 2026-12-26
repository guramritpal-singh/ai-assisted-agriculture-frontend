'use client';

import { ApiError } from '@/common/api/client';
import { ErrorBox, Field, useSubmit } from '@/common/components/ui';
import { useI18n, type Key } from '@/common/i18n/i18n';
import { uploadBulletin } from '../api/bulletinApi';
import type { Bulletin } from '../model/types';

const MAX_BYTES = 5 * 1024 * 1024;
// The server's refusals of a file, said in the app's own words.
const REFUSALS: Record<number, Key> = { 400: 'blNotPdf', 409: 'blDuplicate', 413: 'blTooBig', 422: 'blNoText' };

export function BulletinUploadForm({ onUploaded }: { onUploaded: (bulletin: Bulletin) => void }) {
  const { t } = useI18n();
  const upload = useSubmit((form) => {
    const file = (form.elements.namedItem('file') as HTMLInputElement).files![0];
    if (file.type !== 'application/pdf' && !/\.pdf$/i.test(file.name)) throw new ApiError(t('blNotPdf'), 400);
    if (file.size > MAX_BYTES) throw new ApiError(t('blTooBig'), 413);
    return uploadBulletin(file);
  }, (bulletin, form) => {
    form.reset();
    onUploaded(bulletin);
  });
  const refusal = upload.error instanceof ApiError ? REFUSALS[upload.error.status] : undefined;
  return (
    <form className="card stack" onSubmit={upload.onSubmit}>
      <h2>{t('blUploadTitle')}</h2>
      <Field label={t('blPdfFile')} hint={t('blUpToSize')}>
        <input name="file" type="file" accept="application/pdf,.pdf" required disabled={upload.busy} />
      </Field>
      {refusal ? <p className="error" role="alert">{t(refusal)}</p> : <ErrorBox error={upload.error} />}
      <button className="btn" disabled={upload.busy}>{t(upload.busy ? 'blUploading' : 'blUpload')}</button>
    </form>
  );
}
