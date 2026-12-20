'use client';

import { useCallback, useEffect, useState } from 'react';
import { api, ApiError } from '@/common/api/client';

/** GETs a path when the page opens. setData lets a page show the server's answer to a change without loading again. */
export function useLoad<T>(path: string | null) {
  const [data, setData] = useState<T | undefined>();
  const [error, setError] = useState<ApiError | undefined>();
  const [version, setVersion] = useState(0);

  useEffect(() => {
    if (!path) return;
    let current = true;
    setError(undefined);
    api<T>(path)
      .then((d) => { if (current) setData(d); })
      .catch((e) => { if (current) setError(e instanceof ApiError ? e : new ApiError(String(e), 0)); });
    return () => { current = false; };
  }, [path, version]);

  const reload = useCallback(() => setVersion((v) => v + 1), []);
  return { data, error, reload, setData };
}
