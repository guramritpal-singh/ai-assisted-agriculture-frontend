'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Fragment, type ReactNode, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { ApiError } from '@/common/api/client';
import type { EditionDetail, EditionStage, EditionSummary, EditionTask } from '@/features/admin/model/types';
import {
  changeStage, changeTask, discardEdition, editionDetail, listEditions, publishEdition,
} from '@/features/admin/api/adminApi';
import { byCropAndSeason, DAY_ZERO_WORDS, seasonSuffix } from '@/features/admin/model/editionNames';
import type { DayZero } from '@/features/crop/model/growingSeason';
import { HelpTip } from '@/features/help/components/HelpTip';
import { AddStageForm, AddTaskForm, SowingWindowForm, StageEditForm, TaskEditForm, VarietyEditRow } from './EditionEditors';

const message = (e: unknown) => (e instanceof ApiError ? e.message : String(e));

/**
 * What `top` gets: the editions as listed (`loadError` if listing failed), the id of the one open, and ways to reload
 * them and to open one (`reveal` scrolls to it).
 */
export type EditionTools = {
  editions: EditionSummary[] | undefined; loadError: string | undefined; selected: number | undefined;
  refresh: () => void; open: (id?: number, reveal?: boolean) => void;
};

/**
 * The PAU editions list and the review of the one chosen (its id is in the page's ?id=). Shared by the admin's "PAU
 * editions" page and the "Update crop cycle" page, so it calls only the edition endpoints that experts may use; drafting
 * is the admin page's own (pass it as `top`). Links into the knowledge base show only where `knowledge` is true.
 * With `showList` false there is no list: `top` is then what lists and opens the editions.
 */
export function EditionReview({ basePath, knowledge = false, showList = true, top }: {
  basePath: string; knowledge?: boolean; showList?: boolean; top?: (tools: EditionTools) => ReactNode;
}) {
  return <Suspense><Editions basePath={basePath} knowledge={knowledge} showList={showList} top={top} /></Suspense>;
}

function Editions({ basePath, knowledge, showList, top }: {
  basePath: string; knowledge: boolean; showList: boolean; top?: (tools: EditionTools) => ReactNode;
}) {
  const router = useRouter();
  const params = useSearchParams();
  const selected = params.get('id') ? Number(params.get('id')) : undefined;
  const [editions, setEditions] = useState<EditionSummary[]>();
  const [error, setError] = useState<string>();
  const refresh = useCallback(() => listEditions().then((e) => { setEditions(e); setError(undefined); })
    .catch((e) => setError(message(e))), []);
  useEffect(() => { refresh(); }, [refresh]);
  // The edition to scroll to once it has loaded; `n` so that asking again for the open one scrolls again.
  const [shown, setShown] = useState<{ id: number; n: number }>();
  const open = (id?: number, reveal = false) => {
    setShown((now) => (reveal && id ? { id, n: (now?.n ?? 0) + 1 } : undefined));
    router.replace(id ? `${basePath}?id=${id}` : basePath, { scroll: !reveal });
  };

  return (
    <div className="stack-lg">
      {top?.({ editions, loadError: error, selected, refresh, open })}
      {showList && (
        <section className="stack" aria-label="Editions">
          <h2>Editions <HelpTip id="admin-editions" /></h2>
          {error && <p className="error" role="alert">{error}</p>}
          {!editions ? <p className="muted">Loading…</p> : (
            <div className="edition-list">
              {[...editions].sort(byCropAndSeason).map((e) => (
                <button key={e.id} type="button" className={`card edition-item${e.id === selected ? ' on' : ''}`} onClick={() => open(e.id)}>
                  <span className="row between">
                    <strong>{cap(e.cropCode)}{seasonSuffix(e, editions)} · {e.season}</strong>
                    <StatusBadge edition={e} />
                  </span>
                  <small className="muted">
                    {e.title ?? 'No title'}{e.status === 'draft' && e.draftingState === null && ' · Made by hand'} · {e.cropRecords} crop record{e.cropRecords === 1 ? '' : 's'}
                    {e.liveSince && e.status === 'live' && ` · live since ${new Date(e.liveSince).toLocaleDateString()}`}
                  </small>
                </button>
              ))}
            </div>
          )}
        </section>
      )}
      {selected && <Review key={selected} id={selected} editions={editions} knowledge={knowledge} reveal={shown?.id === selected ? shown.n : 0} onChanged={refresh} onGone={() => { refresh(); open(); }} />}
    </div>
  );
}

export function StatusBadge({ edition: e }: { edition: EditionSummary }) {
  if (e.draftingState === 'running') return <span className="badge badge-busy">Claude drafting…</span>;
  if (e.status === 'draft' && e.draftingState === 'failed') return <span className="badge badge-bad">Drafting failed</span>;
  if (e.status === 'draft') return <span className="badge badge-due">To review</span>;
  if (e.status === 'live') return <span className="badge badge-ok">Live</span>;
  return <span className="badge">Retired</span>;
}

function Review({ id, editions, knowledge, reveal, onChanged, onGone }: {
  id: number; editions: EditionSummary[] | undefined; knowledge: boolean; reveal: number; onChanged: () => void; onGone: () => void;
}) {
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

  const section = useRef<HTMLElement>(null);
  const loaded = !!detail;
  useEffect(() => {
    if (reveal && loaded) section.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, [reveal, loaded]);

  if (!detail) return error ? <p className="error" role="alert">{error}</p> : <p className="muted">Loading…</p>;
  const e = detail.edition;
  const editable = e.status === 'draft' && e.draftingState !== 'running' && e.draftingState !== 'failed';
  const name = `${cap(e.cropCode)}${seasonSuffix(e, editions)}`;
  const day0 = DAY_ZERO_WORDS[e.dayZero ?? 'sowing'];
  const act = async (fn: () => Promise<unknown>, after: () => void) => {
    setError(undefined);
    try { await fn(); after(); } catch (x) { setError(message(x)); }
  };
  const publish = () => {
    if (!window.confirm(`Publish ${name} ${e.season}? New crop records and the crop guide will use its days. Crops already sown keep theirs.`)) return;
    act(() => publishEdition(id), () => { load(); onChanged(); });
  };
  const discard = () => {
    if (!window.confirm(`Discard the draft ${name} ${e.season}? This cannot be undone.`)) return;
    act(() => discardEdition(id), onGone);
  };
  const stageNames = new Map(detail.stages.map((s) => [s.code, s.nameEn]));
  const changed = detail.tasks.filter((t) => t.liveOffsetDay !== null && (t.offsetDay !== t.liveOffsetDay || t.windowDays !== t.liveWindowDays)).length
    + detail.stages.filter((s) => s.liveStartDay !== null && (s.startDay !== s.liveStartDay || s.endDay !== s.liveEndDay)).length;
  const sourced = detail.tasks.filter((t) => t.sourcePage).length;

  return (
    <section className="card stack-lg edition-review" ref={section}>
      <header className="row between wrap">
        <div className="stack-sm">
          <h2>{name} · {e.season} <HelpTip id="admin-review" /></h2>
          <small className="muted">
            {e.title ?? 'No title'}
            {e.status === 'draft' && e.draftingState === null && ' · Made by hand'}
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
            <h3>{cap(day0.noun)} window <small className="muted">· when the crop is usually {day0.done}; later than this counts as late</small></h3>
            {editable ? (
              <SowingWindowForm key={`${e.sowingFrom}-${e.sowingTo}`} id={id} from={e.sowingFrom ?? null} to={e.sowingTo ?? null} onSaved={setDetail} />
            ) : e.sowingFrom && e.sowingTo ? <p>{monthDay(e.sowingFrom)} – {monthDay(e.sowingTo)}</p> : <p className="muted">Not set for this edition.</p>}
          </section>
          <section className="stack">
            <h3>Stages <small className="muted">· days after {day0.noun}</small> <HelpTip id="admin-stages" /></h3>
            <div className="table-wrap">
              <table className="edition-table">
                <thead><tr><th>Stage</th>{detail.comparedWith && <th>Live</th>}<th>This edition</th><th>Page</th><th>Claude&apos;s note</th></tr></thead>
                <tbody>{detail.stages.map((s) => <StageLine key={s.code} id={id} stage={s} editable={editable} compare={!!detail.comparedWith} onSaved={setDetail} onError={setError} />)}</tbody>
              </table>
            </div>
            {editable && <AddStageForm id={id} onSaved={setDetail} />}
          </section>
          <section className="stack">
            <h3>Tasks <small className="muted">· due day after {day0.noun}, and days allowed before and after it</small> <HelpTip id="admin-tasks" /></h3>
            <div className="table-wrap">
              <table className="edition-table">
                <thead><tr><th>Task</th>{detail.comparedWith && <th>Live</th>}<th>Day</th><th>Window<HelpTip id="admin-window" /></th><th>Page<HelpTip id="admin-source-page" /></th><th>Claude&apos;s note<HelpTip id="admin-note" /></th></tr></thead>
                <tbody>
                  {detail.tasks.map((t) => (
                    <TaskLine key={t.code} id={id} task={t} stages={detail.stages} stageName={stageNames.get(t.stageCode) ?? t.stageCode} docId={e.sourceDocId} knowledge={knowledge}
                              editable={editable} compare={!!detail.comparedWith} onSaved={setDetail} onError={setError} dayZero={e.dayZero} />
                  ))}
                </tbody>
              </table>
            </div>
            {editable && <AddTaskForm id={id} dayZero={e.dayZero} stages={detail.stages} onSaved={setDetail} />}
          </section>
          <section className="stack">
            <h3>Varieties <HelpTip id="admin-varieties" /></h3>
            {editable ? (
              <div className="table-wrap">
                <table className="edition-table">
                  <thead><tr><th>Variety</th><th>Days to maturity</th><th>Sowing window</th><th /></tr></thead>
                  <tbody>
                    {detail.varieties.map((v) => <VarietyEditRow key={`${v.id}-${v.name}-${v.durationDays}-${v.sowingFrom}-${v.sowingTo}`} id={id} variety={v} onSaved={setDetail} />)}
                    <VarietyEditRow id={id} onSaved={setDetail} />
                  </tbody>
                </table>
              </div>
            ) : detail.varieties.length === 0 ? <p className="muted">None listed for this edition.</p> : (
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
  const [editing, setEditing] = useState(false);
  const save = () => changeStage(id, s.code, { startDay: Number(start), endDay: Number(end) }).then(onSaved).catch((e) => onError(message(e)));
  return (
    <Fragment>
    <tr className={differs ? 'differs' : undefined}>
      <td>{s.nameEn}{editable && <button type="button" className="btn ghost btn-small" onClick={() => setEditing(!editing)}>{editing ? 'Close' : 'Edit'}</button>}</td>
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
    {editing && <tr><td colSpan={5}><StageEditForm id={id} stage={s} onSaved={(d) => { setEditing(false); onSaved(d); }} /></td></tr>}
    </Fragment>
  );
}

function TaskLine({ id, dayZero = 'sowing', task: t, stages, stageName, docId, knowledge, editable, compare, onSaved, onError }: LineProps & { dayZero?: DayZero; task: EditionTask; stages: EditionStage[]; stageName: string; docId: string | null; knowledge: boolean }) {
  const [day, setDay] = useState(String(t.offsetDay));
  const [win, setWin] = useState(String(t.windowDays));
  const [page, setPage] = useState(t.sourcePage ?? '');
  const dirty = day !== String(t.offsetDay) || win !== String(t.windowDays) || page !== (t.sourcePage ?? '');
  const differs = t.liveOffsetDay !== null && (t.offsetDay !== t.liveOffsetDay || t.windowDays !== t.liveWindowDays);
  const [editing, setEditing] = useState(false);
  const bySowing = t.bySowing ?? [];
  // The server drops the days by sowing date when the day or the window changes; a change of page keeps them.
  const replacesBySowing = bySowing.length > 0 && (day !== String(t.offsetDay) || win !== String(t.windowDays));
  const save = () => changeTask(id, t.code, { offsetDay: Number(day), windowDays: Number(win), sourcePage: page })
    .then(onSaved).catch((e) => onError(message(e)));
  return (
    <Fragment>
    <tr className={differs ? 'differs' : undefined}>
      <td>{t.titleEn}{editable && <button type="button" className="btn ghost btn-small" onClick={() => setEditing(!editing)}>{editing ? 'Close' : 'Edit'}</button>}<small className="muted block">{stageName}</small>
        {t.weatherRule && <small className="muted block">Weather rule: {t.weatherRule.effect === 'wait' ? 'wait' : 'do now'}</small>}
        {bySowing.map((r) => (
          <small key={r.sownFrom} className="block">{DAY_ZERO_WORDS[dayZero].Done} {monthDay(r.sownFrom)} to {monthDay(r.sownTo)}: day {r.offsetDay} ±{r.windowDays}</small>
        ))}
      </td>
      {compare && <td className="muted live">{t.liveOffsetDay === null ? '—' : `day ${t.liveOffsetDay} ±${t.liveWindowDays}`}</td>}
      <td>{editable ? <input className="day" type="number" value={day} onChange={(e) => setDay(e.target.value)} aria-label="Due day" /> : t.offsetDay}</td>
      <td>{editable ? <input className="day" type="number" min={0} value={win} onChange={(e) => setWin(e.target.value)} aria-label="Window days, before and after the due day" /> : `±${t.windowDays}`}</td>
      <td>{editable ? (
        <input className="page-no" value={page} onChange={(e) => setPage(e.target.value)} aria-label="Booklet page" maxLength={20} />
      ) : t.sourceSectionId && docId && knowledge ? (
        <Link href={`/knowledge?doc=${docId}&section=${t.sourceSectionId}`}>p. {t.sourcePage}</Link>
      ) : t.sourcePage ?? '—'}
        {editable && dirty && <button type="button" className="btn btn-small" onClick={save}>Save</button>}
        {editable && replacesBySowing && (
          <small className="notice by-sowing-warning" role="status">Saving this day replaces the days by {DAY_ZERO_WORDS[dayZero].noun} date: it will apply to every {DAY_ZERO_WORDS[dayZero].noun} date.</small>
        )}
        {editable && !dirty && t.sourceSectionId && docId && knowledge && <Link className="block small" href={`/knowledge?doc=${docId}&section=${t.sourceSectionId}`}>Open section</Link>}
      </td>
      <td className="note">{t.note}</td>
    </tr>
    {editing && editable && <tr><td colSpan={6}><TaskEditForm id={id} dayZero={dayZero} task={t} stages={stages} onSaved={(d) => { setEditing(false); onSaved(d); }} onWeatherSaved={onSaved} /></td></tr>}
    </Fragment>
  );
}

export const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const monthDay = (md: string | null) => {
  if (!md) return '—';
  const [m, d] = md.split('-').map(Number);
  return `${d} ${MONTHS[m - 1] ?? '?'}`;
};
