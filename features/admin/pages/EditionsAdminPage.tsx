'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { ApiError, api } from '@/common/api/client';
import type { Crop } from '@/features/crop/model/types';
import type { IngestJob } from '../model/types';
import { copyEdition, draftEdition, listJobs } from '../api/adminApi';
import { AdminGate } from '../components/AdminGate';
import { EditionReview } from '@/features/crop-cycle-editions/components/EditionReview';
import { HelpTip } from '@/features/help/components/HelpTip';

const message = (e: unknown) => (e instanceof ApiError ? e.message : String(e));

/**
 * Admin: PAU editions. Each season PAU publishes new days for each crop. Claude drafts a new edition from an uploaded
 * booklet; the admin reviews it beside the live edition, corrects what is wrong and publishes it. Crop records keep
 * the edition they started under. Experts review and publish the same editions under Update crop cycle.
 */
export default function EditionsAdminPage() {
  return (
    <AdminGate title="PAU editions" needsLibrary={false}
               intro="Each season's days for each crop. Draft a new edition from a booklet, review it beside the live one, then publish it. Crops already sown keep their edition's days.">
      <EditionReview basePath="/admin/editions" knowledge
                     top={({ refresh, open }) => (
                       <div className="edition-tools">
                         <DraftForm onDrafted={(id) => { refresh(); open(id); }} />
                         <CopyForm onDrafted={(id) => { refresh(); open(id); }} />
                       </div>
                     )} />
    </AdminGate>
  );
}

function DraftForm({ onDrafted }: { onDrafted: (id: number) => void }) {
  const [crops, setCrops] = useState<Crop[]>();
  const [jobs, setJobs] = useState<IngestJob[]>();
  const [cropCode, setCropCode] = useState('');
  const [documentId, setDocumentId] = useState('');
  const [season, setSeason] = useState('');
  const [title, setTitle] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();
  useEffect(() => {
    api<Crop[]>('/crops').then((c) => { setCrops(c); setCropCode((now) => now || c[0]?.code || ''); }).catch((e) => setError(message(e)));
    listJobs().then((j) => setJobs(j.filter((x) => x.status === 'done'))).catch(() => setJobs([]));
  }, []);
  const pickBooklet = (id: string) => {
    setDocumentId(id);
    const job = jobs?.find((j) => j.id === id);
    if (job && !title) setTitle(job.title);
    const found = job?.title.match(/(Rabi|Kharif)\s*\d{4}(-\d{2,4})?/i);
    if (found && !season) setSeason(found[0]);
  };
  const submit = async () => {
    setBusy(true);
    setError(undefined);
    try {
      const d = await draftEdition({ cropCode, documentId, season, title });
      setSeason('');
      setTitle('');
      onDrafted(d.edition.id);
    } catch (e) {
      setError(message(e));
    } finally {
      setBusy(false);
    }
  };
  return (
    <form className="card stack" onSubmit={(e) => { e.preventDefault(); submit(); }}>
      <h2>Draft a new edition <HelpTip id="admin-draft" /></h2>
      <p className="muted">
        Claude reads the crop&apos;s sections of the booklet and proposes every stage&apos;s and task&apos;s days, with the page
        they come from. Nothing reaches farmers until you publish it. Drafting takes a few minutes.
      </p>
      <div className="edition-form">
        <label className="field">
          <span>Crop<HelpTip id="admin-crop" /></span>
          <select value={cropCode} onChange={(e) => setCropCode(e.target.value)} required>
            {crops?.map((c) => <option key={c.code} value={c.code}>{c.nameEn}</option>)}
          </select>
        </label>
        <label className="field">
          <span>Booklet <small>· a finished upload</small><HelpTip id="admin-booklet" /></span>
          <select value={documentId} onChange={(e) => pickBooklet(e.target.value)} required>
            <option value="">Choose…</option>
            {jobs?.map((j) => <option key={j.id} value={j.id}>{j.title}</option>)}
          </select>
        </label>
        <label className="field">
          <span>Season<HelpTip id="admin-season" /></span>
          <input value={season} onChange={(e) => setSeason(e.target.value)} placeholder="Rabi 2025-26" maxLength={60} required />
        </label>
        <label className="field">
          <span>Title <small>· shown as the source of each task</small><HelpTip id="admin-title" /></span>
          <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="PAU Package of Practices, Rabi 2025-26" maxLength={300} />
        </label>
      </div>
      {jobs && jobs.length === 0 && <p className="muted">No booklet has finished reading yet. Add one under <Link href="/admin/uploads">Uploads</Link>.</p>}
      {error && <p className="error" role="alert">{error}</p>}
      <button className="btn" disabled={busy || !documentId}>{busy ? 'Starting…' : 'Draft with Claude'}</button>
    </form>
  );
}

/** Starts a draft by copying the live edition, with no booklet: the admin then edits any stage, task, advice or variety by hand. */
function CopyForm({ onDrafted }: { onDrafted: (id: number) => void }) {
  const [crops, setCrops] = useState<Crop[]>();
  const [cropCode, setCropCode] = useState('');
  const [season, setSeason] = useState('');
  const [title, setTitle] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();
  useEffect(() => {
    api<Crop[]>('/crops').then((c) => { setCrops(c); setCropCode((now) => now || c[0]?.code || ''); }).catch((e) => setError(message(e)));
  }, []);
  const submit = async () => {
    setBusy(true);
    setError(undefined);
    try {
      const d = await copyEdition({ cropCode, season, title });
      setSeason('');
      setTitle('');
      onDrafted(d.edition.id);
    } catch (e) {
      setError(message(e));
    } finally {
      setBusy(false);
    }
  };
  return (
    <form className="card stack" onSubmit={(e) => { e.preventDefault(); submit(); }}>
      <h2>New edition by hand</h2>
      <p className="muted">
        Copies the live edition&apos;s stages, tasks, advice and varieties into a draft. Edit what has changed, then publish it.
        Nothing reaches farmers until you do.
      </p>
      <div className="edition-form">
        <label className="field">
          <span>Crop</span>
          <select value={cropCode} onChange={(e) => setCropCode(e.target.value)} required>
            {crops?.map((c) => <option key={c.code} value={c.code}>{c.nameEn}</option>)}
          </select>
        </label>
        <label className="field">
          <span>Season</span>
          <input value={season} onChange={(e) => setSeason(e.target.value)} placeholder="Rabi 2026-27" maxLength={60} required />
        </label>
        <label className="field">
          <span>Title <small>· optional</small></span>
          <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="PAU Package of Practices, Rabi 2026-27" maxLength={300} />
        </label>
      </div>
      {error && <p className="error" role="alert">{error}</p>}
      <button className="btn" disabled={busy || !cropCode || !season.trim()}>{busy ? 'Copying…' : 'Copy the live edition'}</button>
    </form>
  );
}
