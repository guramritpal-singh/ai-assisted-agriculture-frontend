'use client';

import { useCallback, useState } from 'react';
import { ErrorBox, Loading } from '@/common/components/ui';
import { useAutoRefresh } from '@/common/hooks/useAutoRefresh';
import { useLoad } from '@/common/hooks/useLoad';
import { useI18n, type Key } from '@/common/i18n/i18n';
import { timeInPunjab, todayInPunjab } from '@/common/lib/dates';
import { activeSessionsPath, sessionDaysPath, sessionUsersPath, signOutSession } from '../api/adminApi';
import { AdminGate } from '../components/AdminGate';
import { activity, byLastActive, dayStrip, duration, matching, since } from '../model/sessions';
import type { ActiveSession, AdminUser, SessionClient, SessionDay, SessionUser } from '../model/types';

const REFRESH_MS = 30_000;
const ROLE: Record<AdminUser['role'], Key> = { farmer: 'sessionsFarmer', expert: 'sessionsExpert', admin: 'sessionsAdmin' };
const CLIENT: Record<SessionClient, Key> = { android: 'sessionsAndroid', web: 'sessionsWeb', other: 'sessionsOther' };

/** Admin: whether people are really using the app, and who is signed in now. */
export default function SessionsAdminPage() {
  const { t } = useI18n();
  return (
    <AdminGate title={t('navSessions')} intro={t('sessionsIntro')} needsLibrary={false}>
      <Sessions />
    </AdminGate>
  );
}

function Sessions() {
  const people = useLoad<SessionUser[]>(sessionUsersPath, { keepDataOnError: true });
  const sessions = useLoad<ActiveSession[]>(activeSessionsPath, { keepDataOnError: true });
  const { reload: reloadPeople } = people;
  const { reload: reloadSessions } = sessions;
  const reload = useCallback(() => { reloadPeople(); reloadSessions(); }, [reloadPeople, reloadSessions]);
  useAutoRefresh(reload, REFRESH_MS);
  return (
    <div className="stack-lg">
      <People people={people.data} error={people.error} retry={reloadPeople} />
      <SignedIn sessions={sessions.data} error={sessions.error} retry={reloadSessions} onSignedOut={reload} />
    </div>
  );
}

/** A moment as its Punjab date and time, marked IST so nobody reads it as their own clock. */
function useExact() {
  const { dateWithYear } = useI18n();
  return (instant: string) => {
    const at = timeInPunjab(instant);
    return `${dateWithYear(at.date)}, ${at.time} IST`;
  };
}

/** How long ago, with the exact time on hover. */
function Ago({ instant }: { instant: string }) {
  const { t } = useI18n();
  const exact = useExact();
  const { key, n } = since(instant, Date.now());
  return <time dateTime={instant} title={exact(instant)}>{t(key, { n })}</time>;
}

/** Minutes of use as a short length of time, or a dash from a server that does not count them. */
function Minutes({ minutes }: { minutes?: number }) {
  const { t } = useI18n();
  const length = duration(minutes);
  return <>{length ? t(length.key, { h: length.h, n: length.n }) : '—'}</>;
}

function Client({ client, version }: { client: SessionClient; version?: string | null }) {
  const { t } = useI18n();
  return <span className="badge">{t(CLIENT[client])}{client === 'android' && version ? ` ${version}` : ''}</span>;
}

function People({ people, error, retry }: { people?: SessionUser[]; error?: unknown; retry: () => void }) {
  const { t } = useI18n();
  const [role, setRole] = useState<AdminUser['role'] | 'all'>('all');
  const [text, setText] = useState('');
  const [open, setOpen] = useState<number>();
  const counts = people && activity(people, todayInPunjab());
  const shown = people && byLastActive(matching(people, role, text));

  return (
    <section className="stack">
      {counts && <p role="status"><strong>{t('sessionsSummary', counts)}</strong></p>}
      <h2>{t('sessionsPeople')}</h2>
      <ErrorBox error={error} retry={retry} />
      {!people || !shown ? (!error && <Loading />) : (
        <>
          <div className="edition-form">
            <label className="field">
              <span>{t('sessionsSearch')}</span>
              <input type="search" value={text} onChange={(e) => setText(e.target.value)} autoComplete="off" />
            </label>
            <label className="field">
              <span>{t('sessionsRole')}</span>
              <select value={role} onChange={(e) => setRole(e.target.value as AdminUser['role'] | 'all')}>
                <option value="all">{t('sessionsAllRoles')}</option>
                {(Object.keys(ROLE) as AdminUser['role'][]).map((r) => <option key={r} value={r}>{t(ROLE[r])}</option>)}
              </select>
            </label>
          </div>
          {shown.length === 0 ? <p className="muted">{t(people.length === 0 ? 'sessionsNoPeople' : 'sessionsNoMatch')}</p> : (
            <div className="table-wrap">
              <table className="edition-table">
                <thead>
                  <tr>
                    <th>{t('sessionsPerson')}</th><th>{t('sessionsRole')}</th><th>{t('sessionsUses')}</th>
                    <th>{t('sessionsLastActive')}</th><th>{t('sessionsLastSignIn')}</th><th>{t('sessionsDays7')}</th>
                    <th>{t('sessionsDays30')}</th><th>{t('sessionsMinutes7')}</th><th>{t('sessionsSignedInCount')}</th>
                  </tr>
                </thead>
                <tbody>
                  {shown.map((p) => (
                    <Person key={p.userId} person={p} open={open === p.userId}
                            toggle={() => setOpen((o) => (o === p.userId ? undefined : p.userId))} />
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
    </section>
  );
}

function Person({ person, open, toggle }: { person: SessionUser; open: boolean; toggle: () => void }) {
  const { t } = useI18n();
  const exact = useExact();
  return (
    <>
      {/* The whole row opens the days; the name is the button for the keyboard, and its click reaches the row. */}
      <tr className="session-row" onClick={toggle}>
        <td>
          <button type="button" className="link" aria-expanded={open}>{person.name}</button>
          <small className="muted block">({person.username})</small>
        </td>
        <td><span className="badge">{t(ROLE[person.role])}</span></td>
        <td>
          {person.clients.length === 0 ? '—' : (
            <span className="row">{person.clients.map((c) => <Client key={c} client={c} version={person.appVersion} />)}</span>
          )}
        </td>
        <td className="live">{person.lastActiveAt ? <Ago instant={person.lastActiveAt} /> : '—'}</td>
        <td className="live">
          {person.lastLoginAt ? exact(person.lastLoginAt) : <span className="badge badge-due">{t('sessionsNeverSignedIn')}</span>}
        </td>
        <td>{person.activeDays7}</td>
        <td>{person.activeDays30}</td>
        <td className="live"><Minutes minutes={person.activeMinutes7} /></td>
        <td>{person.activeSessions}</td>
      </tr>
      {open && <tr><td colSpan={9}><Days userId={person.userId} name={person.name} /></td></tr>}
    </>
  );
}

/** One person's last 30 days: a square per day, then what each used day had. */
function Days({ userId, name }: { userId: number; name: string }) {
  const { t, dateWithYear } = useI18n();
  const days = useLoad<SessionDay[]>(sessionDaysPath(userId), { keepDataOnError: true });
  useAutoRefresh(days.reload, REFRESH_MS);
  return (
    <div className="stack">
      <strong>{t('sessionsDaysTitle', { name })}</strong>
      <ErrorBox error={days.error} retry={days.reload} />
      {!days.data ? (!days.error && <Loading />) : (
        <>
          <div className="day-strip" aria-hidden>
            {dayStrip(days.data, todayInPunjab()).map((d) => (
              <span key={d.day} className={d.used ? 'used' : undefined} title={dateWithYear(d.day)} />
            ))}
          </div>
          {days.data.length === 0 ? <p className="muted">{t('sessionsNoDays')}</p> : (
            <table className="edition-table">
              <thead>
                <tr><th>{t('sessionsDay')}</th><th>{t('sessionsUses')}</th><th>{t('sessionsTimes')}</th><th>{t('sessionsMinutes')}</th>
                  <th>{t('sessionsRequests')}</th></tr>
              </thead>
              <tbody>
                {days.data.map((d) => (
                  <tr key={`${d.day} ${d.client}`}>
                    <td>{dateWithYear(d.day)}</td>
                    <td><Client client={d.client} /></td>
                    <td>{timeInPunjab(d.firstSeenAt).time}–{timeInPunjab(d.lastSeenAt).time} IST</td>
                    <td><Minutes minutes={d.minutes} /></td>
                    <td>{d.requests}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </>
      )}
    </div>
  );
}

function SignedIn({ sessions, error, retry, onSignedOut }: {
  sessions?: ActiveSession[]; error?: unknown; retry: () => void; onSignedOut: () => void;
}) {
  const { t } = useI18n();
  const exact = useExact();
  const [busy, setBusy] = useState<ActiveSession['id']>();
  const [failed, setFailed] = useState<unknown>();

  async function signOut(s: ActiveSession) {
    if (!window.confirm(t('sessionsSignOutConfirm', { name: s.name }))) return;
    setBusy(s.id);
    setFailed(undefined);
    try {
      await signOutSession(s.id);
    } catch (e) {
      setFailed(e);
    } finally {
      setBusy(undefined);
      // Also after a failure: the session may already be gone.
      onSignedOut();
    }
  }

  return (
    // Folded away by default: the heading opens and closes it, and says how many are signed in.
    <details className="stack fold-section">
      <summary>
        <h2>
          {t('sessionsSignedInNow')}
          {sessions && <span className="fold-count"> ({sessions.length})</span>}
        </h2>
      </summary>
      <ErrorBox error={error} retry={retry} />
      <ErrorBox error={failed} />
      {!sessions ? (!error && <Loading />) : sessions.length === 0 ? <p className="muted">{t('sessionsNoneSignedIn')}</p> : (
        <div className="table-wrap">
          <table className="edition-table">
            <thead>
              <tr>
                <th>{t('sessionsPerson')}</th><th>{t('sessionsUses')}</th><th>{t('sessionsSince')}</th>
                <th>{t('sessionsLastSeen')}</th><th>{t('sessionsExpires')}</th><th aria-label={t('signOut')} />
              </tr>
            </thead>
            <tbody>
              {[...sessions].sort((a, b) => Date.parse(b.lastSeenAt) - Date.parse(a.lastSeenAt)).map((s) => (
                <tr key={s.id}>
                  <td>{s.name}<small className="muted block">({s.username})</small></td>
                  <td><Client client={s.client} version={s.appVersion} /></td>
                  <td className="live">{exact(s.createdAt)}</td>
                  <td className="live"><Ago instant={s.lastSeenAt} /></td>
                  <td className="live">{exact(s.expiresAt)}</td>
                  <td>
                    <button type="button" className="btn btn-small ghost" disabled={s.current || busy !== undefined}
                            onClick={() => signOut(s)}>{t('signOut')}</button>
                    {s.current && <small className="muted block">{t('sessionsThisOne')}</small>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </details>
  );
}
