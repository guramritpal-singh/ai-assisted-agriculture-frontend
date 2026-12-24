'use client';

import { useState } from 'react';
import { ErrorBox } from '@/common/components/ui';
import { useI18n } from '@/common/i18n/i18n';
import { shiftTasks } from '../api/cropApi';
import { termsFor } from '../model/cropTerms';
import { cropRefusal } from '../model/refusal';
import type { Calendar } from '../model/types';

/** What an offer is about: a new stage report or a different gap makes a new one. */
const offerKey = (c: Calendar) => [c.cycleId, c.reportedStage?.code, c.reportedStageSince, c.stageGap].join('|');

/** When the reported stage is away from the dates: offers to move the tasks still to do, and to move them back. */
export function ShiftOffer({ calendar, onChange }: { calendar: Calendar; onChange: (calendar: Calendar) => void }) {
  const { t } = useI18n();
  const [hidden, setHidden] = useState<string>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<unknown>();
  // With no stage reported there is nothing to be away from the dates.
  const gap = calendar.reportedStage === null ? null : calendar.stageGap ?? null;
  const shifted = calendar.shiftDays ?? 0;
  const offer = gap !== null && !!calendar.canShift && hidden !== offerKey(calendar);
  const farOff = gap !== null && !calendar.canShift;
  if (calendar.status === 'harvested' || (!offer && !farOff && !shifted)) return null;

  async function shift(days: number) {
    setBusy(true);
    setError(undefined);
    try {
      const next = await shiftTasks(calendar.cycleId, days);
      // Back on PAU's days the gap is there again: do not offer it again until a new report.
      if (days === 0) setHidden(offerKey(next));
      onChange(next);
    } catch (e) {
      setError(e);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="stack">
      {offer && (
        <div className="notice stack" role="status">
          <p>{t(gap > 0 ? 'shiftBehind' : 'shiftAhead', { n: Math.abs(gap) })}</p>
          <small className="muted">{t('shiftStays')}</small>
          <div className="row">
            <button type="button" className="btn" disabled={busy} onClick={() => shift(shifted + gap)}>{t('shiftMove')}</button>
            <button type="button" className="btn ghost" disabled={busy} onClick={() => setHidden(offerKey(calendar))}>{t('shiftNotNow')}</button>
          </div>
        </div>
      )}
      {farOff && (
        <p className="notice" role="status">{t(termsFor(calendar.cropCode).checkDate, { n: Math.abs(gap) })}</p>
      )}
      {!offer && !!shifted && (
        <p className="muted">
          {t(shifted > 0 ? 'movedLater' : 'movedEarlier', { n: Math.abs(shifted) })}{' '}
          <button type="button" className="link" disabled={busy} onClick={() => shift(0)}>{t('backToPauDates')}</button>
        </p>
      )}
      <ErrorBox error={cropRefusal(error, t)} />
    </div>
  );
}
