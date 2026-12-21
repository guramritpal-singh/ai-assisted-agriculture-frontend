'use client';

import { useEffect, useState } from 'react';
import { ApiError } from '@/common/api/client';
import { useChoices } from '@/common/choices/choices';
import { useI18n } from '@/common/i18n/i18n';
import { HelpTip } from '@/features/help/components/HelpTip';
import { addTehsil, addVillage, getVillage, listTehsils, listVillages } from '../api/locationApi';
import type { Tehsil, Village } from '../model/types';

const NEW = '__new__';
const msg = (e: unknown) => (e instanceof ApiError ? e.message : String(e));

/**
 * District → Tehsil → Village, each list loaded when the one before is chosen. The value is the village's id.
 * initialVillageId preselects all three (read once; change `key` to start over). canAdd lets an admin add tehsils and villages.
 */
export function LocationPicker({ initialVillageId, onChange, canAdd = false, required = false, error }: {
  initialVillageId?: number | null;
  onChange: (villageId: number | null, village: Village | null) => void;
  canAdd?: boolean; required?: boolean; error?: string;
}) {
  const { t, pick, lang } = useI18n();
  const { options } = useChoices();
  const [district, setDistrict] = useState('');
  const [tehsils, setTehsils] = useState<Tehsil[]>([]);
  const [tehsilId, setTehsilId] = useState<number | null>(null);
  const [villages, setVillages] = useState<Village[]>([]);
  const [villageId, setVillageId] = useState<number | null>(null);
  const [adding, setAdding] = useState<'tehsil' | 'village' | null>(null);
  const [problem, setProblem] = useState<string>();

  // Preselect from a village the person already has.
  useEffect(() => {
    if (!initialVillageId) return;
    let live = true;
    getVillage(initialVillageId).then(async (v) => {
      const [ts, vs] = await Promise.all([listTehsils(v.district), listVillages(v.tehsil.id)]);
      if (!live) return;
      setDistrict(v.district); setTehsils(ts); setTehsilId(v.tehsil.id); setVillages(vs); setVillageId(v.id);
      onChange(v.id, vs.find((x) => x.id === v.id) ?? null);
    }).catch((e) => { if (live) setProblem(msg(e)); });
    return () => { live = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialVillageId]);

  const tehsilName = (x: Tehsil) => (lang === 'pa' && x.namePa ? x.namePa : x.name);
  const villageName = (x: Village) => (lang === 'pa' && x.namePa ? x.namePa : x.name);
  const chosen = villages.find((v) => v.id === villageId) ?? null;

  const pickDistrict = (code: string) => {
    setDistrict(code); setTehsilId(null); setTehsils([]); setVillages([]); setVillageId(null); setAdding(null); setProblem(undefined);
    onChange(null, null);
    if (code) listTehsils(code).then(setTehsils).catch((e) => setProblem(msg(e)));
  };
  const pickTehsil = (value: string) => {
    if (value === NEW) { setAdding('tehsil'); return; }
    const id = value ? Number(value) : null;
    setTehsilId(id); setVillages([]); setVillageId(null); setAdding(null); setProblem(undefined);
    onChange(null, null);
    if (id) listVillages(id).then(setVillages).catch((e) => setProblem(msg(e)));
  };
  const pickVillage = (value: string) => {
    if (value === NEW) { setAdding('village'); return; }
    const id = value ? Number(value) : null;
    setVillageId(id); setAdding(null);
    onChange(id, villages.find((v) => v.id === id) ?? null);
  };

  const added = (kind: 'tehsil' | 'village') => async (data: FormData) => {
    const name = String(data.get('name')).trim();
    const namePa = String(data.get('namePa') ?? '').trim() || undefined;
    try {
      if (kind === 'tehsil') {
        const x = await addTehsil({ district, name, namePa });
        setTehsils((l) => [...l, x]); pickTehsil(String(x.id));
      } else {
        const pinCode = String(data.get('pinCode') ?? '').trim() || undefined;
        const x = await addVillage({ tehsilId: tehsilId!, name, namePa, pinCode });
        setVillages((l) => [...l, x]); setVillageId(x.id); setAdding(null); onChange(x.id, x);
      }
      setProblem(undefined);
      return undefined;
    } catch (e) {
      return msg(e);
    }
  };

  return (
    <div className="stack">
      <div className="grid2">
        <label className="field">
          <span className="field-label">{t('district')}<HelpTip id="district" /></span>
          <select value={district} required={required} onChange={(e) => pickDistrict(e.target.value)}>
            <option value="">—</option>
            {options('district').map((c) => <option key={c.code} value={c.code}>{pick(c.labelEn, c.labelPa)}</option>)}
          </select>
        </label>
        <label className="field">
          <span className="field-label">{t('tehsil')}<HelpTip id="tehsil" /></span>
          <select value={tehsilId ?? ''} required={required} disabled={!district} onChange={(e) => pickTehsil(e.target.value)}>
            <option value="">—</option>
            {tehsils.map((x) => <option key={x.id} value={x.id}>{tehsilName(x)}</option>)}
            {canAdd && <option value={NEW}>+ New tehsil</option>}
          </select>
        </label>
        {adding === 'tehsil' && (
          <MiniForm title="New tehsil" withPin={false} onSave={added('tehsil')} onCancel={() => setAdding(null)} />
        )}
        <label className="field">
          <span className="field-label">{t('village')}<HelpTip id="village" /></span>
          <select value={villageId ?? ''} required={required} disabled={!tehsilId} onChange={(e) => pickVillage(e.target.value)}>
            <option value="">—</option>
            {villages.map((x) => <option key={x.id} value={x.id}>{villageName(x)}</option>)}
            {canAdd && <option value={NEW}>+ New village</option>}
          </select>
          {chosen && <small className="muted">{t('pinCode')}: {chosen.pinCode ?? '—'}</small>}
          {error && <span className="field-error">{error}</span>}
        </label>
        {adding === 'village' && (
          <MiniForm title="New village" withPin onSave={added('village')} onCancel={() => setAdding(null)} />
        )}
      </div>
      {problem && <p className="error" role="alert">{problem}</p>}
    </div>
  );
}

/** Admin-only inline form (English only). Not a <form>, as the picker sits inside the page's own form. */
function MiniForm({ title, withPin, onSave, onCancel }: {
  title: string; withPin: boolean; onSave: (d: FormData) => Promise<string | undefined>; onCancel: () => void;
}) {
  const [err, setErr] = useState<string>();
  const [busy, setBusy] = useState(false);
  const save = async (box: HTMLElement) => {
    const data = new FormData();
    box.querySelectorAll<HTMLInputElement>('input[name]').forEach((i) => data.set(i.name, i.value));
    if (!String(data.get('name')).trim()) { setErr('Name is required.'); return; }
    setBusy(true);
    const e = await onSave(data);
    setBusy(false);
    setErr(e);
  };
  return (
    <div className="card stack" style={{ gridColumn: '1 / -1' }} onKeyDown={(e) => {
      if (e.key === 'Enter') { e.preventDefault(); save(e.currentTarget); }
    }}>
      <strong>{title}</strong>
      <div className="grid2">
        <label className="field"><span className="field-label">Name</span><input name="name" maxLength={200} autoFocus /></label>
        <label className="field"><span className="field-label">Punjabi name · optional</span><input name="namePa" maxLength={200} /></label>
        {withPin && (
          <label className="field"><span className="field-label">PIN code · optional</span>
            <input name="pinCode" inputMode="numeric" maxLength={6} pattern="[1-9][0-9]{5}" /></label>
        )}
      </div>
      {err && <p className="error" role="alert">{err}</p>}
      <span className="row">
        <button type="button" className="btn btn-small" disabled={busy} onClick={(e) => save(e.currentTarget.closest('.card') as HTMLElement)}>{busy ? 'Adding…' : 'Add'}</button>
        <button type="button" className="btn btn-small ghost" onClick={onCancel}>Cancel</button>
      </span>
    </div>
  );
}
