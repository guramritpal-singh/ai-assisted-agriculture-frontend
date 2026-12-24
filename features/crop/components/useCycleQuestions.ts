'use client';

import { useCallback, useSyncExternalStore } from 'react';
import { api } from '@/common/api/client';
import { observationsPath } from '@/features/ask-expert/api/recordApi';
import type { Observation } from '@/features/ask-expert/model/types';

// One copy of each crop's questions for all its task cards, so a page of cards asks the server once.
type Entry = { data?: Observation[]; latest: number; loading: boolean; listeners: Set<() => void> };
const cache = new Map<string, Entry>();

function entryFor(cycleId: string): Entry {
  let e = cache.get(cycleId);
  if (!e) cache.set(cycleId, e = { latest: 0, loading: false, listeners: new Set() });
  return e;
}

/** Loads again. Only the newest request's answer is kept, so one sent before a new question cannot overwrite it. */
export function refreshQuestions(cycleId: string) {
  const e = entryFor(cycleId);
  const mine = ++e.latest;
  e.loading = true;
  api<Observation[]>(observationsPath(cycleId))
    .then((data) => {
      if (mine !== e.latest) return;
      e.data = data;
      e.listeners.forEach((tell) => tell());
    })
    .catch(() => {}) // the button is extra: keep what was there
    .finally(() => { if (mine === e.latest) e.loading = false; });
}

/**
 * Questions can also be sent from forms outside the task cards, such as the crop page's own "Record what you see".
 * Those are all in dialogs, so look again when one shuts. `close` does not bubble, hence the capture.
 */
function onDialogClose() {
  cache.forEach((e, cycleId) => { if (e.listeners.size) refreshQuestions(cycleId); });
}
let watching = 0;

/** The crop's observations; undefined until the first answer. */
export function useCycleQuestions(cycleId: string): Observation[] | undefined {
  const subscribe = useCallback((tell: () => void) => {
    const e = entryFor(cycleId);
    // The first card to show loads, even over an older copy, which may have been answered since.
    if (!e.listeners.size && !e.loading) refreshQuestions(cycleId);
    e.listeners.add(tell);
    if (!watching++) document.addEventListener('close', onDialogClose, true);
    return () => {
      e.listeners.delete(tell);
      if (!--watching) document.removeEventListener('close', onDialogClose, true);
    };
  }, [cycleId]);
  return useSyncExternalStore(subscribe, () => cache.get(cycleId)?.data, () => undefined);
}
