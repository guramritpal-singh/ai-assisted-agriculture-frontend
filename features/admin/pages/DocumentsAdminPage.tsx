'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { ApiError } from '@/common/api/client';
import type { AdminStatus, IngestJob } from '../model/types';
import { adminStatus, adminToken, listJobs, pauseJob, resumeJob, setAdminToken, uploadPdf } from '../api/adminApi';

const MAX_BYTES = 60 * 1024 * 1024;
const busyStatuses: IngestJob['status'][] = ['queued', 'running'];

/**
 * Admin: upload PDFs into the document library and follow the jobs that read them. A job saves its place after every
 * few pages; when one fails or is paused, Resume carries on from the first page not yet stored. English only, and not
 * linked from the farmers' app.
 */
export default function DocumentsAdminPage() {
  const [status, setStatus] = useState<AdminStatus>();
  const [signInError, setSignInError] = useState<string>();
  const [checked, setChecked] = useState(false);

  const signIn = useCallback(async (token: string) => {
    setAdminToken(token);
    try {
      setStatus(await adminStatus());
      setSignInError(undefined);
    } catch (e) {
      setAdminToken('');
      setStatus(undefined);
      setSignInError(e instanceof ApiError ? e.message : String(e));
    }
  }, []);

  // A token kept from earlier in this tab signs in straight away.
  useEffect(() => {
    const kept = adminToken();
    (kept ? signIn(kept) : Promise.resolve()).finally(() => setChecked(true));
  }, [signIn]);

  return (
    <div className="stack-lg admin-page">
      <header className="row between">
        <h1>Document library</h1>
        {status && <button type="button" className="link" onClick={() => { setAdminToken(''); setStatus(undefined); }}>Sign out</button>}
      </header>
      {!checked ? null : !status ? (
        <SignIn onSignIn={signIn} error={signInError} />
      ) : !status.documentLibrary ? (
        <p className="notice">
          The document library is not set up on this server. Set <code>agri.docs.db-url</code> (Postgres with pgvector)
          and an embeddings service, then restart the backend.
        </p>
      ) : (
        <Library />
      )}
    </div>
  );
}

function SignIn({ onSignIn, error }: { onSignIn: (token: string) => void; error?: string }) {
  const [token, setToken] = useState('');
  return (
    <form className="card stack" onSubmit={(e) => { e.preventDefault(); onSignIn(token.trim()); }}>
      <label className="field">
        <span>Admin token</span>
        <input type="password" value={token} onChange={(e) => setToken(e.target.value)} autoComplete="off" required autoFocus />
      </label>
      {error && <p className="error" role="alert">{error}</p>}
      <button className="btn">Sign in</button>
    </form>
  );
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
          <h2>Uploads</h2>
          <button type="button" className="btn ghost" onClick={refresh}>Refresh</button>
        </div>
        {loadError && <p className="error" role="alert">{loadError}</p>}
        {actionError && <p className="error" role="alert">{actionError}</p>}
        {jobs?.length === 0 && <p className="muted">Nothing uploaded yet.</p>}
        <ul className="stack">
          {jobs?.map((job) => <JobCard key={job.id} job={job} onResume={() => act(resumeJob, job.id)} onPause={() => act(pauseJob, job.id)} />)}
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
    <form className="card stack" onSubmit={submit}>
      <h2>Upload a PDF</h2>
      <p className="muted">
        The PDF is read a few pages at a time into searchable passages. If reading stops part-way, Resume carries on
        from the page where it stopped.
      </p>
      <label className="field">
        <span>Title <small className="muted">· optional, e.g. PAU Package of Practices, Rabi 2025-26</small></span>
        <input name="title" maxLength={300} />
      </label>
      <label className="field">
        <span>PDF file <small className="muted">· up to 60 MB</small></span>
        <input ref={fileInput} type="file" accept="application/pdf,.pdf" required />
      </label>
      {error && <p className="error" role="alert">{error}</p>}
      <button className="btn" disabled={busy}>{busy ? 'Uploading…' : 'Upload'}</button>
    </form>
  );
}

function JobCard({ job, onResume, onPause }: { job: IngestJob; onResume: () => void; onPause: () => void }) {
  const percent = job.pageCount ? Math.round((job.pagesDone / job.pageCount) * 100) : 0;
  return (
    <li className={`card stack job job-${job.status}`}>
      <div className="row between">
        <div>
          <strong>{job.title}</strong>
          <p className="muted">{job.filename} · {(job.sizeBytes / 1024 / 1024).toFixed(1)} MB · uploaded {when(job.createdAt)}</p>
        </div>
        <span className={`chip chip-job-${job.status}`}>{job.status}</span>
      </div>
      <div className="progress" role="progressbar" aria-valuemin={0} aria-valuemax={job.pageCount} aria-valuenow={job.pagesDone}
           aria-label={`${job.pagesDone} of ${job.pageCount} pages stored`}>
        <span style={{ width: `${percent}%` }} />
      </div>
      <p className="muted">
        {job.pagesDone} of {job.pageCount} pages stored ({percent}%) · {job.chunkCount} passages
        {job.status === 'done' && job.finishedAt && ` · finished ${when(job.finishedAt)}`}
        {busyStatuses.includes(job.status) && ` · updated ${when(job.updatedAt)}`}
      </p>
      {job.error && <p className="error">{job.error}</p>}
      <div className="row">
        {(job.status === 'failed' || job.status === 'paused') && (
          <button type="button" className="btn" onClick={onResume}>Resume from page {job.pagesDone + 1}</button>
        )}
        {busyStatuses.includes(job.status) && <button type="button" className="btn ghost" onClick={onPause}>Pause</button>}
      </div>
    </li>
  );
}

const when = (iso: string) => new Date(iso).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' });
