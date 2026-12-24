'use client';

import { StatusChip } from '@/common/components/ui';
import { useLoad } from '@/common/hooks/useLoad';
import { useI18n } from '@/common/i18n/i18n';
import { timeInPunjab } from '@/common/lib/dates';
import { followUpTasksPath } from '../api/recordApi';
import type { AnswerFollowUp } from '../model/types';

/** The follow-up tasks an answer made on the farmer's crop. Read only; a failed load shows nothing. */
export function AnswerFollowUps({ diagnosisId }: { diagnosisId: string }) {
  const { t, dateWithYear } = useI18n();
  const tasks = useLoad<AnswerFollowUp[]>(followUpTasksPath(diagnosisId));
  if (!tasks.data?.length) return null;
  return (
    <div className="stack">
      <h3>{t('answerFollowUps')}</h3>
      <ul className="stack">
        {tasks.data.map((task) => (
          <li key={task.id} className="follow-up-row">
            <div className="row between">
              <strong>{task.title}</strong>
              <StatusChip status={task.status} />
            </div>
            <p className="muted">
              {t('followUpDue', { date: dateWithYear(task.dueDate) })}
              {task.status === 'done' && task.completedAt
                && ` · ${t('followUpDoneOn', { date: dateWithYear(timeInPunjab(task.completedAt).date) })}`}
            </p>
            {task.note && <p>{task.note}</p>}
            {task.farmerNotes && <p className="muted">{t('followUpFarmerNote', { note: task.farmerNotes })}</p>}
          </li>
        ))}
      </ul>
    </div>
  );
}
