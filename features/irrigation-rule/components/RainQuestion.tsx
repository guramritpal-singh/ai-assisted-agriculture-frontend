'use client';

import { useState, type FormEvent } from 'react';
import { ErrorBox } from '@/common/components/ui';
import { useI18n } from '@/common/i18n/i18n';
import { cropRefusal } from '@/features/crop/model/refusal';
import { answerRain } from '../api/irrigationApi';
import type { RainDay, Water } from '../model/types';

/**
 * "Did it rain here?" for one day the district had rain, with Yes and No. The answer can be changed. Unless compact,
 * it also shows the answer given and takes the millimetres a farmer has measured.
 */
export function RainQuestion({ cycleId, rain, onChange, compact = false, readOnly = false }: {
  cycleId: string; rain: RainDay; onChange: (water: Water) => void; compact?: boolean; readOnly?: boolean;
}) {
  const { t, date } = useI18n();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<unknown>();
  const [saved, setSaved] = useState(false);

  async function answer(rained: boolean, mm: number | null) {
    setBusy(true);
    setError(undefined);
    setSaved(false);
    try {
      onChange(await answerRain(cycleId, rain.day, rained, mm));
      setSaved(true);
    } catch (e) {
      setError(e);
    } finally {
      setBusy(false);
    }
  }
  // Pressing the answer already given changes nothing, so measured millimetres are not lost.
  const choose = (rained: boolean) => { if (rain.rained !== rained) answer(rained, null); };
  const saveMm = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const value = (e.currentTarget.elements.namedItem('mm') as HTMLInputElement).value;
    answer(true, value === '' ? null : Number(value));
  };

  return (
    <div className="stack-sm">
      <p>{t('rainInDistrict', { date: date(rain.day), mm: Math.round(rain.estimatedMm) })} <strong>{t('rainAsk')}</strong></p>
      {!readOnly && (
        <div className="row" role="group" aria-label={`${date(rain.day)}: ${t('rainAsk')}`}>
          {[true, false].map((value) => (
            <button key={String(value)} type="button" className={`pill${rain.rained === value ? ' on' : ''}`}
                    aria-pressed={rain.rained === value} disabled={busy} onClick={() => choose(value)}>
              {t(value ? 'yes' : 'no')}
            </button>
          ))}
          {saved && <span className="ok" role="status">{t('saved')}</span>}
        </div>
      )}
      {!compact && rain.rained !== null && (
        <p className="muted">
          {t('rainYourAnswer', { answer: t(rain.rained ? 'yes' : 'no') })}
          {rain.rained && rain.mm !== null && `, ${t('weatherMm', { n: rain.mm })}`}
        </p>
      )}
      {!compact && !readOnly && rain.rained && (
        <form className="row mm-form" onSubmit={saveMm} key={rain.mm ?? 'none'}>
          <label className="field">
            <span className="field-label">{t('rainMeasured')}<em> · {t('optional')}</em></span>
            <input name="mm" type="number" min="0" max="300" step="0.1" inputMode="decimal" defaultValue={rain.mm ?? ''} />
          </label>
          <button className="btn ghost" disabled={busy}>{t('save')}</button>
        </form>
      )}
      <ErrorBox error={cropRefusal(error, t)} />
    </div>
  );
}
