'use client';

import { type ReactNode, useState } from 'react';
import { ApiError } from '@/common/api/client';
import type { EditionDetail, EditionStage, EditionTask, EditionVariety, EditionWeatherRule } from '@/features/admin/model/types';
import {
  addStage, addTask, addVariety, changeStage, changeTask, changeVariety, deleteStage, deleteTask, deleteVariety,
  deleteTaskWeather, saveTaskWeather, setSowingWindow,
} from '@/features/admin/api/adminApi';
import { DAY_ZERO_WORDS } from '@/features/admin/model/editionNames';
import type { DayZero } from '@/features/crop/model/growingSeason';

/** The forms that edit a hand-made draft. Each save returns the whole edition, which `onSaved` shows; a failure is shown beside the form. */
const message = (e: unknown) => (e instanceof ApiError ? e.message : String(e));

export const TASK_KINDS = ['irrigation', 'fertilizer', 'spray', 'scout', 'photo', 'weed', 'harvest', 'other'];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const CODE = /^[A-Z][A-Z0-9_]{1,39}$/;

type Saved = (d: EditionDetail) => void;

/** Weed work and sprays are timed by date, so a new task of those kinds does not move with the stage unless ticked. */
const followsByKind = (kind: string) => kind !== 'weed' && kind !== 'spray';

function FollowsCrop({ checked, onChange }: { checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <div>
      <label className="row"><input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} /> Moves with the crop&apos;s stage</label>
      <small className="muted">Untick for sprays, weed control and work fixed by date.</small>
    </div>
  );
}

/** Runs a save, keeping its error beside the form that failed. */
function useAction(onSaved: Saved) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();
  const run = async (fn: () => Promise<EditionDetail>, after?: () => void) => {
    setBusy(true);
    setError(undefined);
    try { onSaved(await fn()); after?.(); } catch (e) { setError(message(e)); } finally { setBusy(false); }
  };
  return { busy, error, setError, run };
}

const LATE_HINT = 'Shown in place of the instructions when the crop was sown after the usual sowing window. Leave empty to show the same advice.';

const num = (s: string) => (s.trim() === '' ? NaN : Number(s));

function Err({ error }: { error?: string }) {
  return error ? <p className="error" role="alert">{error}</p> : null;
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return <label className="field"><span>{label}</span>{children}</label>;
}

export function StageEditForm({ id, stage: s, onSaved }: { id: number; stage: EditionStage; onSaved: Saved }) {
  const [nameEn, setNameEn] = useState(s.nameEn);
  const [namePa, setNamePa] = useState(s.namePa ?? '');
  const { busy, error, run } = useAction(onSaved);
  const dirty = nameEn !== s.nameEn || namePa !== (s.namePa ?? '');
  const save = () => run(() => changeStage(id, s.code, { startDay: s.startDay, endDay: s.endDay, nameEn, namePa }));
  const remove = () => {
    if (!window.confirm(`Delete the stage "${s.nameEn}" and all its tasks? This cannot be undone.`)) return;
    run(() => deleteStage(id, s.code));
  };
  return (
    <div className="stack edition-edit">
      <div className="edition-form">
        <Field label="Name (English)"><input value={nameEn} onChange={(e) => setNameEn(e.target.value)} maxLength={100} required /></Field>
        <Field label="Name (Punjabi)"><input value={namePa} onChange={(e) => setNamePa(e.target.value)} maxLength={100} /></Field>
      </div>
      <Err error={error} />
      <div className="row">
        <button type="button" className="btn btn-small" disabled={busy || !dirty || !nameEn.trim()} onClick={save}>Save names</button>
        <button type="button" className="btn ghost btn-small" disabled={busy} onClick={remove}>Delete stage</button>
      </div>
    </div>
  );
}

export function AddStageForm({ id, onSaved }: { id: number; onSaved: Saved }) {
  const [open, setOpen] = useState(false);
  const [code, setCode] = useState('');
  const [nameEn, setNameEn] = useState('');
  const [namePa, setNamePa] = useState('');
  const [start, setStart] = useState('');
  const [end, setEnd] = useState('');
  const { busy, error, setError, run } = useAction(onSaved);
  if (!open) return <div><button type="button" className="btn ghost btn-small" onClick={() => setOpen(true)}>Add stage</button></div>;
  const submit = () => {
    if (!CODE.test(code)) return setError('The code is capital letters, digits and underscores, starting with a letter, e.g. LATE_TILLERING.');
    if (Number.isNaN(num(start)) || Number.isNaN(num(end))) return setError('Give the first and last day.');
    run(() => addStage(id, { code, nameEn, namePa: namePa.trim() || null, startDay: num(start), endDay: num(end) }),
      () => { setOpen(false); setCode(''); setNameEn(''); setNamePa(''); setStart(''); setEnd(''); });
  };
  return (
    <form className="stack edition-edit" onSubmit={(e) => { e.preventDefault(); submit(); }}>
      <strong>Add stage</strong>
      <div className="edition-form">
        <Field label="Code"><input value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} placeholder="LATE_TILLERING" maxLength={40} required /></Field>
        <Field label="Name (English)"><input value={nameEn} onChange={(e) => setNameEn(e.target.value)} maxLength={100} required /></Field>
        <Field label="Name (Punjabi)"><input value={namePa} onChange={(e) => setNamePa(e.target.value)} maxLength={100} /></Field>
        <Field label="From day"><input type="number" value={start} onChange={(e) => setStart(e.target.value)} required /></Field>
        <Field label="To day"><input type="number" value={end} onChange={(e) => setEnd(e.target.value)} required /></Field>
      </div>
      <Err error={error} />
      <div className="row">
        <button className="btn btn-small" disabled={busy}>{busy ? 'Adding…' : 'Add stage'}</button>
        <button type="button" className="btn ghost btn-small" onClick={() => setOpen(false)}>Cancel</button>
      </div>
    </form>
  );
}

const WEATHER_BOUNDS = [
  ['maxTempAtLeast', 'Max temperature at least (°C)'], ['maxTempAtMost', 'Max temperature at most (°C)'],
  ['minTempAtLeast', 'Min temperature at least (°C)'], ['minTempAtMost', 'Min temperature at most (°C)'],
  ['humidityAtLeast', 'Humidity at least (%)'], ['rainMmAtLeast', 'Rain at least (mm)'],
  ['rainChanceAtLeast', 'Chance of rain at least (%)'],
] as const;
type Bound = (typeof WEATHER_BOUNDS)[number][0];

const text = (n: number | null | undefined) => (n == null ? '' : String(n));
const orNull = (s: string) => (s.trim() === '' ? null : Number(s));

/** A task's weather rule, saved by its own request and not with the task. */
function WeatherRuleForm({ id, dayZero, task: t, onSaved }: { id: number; dayZero: DayZero; task: EditionTask; onSaved: Saved }) {
  const r = t.weatherRule;
  const [effect, setEffect] = useState<EditionWeatherRule['effect']>(r?.effect ?? 'do_now');
  const [daysInRow, setDaysInRow] = useState(String(r?.daysInRow ?? 1));
  const [withinDays, setWithinDays] = useState(String(r?.withinDays ?? 3));
  const [bounds, setBounds] = useState(() => Object.fromEntries(WEATHER_BOUNDS.map(([k]) => [k, text(r?.[k])])) as Record<Bound, string>);
  const [fromDay, setFromDay] = useState(text(r?.fromDay));
  const [toDay, setToDay] = useState(text(r?.toDay));
  const [messageEn, setMessageEn] = useState(r?.messageEn ?? '');
  const [messagePa, setMessagePa] = useState(r?.messagePa ?? '');
  const { busy, error, setError, run } = useAction(onSaved);
  const save = () => {
    if (!messageEn.trim()) return setError('Write the message to the farmer in English.');
    if (WEATHER_BOUNDS.every(([k]) => bounds[k].trim() === '')) return setError('Set at least one temperature, humidity or rain figure.');
    if ((fromDay.trim() === '') !== (toDay.trim() === '')) return setError('Give both watch days, or neither.');
    run(() => saveTaskWeather(id, t.code, {
      effect, daysInRow: orNull(daysInRow) ?? 1, withinDays: orNull(withinDays) ?? 3,
      ...(Object.fromEntries(WEATHER_BOUNDS.map(([k]) => [k, orNull(bounds[k])])) as Record<Bound, number | null>),
      fromDay: orNull(fromDay), toDay: orNull(toDay), messageEn: messageEn.trim(), messagePa: messagePa.trim() || null,
    }));
  };
  const remove = () => {
    if (!window.confirm(`Remove the weather rule of "${t.titleEn}"? This cannot be undone.`)) return;
    run(() => deleteTaskWeather(id, t.code));
  };
  return (
    <div className="stack">
      <hr />
      <strong>Weather rule</strong>
      <small className="muted">When the forecast for the farmer&apos;s district meets every figure set here, the task shows this message. Enter PAU&apos;s figures; nothing is filled in by default.</small>
      <div className="edition-form">
        <Field label="Effect">
          <select value={effect} onChange={(e) => setEffect(e.target.value as EditionWeatherRule['effect'])}>
            <option value="do_now">Do the task now</option>
            <option value="wait">Wait</option>
          </select>
        </Field>
        <Field label="Days in a row"><input type="number" min={1} max={7} value={daysInRow} onChange={(e) => setDaysInRow(e.target.value)} /></Field>
        <Field label="Look ahead, days"><input type="number" min={1} max={7} value={withinDays} onChange={(e) => setWithinDays(e.target.value)} /></Field>
      </div>
      <div className="edition-form">
        {WEATHER_BOUNDS.map(([k, label]) => (
          <Field key={k} label={label}><input type="number" step="any" value={bounds[k]} onChange={(e) => setBounds({ ...bounds, [k]: e.target.value })} /></Field>
        ))}
      </div>
      <div className="edition-form">
        <Field label="Watch from day"><input type="number" value={fromDay} onChange={(e) => setFromDay(e.target.value)} /></Field>
        <Field label="Watch to day"><input type="number" value={toDay} onChange={(e) => setToDay(e.target.value)} /></Field>
      </div>
      <small className="muted">Days after {DAY_ZERO_WORDS[dayZero].noun}. Leave empty to watch from just before the task&apos;s window until it ends.</small>
      <div className="edition-form">
        <Field label="Message to the farmer (English)"><textarea rows={3} value={messageEn} onChange={(e) => setMessageEn(e.target.value)} maxLength={1000} required /></Field>
        <Field label="Message to the farmer (Punjabi)"><textarea rows={3} value={messagePa} onChange={(e) => setMessagePa(e.target.value)} maxLength={1000} /></Field>
      </div>
      <Err error={error} />
      <div className="row">
        <button type="button" className="btn btn-small" disabled={busy} onClick={save}>{busy ? 'Saving…' : 'Save weather rule'}</button>
        {r && <button type="button" className="btn ghost btn-small" disabled={busy} onClick={remove}>Remove weather rule</button>}
      </div>
    </div>
  );
}

export function TaskEditForm({ id, dayZero = 'sowing', task: t, stages, onSaved, onWeatherSaved }: {
  id: number; dayZero?: DayZero; task: EditionTask; stages: EditionStage[]; onSaved: Saved; onWeatherSaved: Saved;
}) {
  const [kind, setKind] = useState(t.kind);
  const [stageCode, setStageCode] = useState(t.stageCode);
  const [titleEn, setTitleEn] = useState(t.titleEn);
  const [titlePa, setTitlePa] = useState(t.titlePa ?? '');
  const [instructionsMd, setInstructionsMd] = useState(t.instructionsMd ?? '');
  const [instructionsPa, setInstructionsPa] = useState(t.instructionsPa ?? '');
  const [lateMd, setLateMd] = useState(t.lateInstructionsMd ?? '');
  const [latePa, setLatePa] = useState(t.lateInstructionsPa ?? '');
  const [photo, setPhoto] = useState(t.requiresPhoto);
  const [follows, setFollows] = useState(t.followsCrop ?? true);
  const { busy, error, run } = useAction(onSaved);
  const save = () => run(() => changeTask(id, t.code, {
    offsetDay: t.offsetDay, windowDays: t.windowDays, kind, stageCode, titleEn, titlePa, instructionsMd, instructionsPa, requiresPhoto: photo,
    lateInstructionsMd: lateMd, lateInstructionsPa: latePa,
    // Left out when not changed, which keeps what the task has.
    followsCrop: follows === (t.followsCrop ?? true) ? undefined : follows,
  }));
  const remove = () => {
    if (!window.confirm(`Delete the task "${t.titleEn}"? This cannot be undone.`)) return;
    run(() => deleteTask(id, t.code));
  };
  const kinds = TASK_KINDS.includes(t.kind) ? TASK_KINDS : [t.kind, ...TASK_KINDS];
  return (
    <div className="stack edition-edit">
      <div className="edition-form">
        <Field label="Kind"><select value={kind} onChange={(e) => setKind(e.target.value)}>{kinds.map((k) => <option key={k} value={k}>{k}</option>)}</select></Field>
        <Field label="Stage"><select value={stageCode} onChange={(e) => setStageCode(e.target.value)}>{stages.map((s) => <option key={s.code} value={s.code}>{s.nameEn}</option>)}</select></Field>
        <Field label="Title (English)"><input value={titleEn} onChange={(e) => setTitleEn(e.target.value)} maxLength={200} required /></Field>
        <Field label="Title (Punjabi)"><input value={titlePa} onChange={(e) => setTitlePa(e.target.value)} maxLength={200} /></Field>
      </div>
      <div className="edition-form">
        <Field label="Instructions (English)"><textarea rows={4} value={instructionsMd} onChange={(e) => setInstructionsMd(e.target.value)} maxLength={4000} /></Field>
        <Field label="Instructions (Punjabi)"><textarea rows={4} value={instructionsPa} onChange={(e) => setInstructionsPa(e.target.value)} maxLength={4000} /></Field>
      </div>
      <div className="edition-form">
        <Field label="Advice for a late-sown crop (English)"><textarea rows={4} value={lateMd} onChange={(e) => setLateMd(e.target.value)} maxLength={4000} /><small className="muted">{LATE_HINT}</small></Field>
        <Field label="Advice for a late-sown crop (Punjabi)"><textarea rows={4} value={latePa} onChange={(e) => setLatePa(e.target.value)} maxLength={4000} /></Field>
      </div>
      <label className="row"><input type="checkbox" checked={photo} onChange={(e) => setPhoto(e.target.checked)} /> Requires a photo</label>
      <FollowsCrop checked={follows} onChange={setFollows} />
      <Err error={error} />
      <div className="row">
        <button type="button" className="btn btn-small" disabled={busy || !titleEn.trim()} onClick={save}>{busy ? 'Saving…' : 'Save task'}</button>
        <button type="button" className="btn ghost btn-small" disabled={busy} onClick={remove}>Delete task</button>
      </div>
      {/* Keyed on the rule, so that the boxes show what the server kept. */}
      <WeatherRuleForm key={JSON.stringify(t.weatherRule ?? null)} id={id} dayZero={dayZero} task={t} onSaved={onWeatherSaved} />
    </div>
  );
}

export function AddTaskForm({ id, dayZero = 'sowing', stages, onSaved }: { id: number; dayZero?: DayZero; stages: EditionStage[]; onSaved: Saved }) {
  const [open, setOpen] = useState(false);
  const [code, setCode] = useState('');
  const [kind, setKind] = useState('other');
  const [stageCode, setStageCode] = useState(stages[0]?.code ?? '');
  const [titleEn, setTitleEn] = useState('');
  const [titlePa, setTitlePa] = useState('');
  const [instructionsMd, setInstructionsMd] = useState('');
  const [instructionsPa, setInstructionsPa] = useState('');
  const [lateMd, setLateMd] = useState('');
  const [latePa, setLatePa] = useState('');
  const [day, setDay] = useState('');
  const [win, setWin] = useState('0');
  const [photo, setPhoto] = useState(false);
  // Follows the kind until the box is touched.
  const [followsPicked, setFollows] = useState<boolean>();
  const follows = followsPicked ?? followsByKind(kind);
  const { busy, error, setError, run } = useAction(onSaved);
  if (!open) return <div><button type="button" className="btn ghost btn-small" onClick={() => setOpen(true)}>Add task</button></div>;
  const submit = () => {
    if (!CODE.test(code)) return setError('The code is capital letters, digits and underscores, starting with a letter, e.g. WHEAT_ZINC_SPRAY.');
    if (Number.isNaN(num(day)) || Number.isNaN(num(win))) return setError('Give the due day and the window.');
    run(() => addTask(id, {
      code, stageCode: stageCode || stages[0]?.code, kind, titleEn, titlePa: titlePa.trim() || null,
      instructionsMd: instructionsMd.trim() || null, instructionsPa: instructionsPa.trim() || null,
      lateInstructionsMd: lateMd.trim() || null, lateInstructionsPa: latePa.trim() || null,
      offsetDay: num(day), windowDays: num(win), requiresPhoto: photo, followsCrop: follows,
    }), () => { setOpen(false); setCode(''); setTitleEn(''); setTitlePa(''); setInstructionsMd(''); setInstructionsPa(''); setLateMd(''); setLatePa(''); setDay(''); setWin('0'); setPhoto(false); setFollows(undefined); });
  };
  return (
    <form className="stack edition-edit" onSubmit={(e) => { e.preventDefault(); submit(); }}>
      <strong>Add task</strong>
      <div className="edition-form">
        <Field label="Code"><input value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} placeholder="WHEAT_ZINC_SPRAY" maxLength={40} required /></Field>
        <Field label="Kind"><select value={kind} onChange={(e) => setKind(e.target.value)}>{TASK_KINDS.map((k) => <option key={k} value={k}>{k}</option>)}</select></Field>
        <Field label="Stage"><select value={stageCode} onChange={(e) => setStageCode(e.target.value)}>{stages.map((s) => <option key={s.code} value={s.code}>{s.nameEn}</option>)}</select></Field>
        <Field label="Title (English)"><input value={titleEn} onChange={(e) => setTitleEn(e.target.value)} maxLength={200} required /></Field>
        <Field label="Title (Punjabi)"><input value={titlePa} onChange={(e) => setTitlePa(e.target.value)} maxLength={200} /></Field>
        <Field label={`Due day after ${DAY_ZERO_WORDS[dayZero].noun}`}><input type="number" value={day} onChange={(e) => setDay(e.target.value)} required /></Field>
        <Field label="Days before and after it"><input type="number" min={0} value={win} onChange={(e) => setWin(e.target.value)} required /></Field>
      </div>
      <div className="edition-form">
        <Field label="Instructions (English)"><textarea rows={3} value={instructionsMd} onChange={(e) => setInstructionsMd(e.target.value)} maxLength={4000} /></Field>
        <Field label="Instructions (Punjabi)"><textarea rows={3} value={instructionsPa} onChange={(e) => setInstructionsPa(e.target.value)} maxLength={4000} /></Field>
      </div>
      <div className="edition-form">
        <Field label="Advice for a late-sown crop (English)"><textarea rows={3} value={lateMd} onChange={(e) => setLateMd(e.target.value)} maxLength={4000} /><small className="muted">{LATE_HINT}</small></Field>
        <Field label="Advice for a late-sown crop (Punjabi)"><textarea rows={3} value={latePa} onChange={(e) => setLatePa(e.target.value)} maxLength={4000} /></Field>
      </div>
      <label className="row"><input type="checkbox" checked={photo} onChange={(e) => setPhoto(e.target.checked)} /> Requires a photo</label>
      <FollowsCrop checked={follows} onChange={setFollows} />
      <Err error={error} />
      <div className="row">
        <button className="btn btn-small" disabled={busy || stages.length === 0}>{busy ? 'Adding…' : 'Add task'}</button>
        <button type="button" className="btn ghost btn-small" onClick={() => setOpen(false)}>Cancel</button>
      </div>
    </form>
  );
}

/** Month and day pickers for a sowing date; "MM-DD" in, and out through the parts. */
function MonthDayPick({ label, month, day, onMonth, onDay }: { label: string; month: string; day: string; onMonth: (v: string) => void; onDay: (v: string) => void }) {
  return (
    <span className="row nowrap">
      <select value={month} onChange={(e) => onMonth(e.target.value)} aria-label={`${label} month`}>
        <option value="" />
        {MONTHS.map((m, i) => <option key={m} value={i + 1}>{m}</option>)}
      </select>
      <select value={day} onChange={(e) => onDay(e.target.value)} aria-label={`${label} day`}>
        <option value="" />
        {Array.from({ length: 31 }, (_, i) => <option key={i} value={i + 1}>{i + 1}</option>)}
      </select>
    </span>
  );
}

const split = (md: string | null) => {
  const [m, d] = (md ?? '').split('-');
  return [m ? String(Number(m)) : '', d ? String(Number(d)) : ''];
};
const join = (m: string, d: string) => (m && d ? `${m.padStart(2, '0')}-${d.padStart(2, '0')}` : m || d ? `${m}-${d}` : null);

/** The crop's usual sowing window in this edition: both dates, or neither. */
export function SowingWindowForm({ id, from, to, onSaved }: { id: number; from: string | null; to: string | null; onSaved: Saved }) {
  const [fm, setFm] = useState(split(from)[0]);
  const [fd, setFd] = useState(split(from)[1]);
  const [tm, setTm] = useState(split(to)[0]);
  const [td, setTd] = useState(split(to)[1]);
  const { busy, error, run } = useAction(onSaved);
  const body = { sowingFrom: join(fm, fd), sowingTo: join(tm, td) };
  const dirty = body.sowingFrom !== from || body.sowingTo !== to;
  return (
    <>
      <div className="row">
        <MonthDayPick label="Usual sowing from" month={fm} day={fd} onMonth={setFm} onDay={setFd} /> to
        <MonthDayPick label="Usual sowing to" month={tm} day={td} onMonth={setTm} onDay={setTd} />
        <button type="button" className="btn btn-small" disabled={busy || !dirty} onClick={() => run(() => setSowingWindow(id, body))}>Save</button>
      </div>
      <Err error={error} />
    </>
  );
}

/** One variety row to edit (or, with no `variety`, the row that adds one). */
export function VarietyEditRow({ id, variety: v, onSaved }: { id: number; variety?: EditionVariety; onSaved: Saved }) {
  const [name, setName] = useState(v?.name ?? '');
  const [dur, setDur] = useState(v?.durationDays == null ? '' : String(v.durationDays));
  const [fm, setFm] = useState(split(v?.sowingFrom ?? null)[0]);
  const [fd, setFd] = useState(split(v?.sowingFrom ?? null)[1]);
  const [tm, setTm] = useState(split(v?.sowingTo ?? null)[0]);
  const [td, setTd] = useState(split(v?.sowingTo ?? null)[1]);
  const { busy, error, run } = useAction(onSaved);
  const body = { name, durationDays: dur.trim() === '' ? null : Number(dur), sowingFrom: join(fm, fd), sowingTo: join(tm, td) };
  const dirty = !v || name !== v.name || body.durationDays !== v.durationDays || body.sowingFrom !== v.sowingFrom || body.sowingTo !== v.sowingTo;
  const save = () => run(() => (v ? changeVariety(id, v.id, body) : addVariety(id, body)),
    v ? undefined : () => { setName(''); setDur(''); setFm(''); setFd(''); setTm(''); setTd(''); });
  const remove = () => {
    if (!v || !window.confirm(`Delete the variety "${v.name}"? This cannot be undone.`)) return;
    run(() => deleteVariety(id, v.id));
  };
  return (
    <>
      <tr>
        <td><input value={name} onChange={(e) => setName(e.target.value)} placeholder={v ? undefined : 'New variety'} aria-label="Variety name" maxLength={100} /></td>
        <td><input className="day" type="number" min={1} value={dur} onChange={(e) => setDur(e.target.value)} aria-label="Days to maturity" /></td>
        <td>
          <span className="row wrap">
            <MonthDayPick label="Sowing from" month={fm} day={fd} onMonth={setFm} onDay={setFd} /> to
            <MonthDayPick label="Sowing to" month={tm} day={td} onMonth={setTm} onDay={setTd} />
          </span>
        </td>
        <td className="nowrap">
          <button type="button" className="btn btn-small" disabled={busy || !dirty || !name.trim()} onClick={save}>{v ? 'Save' : 'Add variety'}</button>
          {v && <button type="button" className="btn ghost btn-small" disabled={busy} onClick={remove}>Delete</button>}
        </td>
      </tr>
      {error && <tr><td colSpan={4}><Err error={error} /></td></tr>}
    </>
  );
}
