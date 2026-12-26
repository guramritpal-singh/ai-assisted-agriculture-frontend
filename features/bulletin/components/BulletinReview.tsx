'use client';

import { useCallback, useState } from 'react';
import { ApiError } from '@/common/api/client';
import { ErrorBox, Loading } from '@/common/components/ui';
import { useLoad } from '@/common/hooks/useLoad';
import { useI18n } from '@/common/i18n/i18n';
import { cropsPath } from '@/features/crop/api/cropApi';
import type { Crop } from '@/features/crop/model/types';
import {
  bulletinFileUrl, bulletinPath, deleteBulletin, publishBulletin, retryBulletin, translateBulletin, withdrawBulletin,
} from '../api/bulletinApi';
import { isTooLong, isUnchecked, type Bulletin, type BulletinItem, type Id } from '../model/types';
import { BulletinItemRow } from './BulletinItemRow';
import { BulletinStatusChip } from './BulletinStatusChip';
import { useExtractionPoll } from './useExtractionPoll';

/** What publishing will do with the items kept: an 'info' item or one naming no kind of task reaches no task. */
function publishCounts(items: BulletinItem[]) {
  const kept = items.filter((i) => !i.dropped);
  const stored = kept.filter((i) => i.cropCode === 'other').length;
  const notices = kept.filter((i) => i.cropCode !== 'other' && i.effect !== 'info' && i.taskKinds.length > 0).length;
  return { notices, inbox: kept.length - stored - notices, stored };
}

/** One uploaded bulletin: its items, to correct and publish while it is a draft, and to read afterwards. */
export function BulletinReview({ id, onDeleted }: { id: Id; onDeleted: () => void }) {
  const { t, dateWithYear } = useI18n();
  const bulletin = useLoad<Bulletin>(bulletinPath(id), { keepDataOnError: true });
  // The server reads the PDF, and later translates, in the background.
  useExtractionPoll(bulletin.data?.status === 'extracting' || !!bulletin.data?.translating, bulletin.reload);
  const crops = useLoad<Crop[]>(cropsPath);
  const [busy, setBusy] = useState<'translate' | 'publish' | 'retry' | 'withdraw' | 'delete'>();
  const [error, setError] = useState<unknown>();
  const [failed, setFailed] = useState<string>();
  // The rows with changes not yet saved: translating and publishing wait for them.
  const [unsettled, setUnsettled] = useState<Id[]>([]);
  const onUnsettled = useCallback((itemId: Id, is: boolean) => setUnsettled((ids) => {
    if (ids.includes(itemId) === is) return ids;
    return is ? [...ids, itemId] : ids.filter((x) => x !== itemId);
  }), []);

  const b = bulletin.data;
  if (!b) return bulletin.error ? <ErrorBox error={bulletin.error} retry={bulletin.reload} /> : <Loading />;
  const editable = b.status === 'draft';
  const failedRead = b.status === 'failed';
  // Nothing to show until the PDF has been read.
  const unread = failedRead || b.status === 'extracting';
  const items = [...b.items].sort((x, y) => x.position - y.position);
  const counts = publishCounts(items);
  const translating = busy === 'translate' || b.translating;
  // Nothing is changed while a request is out or the server is translating.
  const locked = !!busy || b.translating;
  const waiting = locked || unsettled.length > 0;
  const unchecked = items.filter(isUnchecked).length;
  const tooLong = items.filter(isTooLong).length;
  // Only translating needs the translator.
  const noTranslator = failed === 'translate' && error instanceof ApiError && error.status === 503;

  async function act(what: NonNullable<typeof busy>, run: () => Promise<Bulletin | void>) {
    setBusy(what);
    setError(undefined);
    try {
      const next = await run();
      // A 202 may come without a body: the bulletin is then loaded again.
      if (next) bulletin.setData(next);
      else if (what === 'delete') onDeleted();
      else bulletin.reload();
    } catch (e) {
      setError(e);
      setFailed(what);
    } finally {
      setBusy(undefined);
    }
  }
  const publish = () => {
    if (window.confirm(t('blPublishConfirm'))) act('publish', () => publishBulletin(id));
  };
  const withdraw = () => {
    if (window.confirm(t('blWithdrawConfirm'))) act('withdraw', () => withdrawBulletin(id));
  };
  const remove = () => {
    if (window.confirm(t('blDeleteConfirm'))) act('delete', () => deleteBulletin(id));
  };

  return (
    <section className="card stack-lg">
      <header className="row between">
        <div className="stack-sm">
          <h2>{b.issueDate ? t('blBulletinOf', { date: dateWithYear(b.issueDate) }) : b.fileName}</h2>
          <small className="muted">{b.source} · {b.fileName}</small>
          <a className="link" href={bulletinFileUrl(b.id)} target="_blank" rel="noreferrer">{t('blOpenPdf')}</a>
        </div>
        <BulletinStatusChip status={b.status} />
      </header>
      <ErrorBox error={bulletin.error} retry={bulletin.reload} />
      {b.status === 'extracting' && <p className="notice" role="status">{t('blReading')}</p>}
      {failedRead && <p className="notice notice-bad" role="alert">{b.error || t('blReadFailed')}</p>}
      {!failedRead && b.error && <p className="notice notice-bad">{b.error}</p>}
      {unread ? null : items.length === 0 ? <p className="muted">{t('blNoItems')}</p> : (
        <div className="table-wrap">
          <table className="edition-table bulletin-table">
            <thead>
              <tr>
                <th>{t('blAppliesTo')}</th><th>{t('blTaskKinds')}</th><th>{t('blPauText')}</th><th>{t('blNotice')}</th>
                {editable && <th><span className="sr-only">{t('blActions')}</span></th>}
              </tr>
            </thead>
            <tbody>
              {items.map((item) => (
                <BulletinItemRow key={item.id} bulletinId={b.id} item={item} crops={crops.data ?? []} editable={editable}
                                 locked={locked} onUnsettled={onUnsettled}
                                 onSaved={(next) => bulletin.updateData((now) => ({
                                   ...now, items: now.items.map((i) => (i.id === next.id ? next : i)),
                                 }))} />
              ))}
            </tbody>
          </table>
        </div>
      )}
      <div className="stack">
        {editable && <p><strong>{t('blPublishSummary', counts)}</strong></p>}
        {editable && unsettled.length > 0 && <p className="notice" role="status">{t('blSaveFirst')}</p>}
        {translating && <p className="notice" role="status">{t('blTranslatingWait')}</p>}
        {editable && unchecked > 0 && <p className="notice" role="status">{t('blUncheckedHint', { n: unchecked })}</p>}
        {editable && tooLong > 0 && <p className="notice" role="status">{t('blTooLongHint', { n: tooLong })}</p>}
        {noTranslator
          ? <p className="error" role="alert">{t('translationUnavailable')}</p>
          : <ErrorBox error={error} />}
        {error instanceof ApiError && Object.values(error.fields).map((m) => <p key={m} className="field-error">{m}</p>)}
        <div className="row">
          {editable && (
            <>
              <button type="button" className="btn ghost" disabled={waiting}
                      onClick={() => act('translate', () => translateBulletin(id))}>
                {t(translating ? 'translating' : 'checkTranslation')}
              </button>
              <button type="button" className="btn" disabled={waiting || unchecked > 0 || tooLong > 0} onClick={publish}>{t('publish')}</button>
              <button type="button" className="btn ghost" disabled={locked} onClick={remove}>{t('blDelete')}</button>
            </>
          )}
          {failedRead && (
            <>
              <button type="button" className="btn" disabled={!!busy}
                      onClick={() => act('retry', () => retryBulletin(id))}>{t('blTryAgain')}</button>
              <button type="button" className="btn ghost" disabled={!!busy} onClick={remove}>{t('blDelete')}</button>
            </>
          )}
          {b.status === 'published' && (
            <button type="button" className="btn danger" disabled={!!busy} onClick={withdraw}>{t('blWithdraw')}</button>
          )}
        </div>
      </div>
    </section>
  );
}
