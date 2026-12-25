'use client';

import Link from 'next/link';
import { useState } from 'react';
import { ErrorBox, Loading } from '@/common/components/ui';
import { useLoad } from '@/common/hooks/useLoad';
import { useI18n } from '@/common/i18n/i18n';
import { timeInPunjab } from '@/common/lib/dates';
import { ConfidenceTag } from '@/features/advice-check/components/ConfidenceTag';
import { problemReportsPath, setProblemStatus } from '@/features/problem-report/api/problemReportApi';
import { REASON_KEYS, REASONS } from '@/features/problem-report/model/reasons';
import type { DeskReport, ProblemGroup, ProblemStatus } from '@/features/problem-report/model/types';
import { StaffOnly } from '../components/StaffOnly';

const STATUS_KEYS = { open: 'prOpen', fixed: 'prFixed', dismissed: 'prDismissed' } as const;
const STATE_KEYS = { shown: 'adviceStateShown', low: 'adviceStateLow', checking: 'adviceStateChecking', hidden: 'adviceStateHidden' } as const;

/** Farmers' reports that something is wrong with a task, grouped by task. The expert fixes the crop cycle by hand. */
export default function ProblemReportsPage() {
  return (
    <StaffOnly>
      <ProblemReports />
    </StaffOnly>
  );
}

function ProblemReports() {
  const { t } = useI18n();
  const [status, setStatus] = useState<ProblemStatus>('open');
  const list = useLoad<ProblemGroup[]>(problemReportsPath(status), { keepDataOnError: true });
  return (
    <div className="stack-lg">
      <h1>{t('prHeading')}</h1>
      <div className="tabs">
        {(Object.keys(STATUS_KEYS) as ProblemStatus[]).map((s) => (
          <button key={s} type="button" className={s === status ? 'on' : undefined} aria-pressed={s === status}
                  onClick={() => setStatus(s)}>{t(STATUS_KEYS[s])}</button>
        ))}
      </div>
      <ErrorBox error={list.error} retry={list.reload} />
      {!list.data ? !list.error && <Loading /> : list.data.length === 0 ? <p className="muted">{t('prEmpty')}</p> : (
        <ul className="stack">
          {list.data.map((g) => <Group key={g.templateId} group={g} onChanged={list.reload} />)}
        </ul>
      )}
    </div>
  );
}

function Group({ group: g, onChanged }: { group: ProblemGroup; onChanged: () => void }) {
  const { t, pick, dateWithYear } = useI18n();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<unknown>();
  const open = g.reports.filter((r) => r.status === 'open').map((r) => r.id);
  const day = (instant: string) => dateWithYear(timeInPunjab(instant).date);

  async function act(ids: string[], status: 'fixed' | 'dismissed') {
    setBusy(true);
    setError(undefined);
    try {
      await setProblemStatus(ids, status);
    } catch (e) {
      setError(e);
    } finally {
      // Reload even after a failure: someone else may have dealt with these meanwhile.
      onChanged();
      setBusy(false);
    }
  }

  return (
    <li className="card stack">
      <div className="row between">
        <strong>{pick(g.cropEn, g.cropPa)} · {pick(g.titleEn, g.titlePa)}</strong>
        <span>{g.count === 1 ? t('prCountOne') : t('prCount', { n: g.count })}</span>
      </div>
      <div className="row">
        {REASONS.filter((r) => g.reasons[r]).map((r) => (
          <span key={r} className="chip chip-pending">{t(REASON_KEYS[r])} {g.reasons[r]}</span>
        ))}
      </div>
      <p className="muted">{t('prLatest', { date: day(g.latestAt) })}</p>
      <details className="task-more">
        <summary>{t('prShowReports')}</summary>
        <ul className="stack">
          {g.reports.map((r) => (
            <Report key={r.id} report={r} date={day(r.createdAt)} busy={busy} onAct={(s) => act([r.id], s)} />
          ))}
        </ul>
      </details>
      <div className="row">
        {open.length > 0 && (
          <>
            <button type="button" className="btn" disabled={busy} onClick={() => act(open, 'fixed')}>{t('prFixAll')}</button>
            <button type="button" className="btn ghost" disabled={busy} onClick={() => act(open, 'dismissed')}>{t('prDismissAll')}</button>
          </>
        )}
        {/* The edition the task came from, where known; else the crop tiles. */}
        <Link className="link" href={g.editionId ? `/manage-crops?id=${encodeURIComponent(g.editionId)}` : '/manage-crops'}>
          {t('prOpenCycle')} →
        </Link>
      </div>
      <ErrorBox error={error} />
    </li>
  );
}

function Report({ report: r, date, busy, onAct }: {
  report: DeskReport; date: string; busy: boolean; onAct: (status: 'fixed' | 'dismissed') => void;
}) {
  const { t } = useI18n();
  const state = r.adviceState && r.adviceState in STATE_KEYS ? t(STATE_KEYS[r.adviceState as keyof typeof STATE_KEYS]) : r.adviceState;
  return (
    <li className="stack-sm problem-report">
      <span><strong>{t(REASON_KEYS[r.reason])}</strong> <span className="muted">· {date}</span></span>
      {r.note && <span className="problem-note" lang={r.language}>{r.note}</span>}
      {r.noteTranslated && <span className="problem-note muted">{r.noteTranslated}</span>}
      {(r.confidence != null || state) && (
        <span className="muted">
          {r.confidence != null && <ConfidenceTag n={r.confidence} help={false} />}
          {r.confidence != null && state && ' · '}
          {state}
        </span>
      )}
      {r.status === 'open' && (
        <div className="row">
          <button type="button" className="btn ghost btn-small" disabled={busy} onClick={() => onAct('fixed')}>{t('prFixed')}</button>
          <button type="button" className="btn ghost btn-small" disabled={busy} onClick={() => onAct('dismissed')}>{t('prDismiss')}</button>
        </div>
      )}
    </li>
  );
}
