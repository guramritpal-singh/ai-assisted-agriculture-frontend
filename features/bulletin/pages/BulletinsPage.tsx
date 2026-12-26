'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Suspense } from 'react';
import { ErrorBox, Loading } from '@/common/components/ui';
import { useLoad } from '@/common/hooks/useLoad';
import { useI18n } from '@/common/i18n/i18n';
import { timeInPunjab } from '@/common/lib/dates';
import { StaffOnly } from '@/features/expert-desk/components/StaffOnly';
import { HelpTip } from '@/features/help/components/HelpTip';
import { useAccount } from '@/features/account/components/AccountProvider';
import { bulletinsPath } from '../api/bulletinApi';
import { BulletinReview } from '../components/BulletinReview';
import { BulletinStatusChip } from '../components/BulletinStatusChip';
import { BulletinUploadForm } from '../components/BulletinUploadForm';
import { FarmerBulletins } from '../components/FarmerBulletins';
import { useExtractionPoll } from '../components/useExtractionPoll';
import type { BulletinSummary } from '../model/types';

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

// Without ?id= the upload form and the list; with it, that one bulletin and the way back.
function Bulletins() {
  const { t } = useI18n();
  const router = useRouter();
  const id = useSearchParams().get('id');
  const open = (next: BulletinSummary['id']) => router.push(`/bulletins?id=${encodeURIComponent(next)}`);
  return (
    <div className="stack-lg">
      {id ? (
        <>
          <div className="row between">
            <Link href="/bulletins" className="link">← {t('blAll')}</Link>
            <HelpTip id="expert-bulletin-review" />
          </div>
          <BulletinReview key={id} id={id} onDeleted={() => router.replace('/bulletins')} />
        </>
      ) : (
        <>
          <div className="stack">
            <h1>{t('blTitle')} <HelpTip id="expert-bulletin" /></h1>
            <p className="muted">{t('blIntro')}</p>
          </div>
          <BulletinUploadForm onUploaded={(b) => open(b.id)} />
          <BulletinList />
        </>
      )}
    </div>
  );
}

function BulletinList() {
  const { t, dateWithYear } = useI18n();
  const list = useLoad<BulletinSummary[]>(bulletinsPath, { keepDataOnError: true });
  useExtractionPoll(!!list.data?.some((b) => b.status === 'extracting'), list.reload);
  if (!list.data) return list.error ? <ErrorBox error={list.error} retry={list.reload} /> : <Loading />;
  if (list.data.length === 0) return <p className="muted">{t('blNone')}</p>;
  return (
    <div className="stack">
    <ErrorBox error={list.error} retry={list.reload} />
    <ul className="edition-list">
      {list.data.map((b) => (
        <li key={b.id} className="stack-sm">
          <Link href={`/bulletins?id=${encodeURIComponent(b.id)}`} className="card edition-item">
            <span className="row between">
              <strong>{b.issueDate ? t('blBulletinOf', { date: dateWithYear(b.issueDate) }) : b.fileName}</strong>
              <BulletinStatusChip status={b.status} />
            </span>
            {b.issueDate && <small className="muted">{b.fileName}</small>}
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
        </li>
      ))}
    </ul>
    </div>
  );
}
