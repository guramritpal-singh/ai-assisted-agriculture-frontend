'use client';

import { useRef, useState } from 'react';
import { useChoices } from '@/common/choices/choices';
import { ErrorBox, Loading } from '@/common/components/ui';
import { useAutoRefresh } from '@/common/hooks/useAutoRefresh';
import { useLoad } from '@/common/hooks/useLoad';
import { useI18n } from '@/common/i18n/i18n';
import { timeInPunjab } from '@/common/lib/dates';
import { useAccount } from '@/features/account/components/AccountProvider';
import { cropsPath } from '@/features/crop/api/cropApi';
import type { Crop } from '@/features/crop/model/types';
import { aiWeatherPath, approveAiWeather, rejectAiWeather, runAiWeather } from '../api/recordApi';
import type { AiWeather, AiWeatherDecision, AiWeatherRun } from '../model/types';

const STATUS = {
  waiting: ['aiwWaiting', 'chip-waiting'], sent: ['aiwSent', ''], approved: ['aiwApproved', ''],
  rejected: ['aiwRejected', 'chip-retired'], held: ['aiwHeld', 'chip-warning'], failed: ['aiwFailed', 'chip-overdue'],
} as const;

/** The AI Expert's weather notices: those waiting for a person first, then newest first. */
export function AiWeatherList() {
  const { t, date } = useI18n();
  const { account } = useAccount();
  const list = useLoad<AiWeather>(aiWeatherPath, { keepDataOnError: true });
  useAutoRefresh(list.reload, 30_000);
  const crops = useLoad<Crop[]>(cropsPath);
  // An action answers later, by which time a refresh may have brought a newer list.
  const latest = useRef(list.data);
  latest.current = list.data;
  if (list.error && !list.data) return <ErrorBox error={list.error} retry={list.reload} />;
  if (!list.data) return <Loading />;
  const { enabled, mode, lastRunAt, decisions } = list.data;
  if (!enabled) return <p className="notice">{t('aiwOff')}</p>;
  const sorted = [...decisions].sort((a, b) =>
    Number(b.status === 'waiting') - Number(a.status === 'waiting') || b.createdAt.localeCompare(a.createdAt));
  const ran = lastRunAt ? timeInPunjab(lastRunAt) : null;

  function replace(next: AiWeatherDecision) {
    if (!latest.current) return;
    list.setData({ ...latest.current, decisions: latest.current.decisions.map((d) => (d.id === next.id ? next : d)) });
    // Drops a refresh still in flight, which could bring the old row back.
    list.reload();
  }

  return (
    <div className="stack">
      <p>{t(mode === 'auto' ? 'aiwModeAuto' : 'aiwModePerson')}</p>
      <p className="muted">{ran ? t('aiwLastRun', { date: date(ran.date), time: ran.time }) : t('aiwNoRun')}</p>
      {account?.role === 'admin' && <RunNow onDone={list.reload} />}
      {!sorted.length && <p className="muted">{t('aiwEmpty')}</p>}
      <ul className="stack">
        {sorted.map((d) => <Row key={d.id} decision={d} crops={crops.data} onChange={replace} onStale={list.reload} />)}
      </ul>
    </div>
  );
}

function RunNow({ onDone }: { onDone: () => void }) {
  const { t } = useI18n();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<unknown>();
  const [result, setResult] = useState<AiWeatherRun>();

  async function run() {
    setBusy(true);
    setError(undefined);
    setResult(undefined);
    try {
      setResult(await runAiWeather());
      onDone();
    } catch (err) {
      setError(err);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="stack">
      <div className="row">
        <button type="button" className="btn ghost" onClick={run} disabled={busy}>{t(busy ? 'aiwRunning' : 'aiwRunNow')}</button>
        {result && <span role="status">{t('aiwRunResult', result)}</span>}
      </div>
      <ErrorBox error={error} />
    </div>
  );
}

function Row({ decision: d, crops, onChange, onStale }: {
  decision: AiWeatherDecision; crops: Crop[] | undefined;
  onChange: (next: AiWeatherDecision) => void; onStale: () => void;
}) {
  const { t, pick, date } = useI18n();
  const { label } = useChoices();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<unknown>();
  const crop = crops?.find((c) => c.code === d.cropCode);
  const status = d.status === 'none' ? null : STATUS[d.status];
  const takeDown = d.live && (d.status === 'sent' || d.status === 'approved');

  async function act(action: () => Promise<AiWeatherDecision>) {
    setBusy(true);
    setError(undefined);
    try {
      onChange(await action());
    } catch (err) {
      setError(err);
      // Someone else may have decided it meanwhile.
      onStale();
    } finally {
      setBusy(false);
    }
  }

  function reject() {
    const reason = window.prompt(t(takeDown ? 'aiwTakeDownAsk' : 'aiwRejectAsk'));
    if (reason === null) return;
    act(() => rejectAiWeather(d.id, reason.trim() || undefined));
  }

  return (
    <li className="card stack">
      <div className="row between">
        <strong>{crop ? pick(crop.nameEn, crop.namePa) : d.cropCode} · {pick(d.taskTitleEn, d.taskTitlePa)}</strong>
        <span className="row">
          {d.effect !== 'none' && (
            <span className={`chip ${d.effect === 'do_now' ? 'chip-warning' : 'chip-pending'}`}>
              {t(d.effect === 'do_now' ? 'aiwDoNow' : 'aiwWait')}
            </span>
          )}
          {status && <span className={`chip ${status[1]}`}>{t(status[0])}</span>}
        </span>
      </div>
      <p className="muted">{label('district', d.district)} · {date(d.decidedOn)} · {t('aiwCrops', { n: d.crops })}</p>
      {d.messageEn && <p>{d.messageEn}</p>}
      {d.messagePa && <p lang="pa">{d.messagePa}</p>}
      {d.days.length > 0 && <p>{t('aiwForecastDays', { days: d.days.map(date).join(', ') })}</p>}
      {d.basis && <p className="muted">{t('aiwBasedOn', { basis: d.basis })}</p>}
      {d.score != null && <p className="muted">{t('aiwScore', { n: d.score })}</p>}
      {d.reason && ['held', 'failed', 'rejected'].includes(d.status) && <p>{t('aiwReason', { reason: d.reason })}</p>}
      {d.live && <p><strong>{t('aiwLive')}</strong></p>}
      {(d.status === 'waiting' || takeDown) && (
        <div className="row">
          {d.status === 'waiting' && (
            <button type="button" className="btn" disabled={busy} onClick={() => act(() => approveAiWeather(d.id))}>{t('aiwApprove')}</button>
          )}
          <button type="button" className="btn ghost" disabled={busy} onClick={reject}>{t(takeDown ? 'aiwTakeDown' : 'aiwReject')}</button>
        </div>
      )}
      <ErrorBox error={error} />
    </li>
  );
}
