'use client';

import type { ReactNode } from 'react';
import { useI18n } from '@/common/i18n/i18n';
import { isFollowUp } from '../model/followUp';
import type { Task } from '../model/types';

const isClosed = (task: Task) => task.status === 'done' || task.status === 'skipped';

/** Every follow-up task of the crop: those still to do first, each group in due order. Nothing when there are none. */
export function FollowUpSection({ tasks, item }: { tasks: Task[]; item: (task: Task) => ReactNode }) {
  const { t } = useI18n();
  // The calendar is already in due order, and the sort keeps it within each group.
  const list = tasks.filter(isFollowUp).sort((a, b) => Number(isClosed(a)) - Number(isClosed(b)));
  if (!list.length) return null;
  return (
    <section className="card stack">
      <h2>{t('followUpSection')}</h2>
      <ul className="tasks">{list.map((task) => item(task))}</ul>
    </section>
  );
}
