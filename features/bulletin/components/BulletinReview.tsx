'use client';

import { useCallback, useState } from 'react';
import { ApiError } from '@/common/api/client';
import { ErrorBox, Loading, useSubmit } from '@/common/components/ui';
import { useLoad } from '@/common/hooks/useLoad';
import { useI18n } from '@/common/i18n/i18n';
import { addDays, todayInPunjab } from '@/common/lib/dates';
import { cropsPath } from '@/features/crop/api/cropApi';
import type { Crop } from '@/features/crop/model/types';
import {
  bulletinFileUrl, bulletinPath, deleteBulletin, publishBulletin, retryBulletin, setBulletinValidUntil,
  translateBulletin, withdrawBulletin,
} from '../api/bulletinApi';
import {
  archiveReason, isPunjabiMissing, isTaskTitleMissing, isTooLong, isUnchecked, VALID_DAYS_MAX, type Bulletin,
  type BulletinItem, type Id,
} from '../model/types';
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
  // The date typed and not yet saved.
  const [until, setUntil] = useState<string>();
  const saveUntil = useSubmit(() => setBulletinValidUntil(id, until!), (next) => {
    bulletin.setData(next);
    setUntil(undefined);
  });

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
  const untilUnsaved = until !== undefined && until !== (b.validUntil ?? '');
  const waiting = locked || unsettled.length > 0 || untilUnsaved || saveUntil.busy;
  const today = todayInPunjab();
  const noUntil = !b.validUntil || b.validUntil < today;
  const unchecked = items.filter(isUnchecked).length;
  const tooLong = items.filter(isTooLong).length;
  const noPunjabi = items.filter(isPunjabiMissing).length;
  const noTaskTitle = items.filter(isTaskTitleMissing).length;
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
    const date = b.validUntil ? dateWithYear(b.validUntil) : '';
    if (window.confirm(t('blPublishConfirm', { date }))) act('publish', () => publishBulletin(id));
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
        <div className="row">
          <BulletinStatusChip status={b.status} />
          {(editable || failedRead) && (
            <button type="button" className="btn ghost" disabled={editable ? locked : !!busy} onClick={remove}>{t('blDelete')}</button>
          )}
        </div>
      </header>
      <ErrorBox error={bulletin.error} retry={bulletin.reload} />
      {b.status === 'extracting' && <p className="notice" role="status">{t('blReading')}</p>}
      {failedRead && <p className="notice notice-bad" role="alert">{b.error || t('blReadFailed')}</p>}
      {!failedRead && b.error && <p className="notice notice-bad">{b.error}</p>}
      {b.archived && (
        <p className="notice" role="status">
          {archiveReason(b, today) === 'expired' ? t('blExpiredOn', { date: dateWithYear(b.validUntil!) })
            : t(archiveReason(b, today) === 'withdrawn' ? 'blWasWithdrawn' : 'blReplaced')}
        </p>
      )}
      {unread ? null : editable ? (
        <form onSubmit={saveUntil.onSubmit} className="stack-sm">
          <div className="row">
            <label className="field">
              <span className="field-label">{t('blValidUntilField')}</span>
              <input type="date" required value={until ?? b.validUntil ?? ''} disabled={locked}
                     min={b.issueDate ?? undefined} max={b.issueDate ? addDays(b.issueDate, VALID_DAYS_MAX) : undefined}
                     onChange={(e) => setUntil(e.target.value)} />
            </label>
            <button className="btn" disabled={!untilUnsaved || !until || locked || saveUntil.busy}>{t('save')}</button>
          </div>
          {untilUnsaved && <small className="muted" role="status">{t('blUnsaved')}</small>}
          <ErrorBox error={saveUntil.error} />
        </form>
      ) : b.validUntil && <p>{t('blValidUntil', { date: dateWithYear(b.validUntil) })}</p>}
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
                                 validUntil={b.validUntil} locked={locked} onUnsettled={onUnsettled}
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
        {editable && (unsettled.length > 0 || untilUnsaved) && <p className="notice" role="status">{t('blSaveFirst')}</p>}
        {editable && noUntil && <p className="notice" role="status">{t('blNoValidUntilHint')}</p>}
        {translating && <p className="notice" role="status">{t('blTranslatingWait')}</p>}
        {editable && unchecked > 0 && <p className="notice" role="status">{t('blUncheckedHint', { n: unchecked })}</p>}
        {editable && tooLong > 0 && <p className="notice" role="status">{t('blTooLongHint', { n: tooLong })}</p>}
        {editable && noPunjabi > 0 && <p className="notice" role="status">{t('blNoPunjabiHint', { n: noPunjabi })}</p>}
        {editable && noTaskTitle > 0 && <p className="notice" role="status">{t('blNoTaskTitleHint', { n: noTaskTitle })}</p>}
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
              <button type="button" className="btn" disabled={waiting || noUntil || unchecked > 0 || tooLong > 0 || noPunjabi > 0 || noTaskTitle > 0} onClick={publish}>{t('publish')}</button>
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
