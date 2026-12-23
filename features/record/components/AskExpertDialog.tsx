'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { useI18n } from '@/common/i18n/i18n';
import type { Task } from '@/features/crop/model/types';
import type { Observation } from '../model/types';
import { RecordForm } from './Records';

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
  return (
    <dialog ref={box} className="ask-dialog" aria-label={t('recordTitle')}
            onClose={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <button type="button" className="btn ghost ask-dialog-close" onClick={close} aria-label={t('closeLabel')}>
        ✕
      </button>
      {sent ? (
        <div className="stack">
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
