'use client';

import type { ReactNode } from 'react';
import { useI18n } from '@/common/i18n/i18n';
import { isBulletinTask, isFollowUp } from '../model/followUp';
import type { Task } from '../model/types';

const isClosed = (task: Task) => task.status === 'done' || task.status === 'skipped';

/** Tasks outside the stages: those still to do first, each group in due order. Nothing when there are none. */
function TaskSection({ title, tasks, item }: { title: string; tasks: Task[]; item: (task: Task) => ReactNode }) {
  // The calendar is already in due order, and the sort keeps it within each group.
  const list = [...tasks].sort((a, b) => Number(isClosed(a)) - Number(isClosed(b)));
  if (!list.length) return null;
  return (
    <section className="card stack">
      <h2>{title}</h2>
      <ul className="tasks">{list.map((task) => item(task))}</ul>
    </section>
  );
}

type Props = { tasks: Task[]; item: (task: Task) => ReactNode };

/** Every follow-up task of the crop. */
export function FollowUpSection({ tasks, item }: Props) {
  const { t } = useI18n();
  return <TaskSection title={t('followUpSection')} tasks={tasks.filter(isFollowUp)} item={item} />;
}

/** The crop's tasks from PAU's weekly bulletin. */
export function BulletinTaskSection({ tasks, item }: Props) {
  const { t } = useI18n();
  return <TaskSection title={t('blTaskSection')} tasks={tasks.filter(isBulletinTask)} item={item} />;
}
