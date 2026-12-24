'use client';

import Link from 'next/link';
import { useState } from 'react';
import { Loading } from '@/common/components/ui';
import { useI18n } from '@/common/i18n/i18n';
import { RecordList } from '@/features/ask-expert/components/Records';
import type { Task } from '../model/types';
import { PageDialog } from './PageDialog';
import { refreshQuestions, useCycleQuestions } from './useCycleQuestions';

/** Says a task came from an expert's answer, and opens that question with its answer. */
export function FollowUpTag({ task, cycleId, tasks, readOnly }: {
  task: Task; cycleId: string; tasks: Task[];
  /** An expert looking: the farmer's "Did you follow?" buttons are hidden. */
  readOnly: boolean;
}) {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const records = useCycleQuestions(cycleId);
  const answer = records?.find((o) => o.id === task.answerId);

  return (
    <div className="row">
      <span className="chip">{t('followUpFrom')}</span>
      {task.answerId && (
        <button type="button" className="link follow-up-open"
                onClick={() => { refreshQuestions(cycleId); setOpen(true); }}>{t('followUpSeeAnswer')}</button>
      )}
      {open && (
        <PageDialog wide title={t('followUpAnswer')} onClose={() => setOpen(false)}>
          <div className={readOnly ? 'stack task-questions read-only' : 'stack task-questions'}>
            <h2>{t('followUpAnswer')}</h2>
            {answer ? <RecordList records={[answer]} tasks={tasks} /> : !records && <Loading />}
            {/* Not found, or not loaded yet: the crop page lists every answer. */}
            {!answer && !readOnly && (
              <Link className="link" href={`/crops/${cycleId}#answers`} onClick={() => setOpen(false)}>{t('askSeeRecords')}</Link>
            )}
          </div>
        </PageDialog>
      )}
    </div>
  );
}
