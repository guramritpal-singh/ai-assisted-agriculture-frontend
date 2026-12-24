'use client';

import { useCallback, useEffect, useState } from 'react';
import { api, ApiError } from '@/common/api/client';

/**
 * GETs a path when the page opens. setData lets a page show the server's answer to a change without loading again.
 * Data and errors are kept with the path they came from, so when the path changes (or becomes null) the page never
 * sees the previous path's answer, such as one crop's calendar while another crop is on show.
 * With keepDataOnError a failed reload keeps the data already shown beside the error, for pages that refresh themselves.
 */
export function useLoad<T>(path: string | null, { keepDataOnError = false } = {}) {
  const [loaded, setLoaded] = useState<{ path: string; data?: T; error?: ApiError }>();
  const [version, setVersion] = useState(0);

  useEffect(() => {
    if (!path) return;
    let current = true;
    // A reload of the same path keeps showing its data until the new answer arrives.
    setLoaded((l) => (l?.path === path ? { path, data: l.data } : undefined));
    api<T>(path)
      .then((data) => { if (current) setLoaded({ path, data }); })
      .catch((e) => {
        if (!current) return;
        const error = e instanceof ApiError ? e : new ApiError(String(e), 0);
        setLoaded((l) => ({ path, error, data: keepDataOnError && l?.path === path ? l.data : undefined }));
      });
    return () => { current = false; };
  }, [path, version, keepDataOnError]);

  const mine = path !== null && loaded?.path === path ? loaded : undefined;
  const reload = useCallback(() => setVersion((v) => v + 1), []);
  // A late answer for a path no longer on show is dropped rather than pushing out the one that is.
  const setData = useCallback((data: T) => {
    if (path) setLoaded((l) => (l && l.path !== path ? l : { path, data }));
  }, [path]);
  // For answers that each patch part of the data: a change builds on the latest, not on what a callback saw earlier.
  const updateData = useCallback((change: (data: T) => T) => {
    setLoaded((l) => (l && l.path === path && l.data !== undefined ? { path: l.path, data: change(l.data) } : l));
  }, [path]);
  return { data: mine?.data, error: mine?.error, reload, setData, updateData };
}
