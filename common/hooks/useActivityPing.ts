'use client';

import { useEffect } from 'react';

const PING_MS = 60_000;
/** How long after the last touch, click, key or scroll the person still counts as reading. */
const IDLE_MS = 5 * 60_000;
const INPUT = ['pointerdown', 'keydown', 'wheel', 'scroll', 'touchstart'] as const;
/** The clock minute of the last ping from any tab, so tabs open side by side send one between them. */
const LAST_PING_KEY = 'lastActivityPing';

const minute = (ms: number) => Math.floor(ms / 60_000);

/** Claims this clock minute's ping for this tab: false when another tab has already sent it. */
function claimMinute(now: number): boolean {
  try {
    if (minute(Number(localStorage.getItem(LAST_PING_KEY)) || 0) === minute(now)) return false;
    localStorage.setItem(LAST_PING_KEY, String(now));
  } catch { /* private mode: every tab pings, the server still counts the minute once */ }
  return true;
}

/**
 * Tells the server the app is in use. Minutes of use are counted from these pings alone (not from other requests, so
 * pages that refresh themselves do not count a screen left on): once a minute while enabled (a person is signed in),
 * the page is visible and the person has done something in the last IDLE_MS, so a tab left open on a desk stops
 * counting. Stops for good when the session has ended (401). Other failures (offline, a server without this yet) are
 * ignored.
 */
export function useActivityPing(enabled: boolean) {
  useEffect(() => {
    if (!enabled) return;
    let timer: ReturnType<typeof setInterval> | undefined;
    let lastInput = Date.now();
    let ended = false;
    const touched = () => { lastInput = Date.now(); };
    // A plain fetch, not api(): api() sends a 401 to the login page, and a background ping must never take someone
    // away from what they are typing. The next real request handles an expired session.
    const ping = () => {
      const now = Date.now();
      if (ended || document.visibilityState !== 'visible' || now - lastInput > IDLE_MS || !claimMinute(now)) return;
      fetch('/api/activity/ping', { method: 'POST', cache: 'no-store' })
        .then((r) => { if (r.status === 401) { ended = true; clearInterval(timer); } })
        .catch(() => { /* this minute is not counted */ });
    };
    const sync = () => {
      clearInterval(timer);
      if (ended || document.visibilityState !== 'visible') return;
      touched(); // coming back to the tab is itself a sign of use
      ping();
      timer = setInterval(ping, PING_MS);
    };
    sync();
    document.addEventListener('visibilitychange', sync);
    INPUT.forEach((e) => window.addEventListener(e, touched, { passive: true, capture: true }));
    return () => {
      clearInterval(timer);
      document.removeEventListener('visibilitychange', sync);
      INPUT.forEach((e) => window.removeEventListener(e, touched, { capture: true }));
    };
  }, [enabled]);
}
