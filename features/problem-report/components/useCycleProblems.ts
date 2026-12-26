'use client';

import { useCallback, useSyncExternalStore } from 'react';
import { api } from '@/common/api/client';
import { cycleProblemsPath } from '../api/problemReportApi';
import type { ProblemReport } from '../model/types';

// One copy of each crop's reports for all its task cards, so a page of cards asks the server once.
type Entry = { data?: ProblemReport[]; latest: number; loading: boolean; listeners: Set<() => void> };
const cache = new Map<string, Entry>();

function entryFor(cycleId: string): Entry {
  let e = cache.get(cycleId);
  if (!e) cache.set(cycleId, e = { latest: 0, loading: false, listeners: new Set() });
  return e;
}

/** Loads again. Only the newest request's answer is kept, so one sent before a new report cannot overwrite it. */
export function refreshProblems(cycleId: string) {
  const e = entryFor(cycleId);
  const mine = ++e.latest;
  e.loading = true;
  api<ProblemReport[]>(cycleProblemsPath(cycleId))
    .then((data) => {
      if (mine !== e.latest) return;
      e.data = data;
      e.listeners.forEach((tell) => tell());
    })
    .catch(() => {}) // the mark is extra: keep what was there, and the server still refuses a second report
    .finally(() => { if (mine === e.latest) e.loading = false; });
}

/** The farmer's reports on a crop; undefined until the first answer. A null crop (a read-only card) asks nothing. */
export function useCycleProblems(cycleId: string | null): ProblemReport[] | undefined {
  const subscribe = useCallback((tell: () => void) => {
    if (!cycleId) return () => {};
    const e = entryFor(cycleId);
    // The first card to show loads, even over an older copy, which may have been dealt with since.
    if (!e.listeners.size && !e.loading) refreshProblems(cycleId);
    e.listeners.add(tell);
    return () => { e.listeners.delete(tell); };
  }, [cycleId]);
  return useSyncExternalStore(subscribe, () => (cycleId ? cache.get(cycleId)?.data : undefined), () => undefined);
}
