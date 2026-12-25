'use client';

import { useEffect } from 'react';
import { lastServerContact, noteServerContact } from '@/common/api/client';

const PING_MS = 60_000;
/** How long after the last touch, click, key or scroll the person still counts as reading. */
const IDLE_MS = 5 * 60_000;
const INPUT = ['pointerdown', 'keydown', 'wheel', 'scroll', 'touchstart'] as const;

/**
 * Tells the server the app is in use, for the admin's minutes of use: once a minute while enabled (a person is signed
 * in), the page is visible and the person has done something in the last IDLE_MS, so a tab left open on a desk is not
 * counted. Stops for good when the session has ended (401). The server counts a minute once, so extra pings do no harm.
 * Other failures (offline, a server without this yet) are ignored.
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
      if (ended || document.visibilityState !== 'visible' || Date.now() - lastInput > IDLE_MS) return;
      // This tab or another already reached the server in this clock minute: that minute is counted, no ping needed.
      if (Math.floor(lastServerContact() / 60_000) === Math.floor(Date.now() / 60_000)) return;
      fetch('/api/activity/ping', { method: 'POST', cache: 'no-store' })
        .then((r) => {
          if (r.status === 401) { ended = true; clearInterval(timer); } else if (r.ok) noteServerContact();
        })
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
