'use client';

import Link from 'next/link';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useState } from 'react';
import { ErrorBox, Loading } from '@/common/components/ui';
import { useLoad } from '@/common/hooks/useLoad';
import { useI18n } from '@/common/i18n/i18n';
import { timeInPunjab, todayInPunjab } from '@/common/lib/dates';
import { StaffOnly } from '@/features/expert-desk/components/StaffOnly';
import { HelpTip } from '@/features/help/components/HelpTip';
import { useAccount } from '@/features/account/components/AccountProvider';
import { bulletinsPath, deleteBulletin } from '../api/bulletinApi';
import { BulletinReview } from '../components/BulletinReview';
import { BulletinStatusChip } from '../components/BulletinStatusChip';
import { BulletinUploadForm } from '../components/BulletinUploadForm';
import { FarmerBulletins } from '../components/FarmerBulletins';
import { useExtractionPoll } from '../components/useExtractionPoll';
import { archiveReason, type BulletinSummary } from '../model/types';

/**
 * Farmers read the published points. Experts and admins upload PAU's weekly weather bulletin, check what was read from
 * it, and publish it.
 */
export default function BulletinsPage() {
  const { account } = useAccount();
  if (!account) return null;
  if (account.role === 'farmer') return <FarmerBulletins />;
  return <StaffOnly><Suspense><Bulletins /></Suspense></StaffOnly>;
}

/**
 * Without ?id= the upload form and the list; with it, that one bulletin and the way back. It links within the page it is
 * on, so it also serves inside the admin frame, which has the title already (framed).
 */
export function Bulletins({ framed }: { framed?: boolean }) {
  const { t } = useI18n();
  const router = useRouter();
  const base = usePathname();
  const id = useSearchParams().get('id');
  const open = (next: BulletinSummary['id']) => router.push(`${base}?id=${encodeURIComponent(next)}`);
  return (
    <div className="stack-lg">
      {id ? (
        <>
          <div className="row between">
            <Link href={base} className="link">← {t('blAll')}</Link>
            <HelpTip id="expert-bulletin-review" />
          </div>
          <BulletinReview key={id} id={id} onDeleted={() => router.replace(base)} />
        </>
      ) : (
        <>
          {!framed && (
            <div className="stack">
              <h1>{t('blTitle')} <HelpTip id="expert-bulletin" /></h1>
              <p className="muted">{t('blIntro')}</p>
            </div>
          )}
          <BulletinUploadForm onUploaded={(b) => open(b.id)} />
          <BulletinList />
        </>
      )}
    </div>
  );
}

// Current: still being worked on, or the one farmers see. Archive: the rest, newest first.
function BulletinList() {
  const { t, dateWithYear } = useI18n();
  const base = usePathname();
  const [tab, setTab] = useState<'current' | 'archive'>('current');
  const list = useLoad<BulletinSummary[]>(bulletinsPath, { keepDataOnError: true });
  useExtractionPoll(!!list.data?.some((b) => b.status === 'extracting'), list.reload);
  const [deleting, setDeleting] = useState<string>();
  const [deleteError, setDeleteError] = useState<unknown>();
  // Only a bulletin no farmer has seen can be deleted: a draft, or one that could not be read.
  const remove = async (b: BulletinSummary) => {
    if (!window.confirm(t('blDeleteConfirm'))) return;
    setDeleting(b.id);
    setDeleteError(undefined);
    try {
      await deleteBulletin(b.id);
    } catch (e) {
      setDeleteError(e);
    } finally {
      setDeleting(undefined);
      list.reload();
    }
  };
  if (!list.data) return list.error ? <ErrorBox error={list.error} retry={list.reload} /> : <Loading />;
  if (list.data.length === 0) return <p className="muted">{t('blNone')}</p>;
  const today = todayInPunjab();
  const newest = (b: BulletinSummary) => `${b.issueDate ?? ''} ${b.uploadedAt}`;
  const shown = tab === 'current'
    ? list.data.filter((b) => !b.archived)
    : list.data.filter((b) => b.archived).sort((x, y) => newest(y).localeCompare(newest(x)));
  const reason = (b: BulletinSummary) => {
    const why = archiveReason(b, today);
    if (why === 'withdrawn') return t('blWasWithdrawn');
    return why === 'expired' ? t('blExpiredOn', { date: dateWithYear(b.validUntil!) }) : t('blReplaced');
  };
  return (
    <div className="stack">
    <ErrorBox error={list.error} retry={list.reload} />
    <ErrorBox error={deleteError} />
    <div className="tabs" role="tablist">
      {([['current', t('blTabCurrent')], ['archive', t('blTabArchive')]] as const).map(([key, label]) => (
        <button key={key} type="button" role="tab" aria-selected={tab === key} className={tab === key ? 'on' : undefined}
                onClick={() => setTab(key)}>{label}</button>
      ))}
    </div>
    {shown.length === 0 && <p className="muted">{t(tab === 'current' ? 'blNoneCurrent' : 'blNoneArchived')}</p>}
    <ul className="edition-list">
      {shown.map((b) => (
        <li key={b.id} className="stack-sm">
          <Link href={`${base}?id=${encodeURIComponent(b.id)}`} className="card edition-item">
            <span className="row between">
              <strong>{b.issueDate ? t('blBulletinOf', { date: dateWithYear(b.issueDate) }) : b.fileName}</strong>
              <BulletinStatusChip status={b.status} />
            </span>
            {b.issueDate && <small className="muted">{b.fileName}</small>}
            {b.archived && <small><strong>{reason(b)}</strong></small>}
            {b.validUntil && <small className="muted">{t('blValidUntil', { date: dateWithYear(b.validUntil) })}</small>}
            {b.status !== 'extracting' && b.status !== 'failed' && (
              <small className="muted">
                {t('blCounts', { kept: b.kept, dropped: b.dropped })}
                {b.unverified > 0 && <> · <span className="chip chip-warning">{t('blUnverified', { n: b.unverified })}</span></>}
              </small>
            )}
            <small className="muted">
              {b.publishedAt
                ? t('blPublishedOn', { date: dateWithYear(timeInPunjab(b.publishedAt).date) })
                : t('blUploadedOn', { date: dateWithYear(timeInPunjab(b.uploadedAt).date) })}
            </small>
          </Link>
          {(b.status === 'draft' || b.status === 'failed') && (
            <div className="row">
              <button type="button" className="btn ghost" disabled={!!deleting} onClick={() => remove(b)}>
                {t('blDelete')}
              </button>
            </div>
          )}
        </li>
      ))}
    </ul>
    </div>
  );
}
