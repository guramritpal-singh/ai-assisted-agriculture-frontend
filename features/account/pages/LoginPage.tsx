'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useRef, useState } from 'react';
import { ApiError } from '@/common/api/client';
import { ErrorBox, Field, useSubmit } from '@/common/components/ui';
import { useI18n } from '@/common/i18n/i18n';
import { timeInPunjab } from '@/common/lib/dates';
import { languageSync } from '@/features/profile/api/farmerApi';
import { cancelDeletion, login } from '../api/accountApi';
import { useAccount } from '../components/AccountProvider';
import { HOME, type Account } from '../model/types';

/**
 * Only a path on this site: "/today" yes, "//evil.example" and "https://…" no. A bare "/" is someone opening the app
 * rather than a page of it, so they go to their role's home page.
 */
const sameSite = (next: string | null) => (next && next !== '/' && /^\/(?![/\\])/.test(next) && !next.startsWith('/login') ? next : null);

export default function LoginPage() {
  return <Suspense><LoginForm /></Suspense>;
}

function LoginForm() {
  const { t, lang, setLang, dateWithYear } = useI18n();
  const { reload } = useAccount();
  const router = useRouter();
  const params = useSearchParams();
  const next = sameSite(params.get('next'));
  const day = (instant: string) => dateWithYear(timeInPunjab(instant).date);
  // Set when signing in was refused because the data is waiting to be deleted: the day it will be.
  const [pending, setPending] = useState<string>();
  // Which of the two submit buttons was pressed.
  const cancelling = useRef(false);
  // The language picked on this screen, if any.
  const picked = useRef<'en' | 'pa'>(undefined);
  const switchLanguage = () => {
    picked.current = lang === 'en' ? 'pa' : 'en';
    setLang(picked.current);
  };
  const form = useSubmit(
    async (f) => {
      const username = (f.elements.namedItem('username') as HTMLInputElement).value.trim();
      const password = (f.elements.namedItem('password') as HTMLInputElement).value;
      const cancel = cancelling.current;
      try {
        return await (cancel ? cancelDeletion : login)(username, password);
      } catch (e) {
        if (e instanceof ApiError && e.data.code === 'deletion_pending') setPending(String(e.data.deleteAfter));
        // 409: nothing is waiting to be deleted any more, so there is nothing to cancel.
        else if (!cancel || (e instanceof ApiError && e.status === 409)) setPending(undefined);
        throw e;
      }
    },
    (account: Account) => {
      const language = languageSync.atSignIn(account, picked.current);
      if (language) setLang(language);
      reload();
      router.replace(next ?? HOME[account.role]);
    },
  );
  const code = form.error instanceof ApiError ? form.error.data.code : undefined;
  const disabled = code === 'account_disabled' ? t('switchedOffNotice') : undefined;
  // The server's wording is English only, so the messages come from here. Offline (status 0) keeps the general line.
  const error = disabled || code === 'deletion_pending' ? undefined
    : form.error instanceof ApiError && form.error.status !== 0
      ? new ApiError(t(form.error.status === 401 ? 'wrongLogin' : 'loginFailed'), form.error.status) : form.error;
  // What the profile page did before it sent the person here.
  const done = params.get('done');
  const on = params.get('on') ?? '';
  const notice = done === 'off' ? t('switchedOffNotice')
    : done === 'delete' && !Number.isNaN(Date.parse(on)) ? t('deletionNotice', { date: day(on) }) : undefined;

  return (
    <div className="login stack-lg">
      <div className="login-brand">
        <span className="brand-mark" aria-hidden />
        <strong>{t('appName')}</strong>
        <small>{t('tagline')}</small>
      </div>
      {notice && !pending && <p className="notice" role="status">{notice}</p>}
      <form className="card stack" onSubmit={form.onSubmit}>
        <h1>{t('signInTitle')}</h1>
        <Field label={t('username')}>
          <input name="username" required maxLength={100} autoComplete="username" autoCapitalize="none" autoCorrect="off"
                 spellCheck={false} autoFocus />
        </Field>
        <Field label={t('password')}>
          <input name="password" type="password" required maxLength={200} autoComplete="current-password" />
        </Field>
        <ErrorBox error={error} />
        {disabled && <p className="notice" role="alert">{disabled}</p>}
        {pending && <p className="notice" role="alert">{t('deletionPending', { date: day(pending) })}</p>}
        <button className="btn" disabled={form.busy} onClick={() => { cancelling.current = false; }}>
          {form.busy ? t('signingIn') : t('signIn')}
        </button>
        {pending && (
          <button className="btn ghost" disabled={form.busy} onClick={() => { cancelling.current = true; }}>
            {t('cancelDeletion')}
          </button>
        )}
      </form>
      <button type="button" className="link" onClick={switchLanguage} lang={lang === 'en' ? 'pa' : 'en'}>
        {t('switchLanguage')}
      </button>
    </div>
  );
}
