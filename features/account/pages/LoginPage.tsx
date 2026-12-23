'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { Suspense } from 'react';
import { ApiError } from '@/common/api/client';
import { ErrorBox, Field, useSubmit } from '@/common/components/ui';
import { useI18n } from '@/common/i18n/i18n';
import { login } from '../api/accountApi';
import { useAccount } from '../components/AccountProvider';
import { HOME } from '../model/types';

/**
 * Only a path on this site: "/today" yes, "//evil.example" and "https://…" no. A bare "/" is someone opening the app
 * rather than a page of it, so they go to their role's home page.
 */
const sameSite = (next: string | null) => (next && next !== '/' && /^\/(?![/\\])/.test(next) && !next.startsWith('/login') ? next : null);

export default function LoginPage() {
  return <Suspense><LoginForm /></Suspense>;
}

function LoginForm() {
  const { t, lang, setLang } = useI18n();
  const { reload } = useAccount();
  const router = useRouter();
  const next = sameSite(useSearchParams().get('next'));
  const form = useSubmit(
    (f) => login((f.elements.namedItem('username') as HTMLInputElement).value.trim(), (f.elements.namedItem('password') as HTMLInputElement).value),
    (account) => {
      if (account.language === 'en' || account.language === 'pa') setLang(account.language);
      reload();
      router.replace(next ?? HOME[account.role]);
    },
  );
  // The server's wording is English only, so the messages come from here. Offline (status 0) keeps the general line.
  const error = form.error instanceof ApiError && form.error.status !== 0
    ? new ApiError(t(form.error.status === 401 ? 'wrongLogin' : 'loginFailed'), form.error.status) : form.error;

  return (
    <div className="login stack-lg">
      <div className="login-brand">
        <span className="brand-mark" aria-hidden />
        <strong>{t('appName')}</strong>
        <small>{t('tagline')}</small>
      </div>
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
        <button className="btn" disabled={form.busy}>{form.busy ? t('signingIn') : t('signIn')}</button>
      </form>
      <button type="button" className="link" onClick={() => setLang(lang === 'en' ? 'pa' : 'en')} lang={lang === 'en' ? 'pa' : 'en'}>
        {t('switchLanguage')}
      </button>
    </div>
  );
}
