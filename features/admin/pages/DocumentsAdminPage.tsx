'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { ApiError } from '@/common/api/client';
import type { IngestJob } from '../model/types';
import { listJobs, pauseJob, resumeJob, setSearchable, uploadPdf } from '../api/adminApi';
import { AdminGate } from '../components/AdminGate';
import { HelpTip } from '@/features/help/components/HelpTip';

const MAX_BYTES = 60 * 1024 * 1024;
const busyStatuses: IngestJob['status'][] = ['queued', 'running'];

/**
 * Admin: upload PDFs into the document library and follow the jobs that read them. A job first splits the PDF into
 * sections under its headings, then stores them a few at a time; when one fails or is paused, Resume carries on from
 * the first section not yet stored. English only, and not linked from the farmers' app.
 */
export default function DocumentsAdminPage() {
  return <AdminGate title="Uploads" intro="PAU booklets in the document library, and the jobs that read them."><Library /></AdminGate>;
}

function Library() {
  const [jobs, setJobs] = useState<IngestJob[]>();
  const [loadError, setLoadError] = useState<string>();
  const [actionError, setActionError] = useState<string>();
  const refresh = useCallback(() => listJobs().then((j) => { setJobs(j); setLoadError(undefined); })
    .catch((e) => setLoadError(e instanceof ApiError ? e.message : String(e))), []);

  useEffect(() => { refresh(); }, [refresh]);
  // While a job is queued or running, check on it every two seconds.
  const working = jobs?.some((j) => busyStatuses.includes(j.status));
  useEffect(() => {
    if (!working) return;
    const timer = setInterval(refresh, 2000);
    return () => clearInterval(timer);
  }, [working, refresh]);

  const act = (action: (id: string) => Promise<IngestJob>, id: string) => {
    setActionError(undefined);
    action(id).then(refresh).catch((e) => setActionError(e instanceof ApiError ? e.message : String(e)));
  };

  return (
    <>
      <UploadForm onUploaded={refresh} />
      <section className="stack">
        <div className="row between">
          <h2>Uploads <HelpTip id="admin-reading" /></h2>
          <button type="button" className="btn ghost" onClick={refresh}>Refresh</button>
        </div>
        {loadError && <p className="error" role="alert">{loadError}</p>}
        {actionError && <p className="error" role="alert">{actionError}</p>}
        {jobs?.length === 0 && <p className="muted">Nothing uploaded yet.</p>}
        <ul className="stack">
          {jobs?.map((job) => (
            <JobCard key={job.id} job={job} onResume={() => act(resumeJob, job.id)} onPause={() => act(pauseJob, job.id)}
                     onSearchable={(on) => act((id) => setSearchable(id, on), job.id)} />
          ))}
        </ul>
      </section>
    </>
  );
}

function UploadForm({ onUploaded }: { onUploaded: () => void }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();
  const fileInput = useRef<HTMLInputElement>(null);

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const file = fileInput.current?.files?.[0];
    if (!file) return;
    if (file.size > MAX_BYTES) { setError('That file is over 60 MB.'); return; }
    setBusy(true);
    setError(undefined);
    try {
      await uploadPdf(file, (new FormData(form).get('title') as string ?? '').trim());
      form.reset();
      onUploaded();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : String(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <form className="card stack upload-form" onSubmit={submit}>
      <h2>Upload a PDF <HelpTip id="admin-upload" /></h2>
      <p className="muted">
        The PDF is split into sections under its headings (crop › part › topic), then stored a few sections at a time
        as searchable passages. If storing stops part-way, Resume carries on from where it stopped.
      </p>
      <label className="field">
        <span>Title <small className="muted">· optional, e.g. PAU Package of Practices, Rabi 2025-26</small><HelpTip id="admin-title" /></span>
        <input name="title" maxLength={300} />
      </label>
      <label className="field">
        <span>PDF file <small className="muted">· up to 60 MB</small><HelpTip id="admin-pdf" /></span>
        <input ref={fileInput} type="file" accept="application/pdf,.pdf" required />
      </label>
      {error && <p className="error" role="alert">{error}</p>}
      <button className="btn" disabled={busy}>{busy ? 'Uploading…' : 'Upload'}</button>
    </form>
  );
}

function JobCard({ job, onResume, onPause, onSearchable }: {
  job: IngestJob; onResume: () => void; onPause: () => void; onSearchable: (on: boolean) => void;
}) {
  const percent = job.pageCount ? Math.round((job.pagesDone / job.pageCount) * 100) : 0;
  return (
    <li className={`card stack job job-${job.status}`}>
      <div className="row between">
        <div>
          <strong>{job.title}</strong>
          <p className="muted">{job.filename} · {(job.sizeBytes / 1024 / 1024).toFixed(1)} MB · uploaded {when(job.createdAt)}</p>
        </div>
        <span className="row">
          {!job.searchable && <span className="chip chip-job-paused">not in search</span>}
          <span className={`chip chip-job-${job.status}`}>{job.status}</span>
          <HelpTip id="admin-job-status" />
        </span>
      </div>
      <div className="progress" role="progressbar" aria-valuemin={0} aria-valuemax={job.pageCount} aria-valuenow={job.pagesDone}
           aria-label={`${job.pagesDone} of ${job.pageCount} pages stored`}>
        <span style={{ width: `${percent}%` }} />
      </div>
      <p className="muted">
        {job.pagesDone} of {job.pageCount} pages stored ({percent}%)
        {job.sectionCount > 0 && <> · {job.sectionCount} sections</>} · {job.chunkCount} passages
        {job.status === 'done' && job.finishedAt && ` · finished ${when(job.finishedAt)}`}
        {busyStatuses.includes(job.status) && ` · updated ${when(job.updatedAt)}`}
      </p>
      {job.error && <p className="error">{job.error}</p>}
      {job.sectionCount > 0 && <p><Link className="link" href={`/admin/knowledge?doc=${job.id}`}>See its sections</Link></p>}
      <div className="row">
        {(job.status === 'failed' || job.status === 'paused') && (
          <button type="button" className="btn" onClick={onResume}>Resume from page {job.pagesDone + 1}</button>
        )}
        {busyStatuses.includes(job.status) && <button type="button" className="btn ghost" onClick={onPause}>Pause</button>}
        <label className="row in-search">
          <input type="checkbox" checked={job.searchable} onChange={(e) => onSearchable(e.target.checked)} />
          In search <small className="muted">· untick for an old edition</small><HelpTip id="admin-in-search-word" />
        </label>
      </div>
    </li>
  );
}

const when = (iso: string) => new Date(iso).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' });
