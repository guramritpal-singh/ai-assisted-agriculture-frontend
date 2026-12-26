import { send } from '@/common/api/client';
import type { ProblemReason, ProblemReport, ProblemStatus } from '../model/types';

/** The signed-in farmer's own reports on one crop. */
export const cycleProblemsPath = (cycleId: string) => `/crop-cycles/${cycleId}/problems`;
/** Experts: the reports of one status, grouped by task. */
export const problemReportsPath = (status: ProblemStatus) => `/problem-reports?status=${status}`;

/** The server refuses a second open report on the same task with a 409. */
export const reportProblem = (taskId: string, body: { reason: ProblemReason; note: string | null }) =>
  send<ProblemReport>('POST', `/tasks/${taskId}/problems`, body);
/** Experts mark reports dealt with. */
export const setProblemStatus = (ids: string[], status: Exclude<ProblemStatus, 'open'>) =>
  send<void>('POST', '/problem-reports/status', { ids, status });
