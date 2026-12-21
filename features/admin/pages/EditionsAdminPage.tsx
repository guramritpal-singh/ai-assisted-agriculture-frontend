'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useCallback, useEffect, useState } from 'react';
import { ApiError, api } from '@/common/api/client';
import type { Crop } from '@/features/crop/model/types';
import type { EditionDetail, EditionStage, EditionSummary, EditionTask, IngestJob } from '../model/types';
import {
  changeStage, changeTask, discardEdition, draftEdition, editionDetail, listEditions, listJobs, publishEdition,
} from '../api/adminApi';
import { AdminGate } from '../components/AdminGate';
import { HelpTip } from '@/features/help/components/HelpTip';

const message = (e: unknown) => (e instanceof ApiError ? e.message : String(e));

/**
 * Admin: PAU editions. Each season PAU publishes new days for each crop. Claude drafts a new edition from an uploaded
 * booklet; the admin reviews it beside the live edition, corrects what is wrong and publishes it. Crop records keep
 * the edition they started under.
 */
export default function EditionsAdminPage() {
  return (
    <AdminGate title="PAU editions" needsLibrary={false}
               intro="Each season's days for each crop. Draft a new edition from a booklet, review it beside the live one, then publish it. Crops already sown keep their edition's days.">
      <Suspense><Editions /></Suspense>
    </AdminGate>
  );
}

function Editions() {
  const router = useRouter();
  const params = useSearchParams();
  const selected = params.get('id') ? Number(params.get('id')) : undefined;
  const [editions, setEditions] = useState<EditionSummary[]>();
  const [error, setError] = useState<string>();
  const refresh = useCallback(() => listEditions().then((e) => { setEditions(e); setError(undefined); })
    .catch((e) => setError(message(e))), []);
  useEffect(() => { refresh(); }, [refresh]);
  const open = (id?: number) => router.replace(id ? `/admin/editions?id=${id}` : '/admin/editions');

  return (
    <div className="stack-lg">
      <DraftForm onDrafted={(id) => { refresh(); open(id); }} />
      <section className="stack">
        <h2>Editions <HelpTip id="admin-editions" /></h2>
        {error && <p className="error" role="alert">{error}</p>}
        {!editions ? <p className="muted">Loading…</p> : (
          <div className="edition-list">
            {editions.map((e) => (
              <button key={e.id} type="button" className={`card edition-item${e.id === selected ? ' on' : ''}`} onClick={() => open(e.id)}>
                <span className="row between">
                  <strong>{cap(e.cropCode)} · {e.season}</strong>
                  <StatusBadge edition={e} />
                </span>
                <small className="muted">
                  {e.title ?? 'No title'} · {e.cropRecords} crop record{e.cropRecords === 1 ? '' : 's'}
                  {e.liveSince && e.status === 'live' && ` · live since ${new Date(e.liveSince).toLocaleDateString()}`}
                </small>
              </button>
            ))}
          </div>
        )}
      </section>
      {selected && <Review key={selected} id={selected} onChanged={refresh} onGone={() => { refresh(); open(); }} />}
    </div>
  );
}

function StatusBadge({ edition: e }: { edition: EditionSummary }) {
  if (e.draftingState === 'running') return <span className="badge badge-busy">Claude drafting…</span>;
  if (e.status === 'draft' && e.draftingState === 'failed') return <span className="badge badge-bad">Drafting failed</span>;
  if (e.status === 'draft') return <span className="badge badge-due">To review</span>;
  if (e.status === 'live') return <span className="badge badge-ok">Live</span>;
  return <span className="badge">Retired</span>;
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

function Review({ id, onChanged, onGone }: { id: number; onChanged: () => void; onGone: () => void }) {
  const [detail, setDetail] = useState<EditionDetail>();
  const [error, setError] = useState<string>();
  const load = useCallback(() => editionDetail(id).then((d) => { setDetail(d); setError(undefined); return d; })
    .catch((e) => { setError(message(e)); return undefined; }), [id]);
  useEffect(() => { load(); }, [load]);
  // While Claude is drafting, check every five seconds.
  const running = detail?.edition.draftingState === 'running';
  useEffect(() => {
    if (!running) return;
    const timer = setInterval(() => load().then((d) => { if (d && d.edition.draftingState !== 'running') onChanged(); }), 5000);
    return () => clearInterval(timer);
  }, [running, load, onChanged]);

  if (!detail) return error ? <p className="error" role="alert">{error}</p> : <p className="muted">Loading…</p>;
  const e = detail.edition;
  const editable = e.status === 'draft' && e.draftingState !== 'running' && e.draftingState !== 'failed';
  const act = async (fn: () => Promise<unknown>, after: () => void) => {
    setError(undefined);
    try { await fn(); after(); } catch (x) { setError(message(x)); }
  };
  const publish = () => {
    if (!window.confirm(`Publish ${cap(e.cropCode)} ${e.season}? New crop records and the crop guide will use its days. Crops already sown keep theirs.`)) return;
    act(() => publishEdition(id), () => { load(); onChanged(); });
  };
  const discard = () => {
    if (!window.confirm(`Discard the draft ${cap(e.cropCode)} ${e.season}? This cannot be undone.`)) return;
    act(() => discardEdition(id), onGone);
  };
  const stageNames = new Map(detail.stages.map((s) => [s.code, s.nameEn]));
  const changed = detail.tasks.filter((t) => t.liveOffsetDay !== null && (t.offsetDay !== t.liveOffsetDay || t.windowDays !== t.liveWindowDays)).length
    + detail.stages.filter((s) => s.liveStartDay !== null && (s.startDay !== s.liveStartDay || s.endDay !== s.liveEndDay)).length;
  const sourced = detail.tasks.filter((t) => t.sourcePage).length;

  return (
    <section className="card stack-lg edition-review">
      <header className="row between wrap">
        <div className="stack-sm">
          <h2>{cap(e.cropCode)} · {e.season} <HelpTip id="admin-review" /></h2>
          <small className="muted">
            {e.title ?? 'No title'}
            {detail.comparedWith && ` · compared with the live edition, ${detail.comparedWith}`}
          </small>
        </div>
        <div className="row">
          <StatusBadge edition={e} />
          {e.status === 'draft' && e.draftingState !== 'running' && <button type="button" className="btn ghost" onClick={discard}>Discard</button>}
          {editable && <button type="button" className="btn" onClick={publish}>Publish</button>}
        </div>
      </header>
      {error && <p className="error" role="alert">{error}</p>}
      {running && <p className="notice">Claude is reading the booklet and drafting the days. This takes a few minutes; this page updates by itself.</p>}
      {e.draftingState === 'failed' && <p className="notice notice-bad">Drafting failed: {e.draftingError}. Discard this draft and draft again.</p>}
      {detail.summary && (
        <div className="edition-summary">
          <strong>Claude&apos;s summary</strong> <HelpTip id="admin-summary" />
          <p>{detail.summary}</p>
          <small className="muted">
            {e.status === 'draft' && `${changed} ${changed === 1 ? 'row differs' : 'rows differ'} from the live edition · `}
            {sourced} of {detail.tasks.length} tasks cite a booklet page
          </small>
        </div>
      )}
      {!running && e.draftingState !== 'failed' && (
        <>
          <section className="stack">
            <h3>Stages <small className="muted">· days after sowing</small> <HelpTip id="admin-stages" /></h3>
            <div className="table-wrap">
              <table className="edition-table">
                <thead><tr><th>Stage</th>{detail.comparedWith && <th>Live</th>}<th>This edition</th><th>Page</th><th>Claude&apos;s note</th></tr></thead>
                <tbody>{detail.stages.map((s) => <StageLine key={s.code} id={id} stage={s} editable={editable} compare={!!detail.comparedWith} onSaved={setDetail} onError={setError} />)}</tbody>
              </table>
            </div>
          </section>
          <section className="stack">
            <h3>Tasks <small className="muted">· due day after sowing, and days allowed after it</small> <HelpTip id="admin-tasks" /></h3>
            <div className="table-wrap">
              <table className="edition-table">
                <thead><tr><th>Task</th>{detail.comparedWith && <th>Live</th>}<th>Day</th><th>Window<HelpTip id="admin-window" /></th><th>Page<HelpTip id="admin-source-page" /></th><th>Claude&apos;s note<HelpTip id="admin-note" /></th></tr></thead>
                <tbody>
                  {detail.tasks.map((t) => (
                    <TaskLine key={t.code} id={id} task={t} stageName={stageNames.get(t.stageCode) ?? t.stageCode} docId={e.sourceDocId}
                              editable={editable} compare={!!detail.comparedWith} onSaved={setDetail} onError={setError} />
                  ))}
                </tbody>
              </table>
            </div>
          </section>
          <section className="stack">
            <h3>Varieties <HelpTip id="admin-varieties" /></h3>
            {detail.varieties.length === 0 ? <p className="muted">None listed for this edition.</p> : (
              <div className="table-wrap">
                <table className="edition-table">
                  <thead><tr><th>Variety</th><th>Days to maturity</th><th>Sowing window</th></tr></thead>
                  <tbody>{detail.varieties.map((v) => (
                    <tr key={v.id}><td>{v.name}</td><td>{v.durationDays ?? '—'}</td><td>{v.sowingFrom ? `${monthDay(v.sowingFrom)} – ${monthDay(v.sowingTo)}` : '—'}</td></tr>
                  ))}</tbody>
                </table>
              </div>
            )}
          </section>
        </>
      )}
    </section>
  );
}

type LineProps = { id: number; editable: boolean; compare: boolean; onSaved: (d: EditionDetail) => void; onError: (m: string) => void };

function StageLine({ id, stage: s, editable, compare, onSaved, onError }: LineProps & { stage: EditionStage }) {
  const [start, setStart] = useState(String(s.startDay));
  const [end, setEnd] = useState(String(s.endDay));
  const dirty = start !== String(s.startDay) || end !== String(s.endDay);
  const differs = s.liveStartDay !== null && (s.startDay !== s.liveStartDay || s.endDay !== s.liveEndDay);
  const save = () => changeStage(id, s.code, { startDay: Number(start), endDay: Number(end) }).then(onSaved).catch((e) => onError(message(e)));
  return (
    <tr className={differs ? 'differs' : undefined}>
      <td>{s.nameEn}</td>
      {compare && <td className="muted live">{s.liveStartDay === null ? '—' : `${s.liveStartDay} to ${s.liveEndDay}`}</td>}
      <td>{editable ? (
        <span className="row nowrap">
          <input className="day" type="number" value={start} onChange={(e) => setStart(e.target.value)} aria-label="From day" /> to
          <input className="day" type="number" value={end} onChange={(e) => setEnd(e.target.value)} aria-label="To day" />
          {dirty && <button type="button" className="btn btn-small" onClick={save}>Save</button>}
        </span>
      ) : `${s.startDay} to ${s.endDay}`}</td>
      <td>{s.sourcePage ?? '—'}</td>
      <td className="note">{s.note}</td>
    </tr>
  );
}

function TaskLine({ id, task: t, stageName, docId, editable, compare, onSaved, onError }: LineProps & { task: EditionTask; stageName: string; docId: string | null }) {
  const [day, setDay] = useState(String(t.offsetDay));
  const [win, setWin] = useState(String(t.windowDays));
  const [page, setPage] = useState(t.sourcePage ?? '');
  const dirty = day !== String(t.offsetDay) || win !== String(t.windowDays) || page !== (t.sourcePage ?? '');
  const differs = t.liveOffsetDay !== null && (t.offsetDay !== t.liveOffsetDay || t.windowDays !== t.liveWindowDays);
  const save = () => changeTask(id, t.code, { offsetDay: Number(day), windowDays: Number(win), sourcePage: page })
    .then(onSaved).catch((e) => onError(message(e)));
  return (
    <tr className={differs ? 'differs' : undefined}>
      <td>{t.titleEn}<small className="muted block">{stageName}</small></td>
      {compare && <td className="muted live">{t.liveOffsetDay === null ? '—' : `day ${t.liveOffsetDay} +${t.liveWindowDays}`}</td>}
      <td>{editable ? <input className="day" type="number" value={day} onChange={(e) => setDay(e.target.value)} aria-label="Due day" /> : t.offsetDay}</td>
      <td>{editable ? <input className="day" type="number" min={0} value={win} onChange={(e) => setWin(e.target.value)} aria-label="Window days" /> : `+${t.windowDays}`}</td>
      <td>{editable ? (
        <input className="page-no" value={page} onChange={(e) => setPage(e.target.value)} aria-label="Booklet page" maxLength={20} />
      ) : t.sourceSectionId && docId ? (
        <Link href={`/admin/knowledge?doc=${docId}&section=${t.sourceSectionId}`}>p. {t.sourcePage}</Link>
      ) : t.sourcePage ?? '—'}
        {editable && dirty && <button type="button" className="btn btn-small" onClick={save}>Save</button>}
        {editable && !dirty && t.sourceSectionId && docId && <Link className="block small" href={`/admin/knowledge?doc=${docId}&section=${t.sourceSectionId}`}>Open section</Link>}
      </td>
      <td className="note">{t.note}</td>
    </tr>
  );
}

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const monthDay = (md: string | null) => {
  if (!md) return '—';
  const [m, d] = md.split('-').map(Number);
  return `${d} ${MONTHS[m - 1] ?? '?'}`;
};
