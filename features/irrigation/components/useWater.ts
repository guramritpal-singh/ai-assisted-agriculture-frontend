'use client';

import { useEffect, useRef } from 'react';
import { useLoad } from '@/common/hooks/useLoad';
import { waterPath } from '../api/irrigationApi';
import type { Water } from '../model/types';

/**
 * A wheat crop's water record. `changed` is anything about the crop that alters it on the server (ticked tasks, the
 * sowing date): when it differs, the record is loaded again.
 */
export function useWater(cycleId: string, changed: string) {
  const water = useLoad<Water>(waterPath(cycleId));
  const { reload } = water;
  const seen = useRef(changed);
  useEffect(() => {
    if (seen.current === changed) return;
    seen.current = changed;
    reload();
  }, [changed, reload]);
  return water;
}
