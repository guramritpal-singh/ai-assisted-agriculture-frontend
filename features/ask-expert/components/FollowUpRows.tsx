'use client';

import { Field } from '@/common/components/ui';
import { useI18n } from '@/common/i18n/i18n';
import { addDays, todayInPunjab } from '@/common/lib/dates';
import type { FollowUp } from '../model/types';

const MAX_ROWS = 3;
const MAX_DAYS = 60;

/** One follow-up task as it is being typed. */
export type FollowUpRow = { key: number; title: string; days: string; note: string };

let lastKey = 0;
const newRow = (title = '', days = '', note = ''): FollowUpRow => ({ key: ++lastKey, title, days, note });

/** The rows the AI draft's proposals fill; none from an older server. */
export const rowsFrom = (list: FollowUp[] | undefined): FollowUpRow[] =>
  (list ?? []).slice(0, MAX_ROWS).map((f) => newRow(f.title, String(f.days), f.note ?? ''));

const isUsed = (row: FollowUpRow) => !!(row.title.trim() || row.note.trim());

/** The rows to send: one with neither a title nor a note is dropped. */
export const followUpsFrom = (rows: FollowUpRow[]): FollowUp[] =>
  rows.filter(isUsed).map((r) => ({ title: r.title.trim(), days: Number(r.days), note: r.note.trim() || null }));

/**
 * Up to three follow-up tasks under the answer. The inputs have no names, so formBody leaves them out; the form
 * sends them with followUpsFrom.
 */
export function FollowUpRows({ rows, onChange }: { rows: FollowUpRow[]; onChange: (rows: FollowUpRow[]) => void }) {
  const { t, dateWithYear } = useI18n();
  const today = todayInPunjab();
  const set = (key: number, change: Partial<FollowUpRow>) =>
    onChange(rows.map((r) => (r.key === key ? { ...r, ...change } : r)));

  return (
    <div className="stack follow-ups">
      <h3>{t('followUpsTitle')}</h3>
      {rows.map((row) => {
        const days = Number(row.days);
        const valid = Number.isInteger(days) && days >= 1 && days <= MAX_DAYS;
        return (
          <div key={row.key} className="stack follow-up-row">
            <Field label={t('followUpName')}>
              {/* The pattern refuses a title of spaces only. */}
              <input value={row.title} maxLength={120} required={isUsed(row)} pattern={isUsed(row) ? '.*\\S.*' : undefined}
                     placeholder={t('followUpNamePlaceholder')} onChange={(e) => set(row.key, { title: e.target.value })} />
            </Field>
            <div className="row">
              <Field label={t('followUpDays')}>
                <input type="number" inputMode="numeric" min={1} max={MAX_DAYS} step={1} value={row.days}
                       required={isUsed(row)} onChange={(e) => set(row.key, { days: e.target.value })} />
              </Field>
              {valid && <span className="muted">{t('followUpDue', { date: dateWithYear(addDays(today, days)) })}</span>}
            </div>
            <Field label={t('note')} hint={t('optional')}>
              <textarea rows={2} maxLength={500} value={row.note} onChange={(e) => set(row.key, { note: e.target.value })} />
            </Field>
            <button type="button" className="btn ghost" onClick={() => onChange(rows.filter((r) => r.key !== row.key))}>
              {t('remove')}
            </button>
          </div>
        );
      })}
      {rows.length < MAX_ROWS && (
        <button type="button" className="btn ghost" onClick={() => onChange([...rows, newRow()])}>+ {t('followUpAddRow')}</button>
      )}
    </div>
  );
}
