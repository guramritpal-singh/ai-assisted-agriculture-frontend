'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useLoad } from '@/common/hooks/useLoad';
import { useI18n } from '@/common/i18n/i18n';
import { todayInPunjab } from '@/common/lib/dates';
import { activity } from '../model/sessions';
import { seasonSuffix } from '../model/editionNames';
import type { EditionSummary, IngestJob, SessionUser } from '../model/types';
import { listEditions, listJobs, sessionUsersPath } from '../api/adminApi';
import { AdminGate } from '../components/AdminGate';
import { HelpTip } from '@/features/help/components/HelpTip';

/** Admin: the state of the booklets and the crop calendar at a glance, and what is waiting on the admin. */
export default function OverviewAdminPage() {
  return (
    <AdminGate title="Overview" needsLibrary={false} intro="Booklets, what they say, and the PAU editions farmers' dates come from.">
      <Overview />
    </AdminGate>
  );
}

function Overview() {
  const [jobs, setJobs] = useState<IngestJob[] | null>();
  const [editions, setEditions] = useState<EditionSummary[] | null>();
  const { t } = useI18n();
  const people = useLoad<SessionUser[]>(sessionUsersPath);
  useEffect(() => {
    listJobs().then(setJobs).catch(() => setJobs(null));
    listEditions().then(setEditions).catch(() => setEditions(null));
  }, []);

  const reading = jobs?.filter((j) => j.status === 'queued' || j.status === 'running').length ?? 0;
  const failedJobs = jobs?.filter((j) => j.status === 'failed') ?? [];
  const live = editions?.filter((e) => e.status === 'live') ?? [];
  const toReview = editions?.filter((e) => e.status === 'draft' && e.draftingState !== 'running' && e.draftingState !== 'failed') ?? [];
  const drafting = editions?.filter((e) => e.draftingState === 'running') ?? [];
  const failedDrafts = editions?.filter((e) => e.status === 'draft' && e.draftingState === 'failed') ?? [];
  const unchecked = live.filter((e) => e.sourceDocId === null);

  const attention = [
    ...failedJobs.map((j) => ({ key: 'j' + j.id, href: '/admin/uploads', text: `Reading "${j.title}" stopped. Resume it.` })),
    ...toReview.map((e) => ({ key: 'r' + e.id, href: `/admin/editions?id=${e.id}`, text: `${cap(e.cropCode)}${seasonSuffix(e, editions ?? [])} ${e.season} is drafted and waiting for your review.` })),
    ...failedDrafts.map((e) => ({ key: 'f' + e.id, href: `/admin/editions?id=${e.id}`, text: `Drafting ${cap(e.cropCode)}${seasonSuffix(e, editions ?? [])} ${e.season} failed.` })),
    ...unchecked.map((e) => ({ key: 'u' + e.id, href: '/admin/editions', text: `${cap(e.cropCode)}${seasonSuffix(e, editions ?? [])}'s live edition, ${e.season}, was not drafted from a PAU booklet. Draft one from a booklet.` })),
  ];

  return (
    <div className="stack-lg">
      <div className="admin-cards">
        <Link href="/admin/uploads" className="card admin-card">
          <span className="muted">Uploads</span>
          <strong>{jobs === undefined ? '…' : jobs === null ? 'Unavailable' : jobs.length}</strong>
          <small>{jobs ? `${reading} reading now · ${failedJobs.length} stopped` : 'PDFs in the document library'}</small>
        </Link>
        <Link href="/admin/knowledge" className="card admin-card">
          <span className="muted">Knowledge base</span>
          <strong>{jobs ? jobs.reduce((n, j) => n + j.sectionCount, 0) : '…'}</strong>
          <small>{jobs ? `sections · ${plural(jobs.filter((j) => j.searchable && j.status === 'done').length, 'booklet')} searched` : 'sections'}</small>
        </Link>
        <Link href="/admin/editions" className="card admin-card">
          <span className="muted">PAU editions</span>
          <strong>{editions === undefined ? '…' : editions === null ? 'Unavailable' : live.map((e) => e.season).join(', ') || 'None live'}</strong>
          <small>{editions ? `${toReview.length} to review · ${drafting.length} drafting` : 'live edition per crop'}</small>
        </Link>
        <Link href="/admin/sessions" className="card admin-card">
          <span className="muted">{t('navSessions')}</span>
          <strong>{people.data ? activity(people.data, todayInPunjab()).today : people.error ? t('sessionsUnavailable') : '…'}</strong>
          <small>{t('sessionsCardHint')}</small>
        </Link>
      </div>

      <section className="stack">
        <h2>Needs attention <HelpTip id="admin-attention" /></h2>
        {jobs === undefined || editions === undefined ? <p className="muted">Checking…</p>
          : attention.length === 0 ? <p className="muted">Nothing waiting on you.</p> : (
            <ul className="admin-todo">
              {attention.map((a) => <li key={a.key}><Link href={a.href}>{a.text}</Link></li>)}
            </ul>
          )}
      </section>
    </div>
  );
}

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`;
