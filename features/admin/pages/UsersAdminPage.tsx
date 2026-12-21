'use client';

import { useCallback, useEffect, useState } from 'react';
import { ApiError } from '@/common/api/client';
import { useAccount } from '@/features/account/components/AccountProvider';
import type { AdminUser, NewUser } from '../model/types';
import { createUser, deleteUser, listUsers, resetPassword } from '../api/adminApi';
import { AdminGate } from '../components/AdminGate';

const message = (e: unknown) => (e instanceof ApiError ? e.message : String(e));
const roles: AdminUser['role'][] = ['farmer', 'expert', 'admin'];

/** Admin: who can sign in. Add a farmer, expert or admin, set a new password for someone, or remove them. */
export default function UsersAdminPage() {
  return (
    <AdminGate title="Users" needsLibrary={false} adminOnly
               intro="Everyone who can sign in. Farmers see the farmers' app, experts the expert desk and admin pages, admins also this list.">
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
              <thead><tr><th>Username</th><th>Name</th><th>Role</th><th>Last sign-in</th><th><span className="sr-only">Actions</span></th></tr></thead>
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
  const submit = async (form: HTMLFormElement) => {
    const data = new FormData(form);
    const body: NewUser = {
      username: String(data.get('username')).trim(), name: String(data.get('name')).trim(),
      role: data.get('role') as NewUser['role'], password: String(data.get('password')),
    };
    setBusy(true);
    setError(undefined);
    setFields({});
    setDone(undefined);
    try {
      await createUser(body);
      form.reset();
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
          <select name="role" defaultValue="farmer">{roles.map((r) => <option key={r} value={r}>{r}</option>)}</select>
          {fields.role && <small className="field-error">{fields.role}</small>}
        </label>
        <label className="field">
          <span>Password</span>
          <input name="password" type="password" required minLength={4} maxLength={200} autoComplete="new-password" />
          {fields.password && <small className="field-error">{fields.password}</small>}
        </label>
      </div>
      {error && <p className="error" role="alert">{error}</p>}
      {done && <p className="ok" role="status">{done}</p>}
      <button className="btn" disabled={busy}>{busy ? 'Adding…' : 'Add user'}</button>
    </form>
  );
}

function Row({ user, isMe, onChanged }: { user: AdminUser; isMe: boolean; onChanged: () => void }) {
  const [resetting, setResetting] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();
  const [note, setNote] = useState<string>();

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
    if (!window.confirm(`Delete ${user.name} (${user.username})? They will no longer be able to sign in.`)) return;
    run(() => deleteUser(user.id), onChanged);
  };

  return (
    <tr>
      <td>{user.username}{isMe && <small className="muted"> (you)</small>}</td>
      <td>{user.name}</td>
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
            <button type="button" className="btn btn-small ghost" disabled={busy} onClick={() => { setResetting(true); setNote(undefined); }}>Reset password</button>
            <button type="button" className="btn btn-small ghost" disabled={busy || isMe} title={isMe ? 'You cannot delete yourself' : undefined} onClick={remove}>Delete</button>
          </span>
        )}
        {error && <p className="error" role="alert">{error}</p>}
        {note && <p className="ok" role="status">{note}</p>}
      </td>
    </tr>
  );
}
