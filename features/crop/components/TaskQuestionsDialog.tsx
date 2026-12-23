'use client';

import { useEffect, useRef, useState } from 'react';
import { StatusChip } from '@/common/components/ui';
import { useI18n } from '@/common/i18n/i18n';
import { RecordList } from '@/features/ask-expert/components/Records';
import type { Observation } from '@/features/ask-expert/model/types';
import type { Task } from '../model/types';
import { PageDialog } from './PageDialog';
import { refreshQuestions } from './useCycleQuestions';

/** One task's questions as rows; a row opens that question with its answer, in the same dialog. */
export function TaskQuestionsDialog({ cycleId, task, questions, readOnly, onClose }: {
  cycleId: string; task: Task; questions: Observation[];
  /** An expert looking: the farmer's "Did you follow?" buttons are hidden. */
  readOnly: boolean;
  onClose: () => void;
}) {
  const { t, pick, date } = useI18n();
  const [openId, setOpenId] = useState<string>();
  const lastId = useRef<string>(undefined);
  const back = useRef<HTMLButtonElement>(null);
  const rows = useRef(new Map<string, HTMLButtonElement>());
  const open = questions.find((q) => q.id === openId);
  const newestFirst = [...questions].sort((a, b) => b.observedAt.localeCompare(a.observedAt));

  // Look for new answers, and feedback just given, on opening and on each change of view.
  useEffect(() => { refreshQuestions(cycleId); }, [cycleId, openId]);

  // Focus follows the view: to "Back" on a question, and back to the row it came from.
  useEffect(() => {
    if (openId) {
      lastId.current = openId;
      back.current?.focus();
    } else if (lastId.current) {
      rows.current.get(lastId.current)?.focus();
    }
  }, [openId]);

  return (
    <PageDialog wide title={t('submittedQuestions')} onClose={onClose} header={(
      <div className="stack task-questions-head">
        <h2>{t('submittedQuestions')}</h2>
        {open && (
          <button ref={back} type="button" className="btn ghost task-questions-back" onClick={() => setOpenId(undefined)}>
            <span aria-hidden>‹</span>&nbsp;{t('backToQuestions')}
          </button>
        )}
      </div>
    )}>
      <div className={readOnly ? 'stack task-questions read-only' : 'stack task-questions'}>
        {open ? (
          <RecordList records={[open]} tasks={[task]} />
        ) : (
          <>
            <p className="muted">{pick(task.titleEn, task.titlePa)}</p>
            <ul className="stack">
              {newestFirst.map((q) => (
                <li key={q.id}>
                  <button type="button" className="task-question" onClick={() => setOpenId(q.id)}
                          ref={(el) => { if (el) rows.current.set(q.id, el); else rows.current.delete(q.id); }}>
                    {q.photoUrl && <img src={q.photoUrl} alt="" loading="lazy" />}
                    <span className="task-question-text">
                      <span className="muted">
                        {date(q.observedAt)}{q.daysAfterSowing != null && ` · ${t('day', { n: q.daysAfterSowing })}`}
                      </span>
                      <span className="task-question-line">{q.text?.trim().split('\n')[0] || t('photo')}</span>
                      {q.reviewStatus === 'waiting' ? <span><StatusChip status="waiting" /></span>
                        : (q.reviewStatus === 'reviewed' || q.label) && <span><span className="chip chip-done">{t('answered')}</span></span>}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
    </PageDialog>
  );
}
