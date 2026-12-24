'use client';

import { useRef, useState, type FormEvent, type ReactNode } from 'react';
import { ApiError } from '@/common/api/client';
import { useI18n } from '@/common/i18n/i18n';
import { HelpTip } from '@/features/help/components/HelpTip';

export function Loading() {
  const { t } = useI18n();
  return <p className="muted" role="status">{t('loading')}</p>;
}

export function ErrorBox({ error, retry }: { error: unknown; retry?: () => void }) {
  const { t } = useI18n();
  if (!error) return null;
  const message = error instanceof ApiError && error.status !== 0 ? error.message : t('offline');
  return (
    <div className="error" role="alert">
      <span>{message}</span>
      {retry && <button type="button" className="link" onClick={retry}>{t('retry')}</button>}
    </div>
  );
}

/** Wraps a form submit: disables the button while saving, shows server errors next to their fields and above the form. */
export function useSubmit<T>(action: (form: HTMLFormElement) => Promise<T>, onDone?: (result: T, form: HTMLFormElement) => void) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<unknown>();
  const fields = error instanceof ApiError ? error.fields : {};
  // A second submit can arrive before the button is drawn disabled.
  const running = useRef(false);
  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    if (running.current) return;
    running.current = true;
    setBusy(true);
    setError(undefined);
    try {
      onDone?.(await action(form), form);
    } catch (err) {
      setError(err);
    } finally {
      running.current = false;
      setBusy(false);
    }
  }
  return { busy, error, fields, onSubmit, setError };
}

/** help is the id of the field's entry in the farmer guide: a "?" beside the label opens it. */
export function Field({ label, hint, error, help, children }: {
  label: string; hint?: string; error?: string; help?: string; children: ReactNode;
}) {
  return (
    <label className="field">
      <span className="field-label">{label}{hint && <em> · {hint}</em>}{help && <HelpTip id={help} />}</span>
      {children}
      {error && <span className="field-error">{error}</span>}
    </label>
  );
}

export function StatusChip({ status }: { status: string }) {
  const { t } = useI18n();
  const labels: Record<string, string> = {
    pending: t('statusPending'), done: t('statusDone'), skipped: t('statusSkipped'), overdue: t('statusOverdue'),
    active: t('statusActive'), harvested: t('statusHarvested'), waiting: t('waitingExpert'),
    review: t('tipStatusReview'), live: t('tipStatusLive'), retired: t('tipStatusRetired'), draft: t('tipStatusDraft'),
    info: t('sevInfo'), warning: t('sevWarning'), urgent: t('sevUrgent'),
  };
  return <span className={`chip chip-${status}`}>{labels[status] ?? status}</span>;
}
