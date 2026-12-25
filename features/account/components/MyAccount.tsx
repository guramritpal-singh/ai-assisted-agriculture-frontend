'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { ApiError } from '@/common/api/client';
import { useChoices } from '@/common/choices/choices';
import { ErrorBox, Field, Loading, useSubmit } from '@/common/components/ui';
import { useLoad } from '@/common/hooks/useLoad';
import { useI18n } from '@/common/i18n/i18n';
import { addDays, timeInPunjab, todayInPunjab } from '@/common/lib/dates';
import { PageDialog } from '@/features/crop/components/PageDialog';
import { disablePush } from '@/features/notification/push';
import { deleteAccount, disableAccount, myAccountPath } from '../api/accountApi';
import type { MyAccountDetails } from '../model/types';

/** The profile's "My account" section: who the person is, what is held about them, and for a farmer, leaving. */
export function MyAccount() {
  const { t, dateWithYear } = useI18n();
  const { label } = useChoices();
  const account = useLoad<MyAccountDetails>(myAccountPath);
  const [open, setOpen] = useState<'off' | 'delete'>();
  const a = account.data;

  if (!a) return account.error ? <ErrorBox error={account.error} retry={account.reload} /> : <Loading />;
  const signedIn = a.lastLoginAt ? timeInPunjab(a.lastLoginAt) : null;
  const rows = [
    [t('farmerName'), a.name],
    [t('username'), a.username],
    [t('phone'), a.phone],
    [t('village'), a.villageName],
    [t('district'), a.district && label('district', a.district)],
    [t('accountCreated'), dateWithYear(timeInPunjab(a.createdAt).date)],
    [t('accountLastSignIn'), signedIn && `${dateWithYear(signedIn.date)}, ${signedIn.time} IST`],
  ];

  return (
    <section className="card stack">
      <h2>{t('myAccount')}</h2>
      <dl className="stack">
        {rows.map(([term, value]) => <div key={term}><dt className="muted">{term}</dt><dd><strong>{value || '—'}</strong></dd></div>)}
      </dl>
      <h3>{t('accountHolds')}</h3>
      <Holds holds={a.holds} />
      {a.role === 'farmer' ? (
        <div className="row">
          <button type="button" className="btn ghost" onClick={() => setOpen('off')}>{t('switchOffAccount')}</button>
          <button type="button" className="btn danger" onClick={() => setOpen('delete')}>{t('deleteData')}</button>
        </div>
      ) : <p className="muted">{t('staffAccountNote')}</p>}
      {open === 'off' && <SwitchOffDialog onClose={() => setOpen(undefined)} />}
      {open === 'delete' && <DeleteDialog holds={a.holds} onClose={() => setOpen(undefined)} />}
    </section>
  );
}

function Holds({ holds, withAccount = false }: { holds: MyAccountDetails['holds']; withAccount?: boolean }) {
  const { t } = useI18n();
  return (
    <ul>
      <li>{t('holdsFields')}: {holds.fields}</li>
      <li>{t('holdsCrops')}: {holds.crops}</li>
      <li>{t('holdsRecords')}: {holds.records}</li>
      <li>{t('holdsQuestions')}: {holds.questions}</li>
      <li>{t('holdsChats')}: {holds.chats}</li>
      {withAccount && <li>{t('yourAccount')}</li>}
    </ul>
  );
}

/** The server has signed the person out: stop this device's notifications and go to the login page, which says what happened. */
async function leave(query: string) {
  await disablePush();
  window.location.assign('/login?' + query);
}

function SwitchOffDialog({ onClose }: { onClose: () => void }) {
  const { t } = useI18n();
  return (
    <PageDialog title={t('switchOffTitle')} onClose={onClose}>
      <div className="stack">
        <h2>{t('switchOffTitle')}</h2>
        <p>{t('switchOffExplain')}</p>
        <PasswordForm submit={t('switchOff')} action={async (password) => {
          await disableAccount(password);
          await leave('done=off');
        }} />
      </div>
    </PageDialog>
  );
}

function DeleteDialog({ holds, onClose }: { holds: MyAccountDetails['holds']; onClose: () => void }) {
  const { t, dateWithYear } = useI18n();
  const [confirming, setConfirming] = useState(false);
  return (
    <PageDialog title={t('deleteDataTitle')} onClose={onClose}>
      <div className="stack">
        <h2>{t('deleteDataTitle')}</h2>
        {!confirming ? (
          <>
            <p>{t('deleteWillErase')}</p>
            <Holds holds={holds} withAccount />
            <p>{t('deleteAnswersToo')}</p>
            <p><strong>{t('deleteWhen', { date: dateWithYear(addDays(todayInPunjab(), 60)) })}</strong></p>
            <p className="muted">{t('deleteBackups')}</p>
            <Actions>
              <button type="button" className="btn" onClick={() => setConfirming(true)}>{t('continueLabel')}</button>
            </Actions>
          </>
        ) : (
          <>
            <p>{t('deletePasswordPrompt')}</p>
            <PasswordForm submit={t('deleteData')} danger action={async (password) => {
              const { deleteAfter } = await deleteAccount(password);
              await leave('done=delete&on=' + encodeURIComponent(deleteAfter));
            }} />
          </>
        )}
      </div>
    </PageDialog>
  );
}

/** A dialog's buttons, with Cancel shutting it the same way the ✕ does. */
function Actions({ children }: { children: ReactNode }) {
  const { t } = useI18n();
  return (
    <div className="row">
      <button type="button" className="btn ghost" onClick={(e) => e.currentTarget.closest('dialog')?.close()}>{t('cancel')}</button>
      {children}
    </div>
  );
}

function PasswordForm({ submit, danger = false, action }: {
  submit: string; danger?: boolean; action: (password: string) => Promise<void>;
}) {
  const { t } = useI18n();
  const input = useRef<HTMLInputElement>(null);
  // After the dialog has opened, which would otherwise take the focus to its close button.
  useEffect(() => {
    const frame = requestAnimationFrame(() => input.current?.focus());
    return () => cancelAnimationFrame(frame);
  }, []);
  const form = useSubmit((f) => action((f.elements.namedItem('password') as HTMLInputElement).value));
  const wrong = form.error instanceof ApiError && form.error.status === 403;
  return (
    <form className="stack" onSubmit={form.onSubmit}>
      <Field label={t('password')}>
        <input ref={input} name="password" type="password" required maxLength={200} autoComplete="current-password" />
      </Field>
      <ErrorBox error={wrong ? new ApiError(t('wrongPassword'), 403) : form.error} />
      <Actions>
        <button className={danger ? 'btn danger' : 'btn'} disabled={form.busy}>{submit}</button>
      </Actions>
    </form>
  );
}
