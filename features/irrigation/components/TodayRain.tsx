'use client';

import { RainQuestion } from './RainQuestion';
import { useWater } from './useWater';

/**
 * The Today page's one question: the newest rain day not yet answered. Nothing when there is none, or when the water
 * record cannot be loaded (the crop page shows that).
 */
export function TodayRain({ cycleId, changed }: { cycleId: string; changed: string }) {
  const water = useWater(cycleId, changed);
  const rain = water.data?.rainDays.find((d) => d.rained === null);
  if (!rain) return null;
  return (
    <div className="water-ask">
      <RainQuestion key={rain.day} cycleId={cycleId} rain={rain} onChange={water.setData} compact />
    </div>
  );
}
