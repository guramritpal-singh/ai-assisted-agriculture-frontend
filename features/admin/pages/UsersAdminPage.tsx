'use client';

import { useCallback, useEffect, useState } from 'react';
import { ApiError } from '@/common/api/client';
import { useI18n } from '@/common/i18n/i18n';
import { timeInPunjab } from '@/common/lib/dates';
import { useAccount } from '@/features/account/components/AccountProvider';
import { LocationPicker } from '@/features/location/components/LocationPicker';
import type { AdminUser, NewUser, UserChange } from '../model/types';
import { createUser, deleteUser, enableUser, listUsers, resetPassword, updateUser } from '../api/adminApi';
import { AdminGate } from '../components/AdminGate';

const message = (e: unknown) => (e instanceof ApiError ? e.message : String(e));
const roles: AdminUser['role'][] = ['farmer', 'expert', 'admin'];

/** Admin: who can sign in. Add a farmer, expert or admin, set a new password for someone, or remove them. */
export default function UsersAdminPage() {
  return (
    <AdminGate title="Users" needsLibrary={false}
               intro="Everyone who can sign in. Farmers see the farmers' app, experts the expert desk and Update crop cycle, admins also this list.">
      <Users />
    </AdminGate>
  );
}

function Users() {
  const { account } = useAccount();
  const [users, setUsers] = useState<AdminUser[]>();
  const [error, setError] = useState<string>();
  const refresh = useCallback(() => listUsers().then((u) => { setUsers(u); setError(undefined); })
    .catch((e) => setError(message(e))), []);
  useEffect(() => { refresh(); }, [refresh]);

  return (
    <div className="stack-lg">
      <AddForm onAdded={refresh} />
      <section className="stack">
        <h2>People</h2>
        {error && <p className="error" role="alert">{error}</p>}
        {!users ? <p className="muted">Loading…</p> : (
          <div className="table-wrap">
            <table className="edition-table users-table">
              <thead><tr><th>Username</th><th>Name</th><th>Village</th><th>Role</th><th>Last sign-in</th><th><span className="sr-only">Actions</span></th></tr></thead>
              <tbody>
                {users.map((u) => <Row key={u.id} user={u} isMe={u.id === account?.id} onChanged={refresh} />)}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}

function AddForm({ onAdded }: { onAdded: () => void }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();
  const [fields, setFields] = useState<Record<string, string>>({});
  const [done, setDone] = useState<string>();
  const [role, setRole] = useState<AdminUser['role']>('farmer');
  const [villageId, setVillageId] = useState<number | null>(null);
  const [pickerKey, setPickerKey] = useState(0);
  const submit = async (form: HTMLFormElement) => {
    const data = new FormData(form);
    const body: NewUser = {
      username: String(data.get('username')).trim(), name: String(data.get('name')).trim(),
      role, password: String(data.get('password')),
    };
    const fatherName = String(data.get('fatherName') ?? '').trim();
    const phone = String(data.get('phone') ?? '').trim();
    if (fatherName) body.fatherName = fatherName;
    if (phone) body.phone = phone;
    if (villageId) body.villageId = villageId;
    if (role === 'farmer' && (!fatherName || !villageId)) {
      setError(!fatherName ? "A farmer needs a father's name." : 'A farmer needs a village.');
      return;
    }
    setBusy(true);
    setError(undefined);
    setFields({});
    setDone(undefined);
    try {
      await createUser(body);
      form.reset();
      setRole('farmer');
      setVillageId(null);
      setPickerKey((k) => k + 1);
      setDone(`Added ${body.username}.`);
      onAdded();
    } catch (e) {
      setError(message(e));
      if (e instanceof ApiError) setFields(e.fields);
    } finally {
      setBusy(false);
    }
  };
  return (
    <form className="card stack" onSubmit={(e) => { e.preventDefault(); submit(e.currentTarget); }}>
      <h2>Add a user</h2>
      <div className="edition-form">
        <label className="field">
          <span>Username</span>
          <input name="username" required maxLength={100} autoComplete="off" autoCapitalize="none" spellCheck={false} />
          {fields.username && <small className="field-error">{fields.username}</small>}
        </label>
        <label className="field">
          <span>Name</span>
          <input name="name" required maxLength={200} autoComplete="off" />
          {fields.name && <small className="field-error">{fields.name}</small>}
        </label>
        <label className="field">
          <span>Role</span>
          <select name="role" value={role} onChange={(e) => setRole(e.target.value as AdminUser['role'])}>{roles.map((r) => <option key={r} value={r}>{r}</option>)}</select>
          {fields.role && <small className="field-error">{fields.role}</small>}
        </label>
        <label className="field">
          <span>Password</span>
          <input name="password" type="password" required minLength={4} maxLength={200} autoComplete="new-password" />
          {fields.password && <small className="field-error">{fields.password}</small>}
        </label>
        <label className="field">
          <span>Father&apos;s name{role !== 'farmer' && ' · optional'}</span>
          <input name="fatherName" required={role === 'farmer'} maxLength={200} autoComplete="off" />
          {fields.fatherName && <small className="field-error">{fields.fatherName}</small>}
        </label>
        <label className="field">
          <span>Phone · optional</span>
          <input name="phone" type="tel" maxLength={30} autoComplete="off" />
          {fields.phone && <small className="field-error">{fields.phone}</small>}
        </label>
      </div>
      <div className="stack">
        <strong>Village{role !== 'farmer' && ' · optional'}</strong>
        <LocationPicker key={pickerKey} canAdd required={role === 'farmer'} error={fields.villageId}
                        onChange={(id) => setVillageId(id)} />
      </div>
      {error && <p className="error" role="alert">{error}</p>}
      {done && <p className="ok" role="status">{done}</p>}
      <button className="btn" disabled={busy}>{busy ? 'Adding…' : 'Add user'}</button>
    </form>
  );
}

const who = (u: Pick<AdminUser, 'name' | 'fatherName'>) => (u.fatherName ? `${u.name} s/o ${u.fatherName}` : u.name);

function Row({ user, isMe, onChanged }: { user: AdminUser; isMe: boolean; onChanged: () => void }) {
  const [resetting, setResetting] = useState(false);
  const [editing, setEditing] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();
  const [note, setNote] = useState<string>();
  const { dateWithYear } = useI18n();

  const run = async (action: () => Promise<unknown>, then?: () => void) => {
    setBusy(true);
    setError(undefined);
    setNote(undefined);
    try {
      await action();
      then?.();
    } catch (e) {
      setError(message(e));
    } finally {
      setBusy(false);
    }
  };
  const remove = () => {
    if (!window.confirm(`Delete ${user.name} (${user.username})? This erases all their fields, crops, records and questions at once. It cannot be undone.`)) return;
    run(() => deleteUser(user.id), onChanged);
  };

  return (
    <>
    <tr>
      <td>
        {user.username}{isMe && <small className="muted"> (you)</small>}
        {user.deleteAfter ? <div><span className="chip chip-overdue">Deletion on {dateWithYear(timeInPunjab(user.deleteAfter).date)}</span></div>
          : user.disabledAt && <div><span className="chip chip-retired">Switched off</span></div>}
      </td>
      <td>{who(user)}</td>
      <td>{user.village ? <>{user.village.name}, {user.village.tehsil.name}{user.village.pinCode && <small className="muted"> · {user.village.pinCode}</small>}</> : '—'}</td>
      <td><span className="badge">{user.role}</span></td>
      <td className="live">{user.lastLoginAt ? new Date(user.lastLoginAt).toLocaleString() : 'Never'}</td>
      <td>
        {resetting ? (
          <form className="row users-reset" onSubmit={(e) => {
            e.preventDefault();
            const password = String(new FormData(e.currentTarget).get('password'));
            run(() => resetPassword(user.id, password), () => { setResetting(false); setNote('Password changed.'); });
          }}>
            <input name="password" type="password" required minLength={4} maxLength={200} autoComplete="new-password"
                   placeholder="New password" aria-label={`New password for ${user.username}`} autoFocus />
            <button className="btn btn-small" disabled={busy}>Save</button>
            <button type="button" className="btn btn-small ghost" onClick={() => { setResetting(false); setError(undefined); }}>Cancel</button>
          </form>
        ) : (
          <span className="row">
            {(user.disabledAt || user.deleteAfter) && (
              <button type="button" className="btn btn-small" disabled={busy}
                      onClick={() => run(() => enableUser(user.id), onChanged)}>Switch on again</button>
            )}
            <button type="button" className="btn btn-small ghost" disabled={busy} onClick={() => setEditing(true)}>Edit</button>
            <button type="button" className="btn btn-small ghost" disabled={busy} onClick={() => { setResetting(true); setNote(undefined); }}>Reset password</button>
            <button type="button" className="btn btn-small ghost" disabled={busy || isMe} title={isMe ? 'You cannot delete yourself' : undefined} onClick={remove}>Delete</button>
          </span>
        )}
        {error && <p className="error" role="alert">{error}</p>}
        {note && <p className="ok" role="status">{note}</p>}
      </td>
    </tr>
    {editing && (
      <tr><td colSpan={6}>
        <Editor user={user} onClose={() => setEditing(false)} onSaved={() => { setEditing(false); onChanged(); }} />
      </td></tr>
    )}
    </>
  );
}

function Editor({ user, onClose, onSaved }: { user: AdminUser; onClose: () => void; onSaved: () => void }) {
  const [role, setRole] = useState(user.role);
  const [villageId, setVillageId] = useState<number | null>(user.village?.id ?? null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();
  const [fields, setFields] = useState<Record<string, string>>({});
  const submit = async (form: HTMLFormElement) => {
    const data = new FormData(form);
    const body: UserChange = { name: String(data.get('name')).trim(), role };
    const fatherName = String(data.get('fatherName') ?? '').trim();
    const phone = String(data.get('phone') ?? '').trim();
    if (fatherName) body.fatherName = fatherName;
    if (phone) body.phone = phone;
    if (villageId) body.villageId = villageId;
    setBusy(true);
    setError(undefined);
    setFields({});
    try {
      await updateUser(user.id, body);
      onSaved();
    } catch (e) {
      setError(message(e));
      if (e instanceof ApiError) setFields(e.fields);
    } finally {
      setBusy(false);
    }
  };
  return (
    <form className="card stack" onSubmit={(e) => { e.preventDefault(); submit(e.currentTarget); }}>
      <strong>Edit {user.username}</strong>
      <div className="edition-form">
        <label className="field"><span>Name</span>
          <input name="name" required maxLength={200} defaultValue={user.name} />
          {fields.name && <small className="field-error">{fields.name}</small>}</label>
        <label className="field"><span>Father&apos;s name{role !== 'farmer' && ' · optional'}</span>
          <input name="fatherName" required={role === 'farmer'} maxLength={200} defaultValue={user.fatherName ?? ''} />
          {fields.fatherName && <small className="field-error">{fields.fatherName}</small>}</label>
        <label className="field"><span>Phone · optional</span>
          <input name="phone" type="tel" maxLength={30} defaultValue={user.phone ?? ''} />
          {fields.phone && <small className="field-error">{fields.phone}</small>}</label>
        <label className="field"><span>Role</span>
          <select value={role} onChange={(e) => setRole(e.target.value as AdminUser['role'])}>
            {roles.map((r) => <option key={r} value={r}>{r}</option>)}
          </select>
          {fields.role && <small className="field-error">{fields.role}</small>}</label>
      </div>
      <div className="stack">
        <strong>Village{role !== 'farmer' && ' · optional'}</strong>
        <LocationPicker canAdd required={role === 'farmer'} initialVillageId={user.village?.id} error={fields.villageId}
                        onChange={(id) => setVillageId(id)} />
      </div>
      {error && <p className="error" role="alert">{error}</p>}
      <span className="row">
        <button className="btn btn-small" disabled={busy}>{busy ? 'Saving…' : 'Save'}</button>
        <button type="button" className="btn btn-small ghost" onClick={onClose}>Cancel</button>
      </span>
    </form>
  );
}
