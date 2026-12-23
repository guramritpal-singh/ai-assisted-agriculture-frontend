'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { useI18n } from '@/common/i18n/i18n';
import type { Task } from '@/features/crop/model/types';
import type { Observation } from '../model/types';
import { RecordForm } from './Records';

const AUTO_CLOSE_MS = 4000;

/** "Record what you see" in a dialog over the page. Escape or ✕ shuts it; the backdrop does not, so nothing typed is lost. */
export function AskExpertDialog({ cycleId, tasks, taskId, onClose, onAdded, fixedTask = false }: {
  cycleId: string; tasks: Task[]; taskId: string; onClose: () => void; onAdded?: (o: Observation) => void;
  /** Show the task instead of a list to choose it from. */
  fixedTask?: boolean;
}) {
  const { t } = useI18n();
  const box = useRef<HTMLDialogElement>(null);
  const [sent, setSent] = useState<Observation>();
  useEffect(() => {
    const d = box.current;
    if (d && !d.open) d.showModal();
  }, []);
  const close = () => box.current?.close();
  // Like a toast: once sent, the message shuts itself after 4 seconds; the pointer resting on it holds it open.
  const [held, setHeld] = useState(false);
  const left = useRef(AUTO_CLOSE_MS);
  useEffect(() => {
    if (!sent || held) return;
    const started = Date.now();
    const timer = setTimeout(() => box.current?.close(), left.current);
    return () => { clearTimeout(timer); left.current -= Date.now() - started; };
  }, [sent, held]);
  return (
    <dialog ref={box} className="ask-dialog" aria-label={t('recordTitle')}
            onClose={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <button type="button" className="btn ghost ask-dialog-close" onClick={close} aria-label={t('closeLabel')}>
        ✕
      </button>
      {sent ? (
        <div className="stack" onPointerEnter={() => setHeld(true)} onPointerLeave={() => setHeld(false)}>
          <div className={`ask-toast-bar${held ? ' held' : ''}`} style={{ animationDuration: `${AUTO_CLOSE_MS}ms` }} aria-hidden="true" />
          <p className="ok" role="status">{t(sent.reviewStatus === 'waiting' ? 'askSentExpert' : 'askSaved')}</p>
          <div className="row">
            <button type="button" className="btn" onClick={close} autoFocus>{t('closeLabel')}</button>
            <Link className="btn ghost" href={`/crops/${cycleId}#answers`} onClick={() => {
              close();
              // On the crop's own page the list is already here: go to it once the dialog has shut.
              requestAnimationFrame(() => document.getElementById('answers')?.scrollIntoView());
            }}>{t('askSeeRecords')}</Link>
          </div>
        </div>
      ) : (
        <RecordForm inDialog fixedTask={fixedTask} cycleId={cycleId} tasks={tasks} taskId={taskId}
                    onAdded={(o) => { onAdded?.(o); setSent(o); }} />
      )}
    </dialog>
  );
}
