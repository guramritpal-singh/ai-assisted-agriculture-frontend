'use client';

import { useEffect } from 'react';

const POLL_MS = 3000;

/** Calls reload every few seconds while the server is still reading a bulletin. reload must keep its identity. */
export function useExtractionPoll(extracting: boolean, reload: () => void) {
  useEffect(() => {
    if (!extracting) return;
    const timer = setInterval(reload, POLL_MS);
    return () => clearInterval(timer);
  }, [extracting, reload]);
}
