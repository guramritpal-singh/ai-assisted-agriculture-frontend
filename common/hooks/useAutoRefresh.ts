'use client';

import { useEffect } from 'react';

/**
 * Calls reload every intervalMs while the browser tab is visible, and at once when the tab is shown again or the
 * window gets focus. reload must keep the same identity between renders, as the one from useLoad does.
 */
export function useAutoRefresh(reload: () => void, intervalMs: number) {
  useEffect(() => {
    let last = 0;
    const refresh = () => {
      // Coming back to the tab fires both events together; one request is enough.
      if (document.hidden || Date.now() - last < 1000) return;
      last = Date.now();
      reload();
    };
    const timer = setInterval(refresh, intervalMs);
    document.addEventListener('visibilitychange', refresh);
    window.addEventListener('focus', refresh);
    return () => {
      clearInterval(timer);
      document.removeEventListener('visibilitychange', refresh);
      window.removeEventListener('focus', refresh);
    };
  }, [reload, intervalMs]);
}
