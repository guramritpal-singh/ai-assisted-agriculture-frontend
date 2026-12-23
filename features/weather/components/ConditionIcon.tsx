import type { Key } from '@/common/i18n/i18n';
import type { Condition } from '../model/types';

const cloud = 'M7 15h10a3.5 3.5 0 0 0 .4-7A5.5 5.5 0 0 0 7 7.5 3.8 3.8 0 0 0 7 15z';

const paths: Record<Condition, string> = {
  clear: 'M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8z M12 2v3 M12 19v3 M2 12h3 M19 12h3 M4.9 4.9L7 7 M17 17l2.1 2.1 M4.9 19.1L7 17 M17 7l2.1-2.1',
  partly_cloudy: 'M8 8.5a3 3 0 1 1 5-2.6 M9 1.5V3 M3.5 7H5 M5 3l1.1 1.1 M9 20h9a3.2 3.2 0 0 0 .3-6.4 5 5 0 0 0-9.4-.4A3.4 3.4 0 0 0 9 20z',
  cloudy: 'M7 18h10a4 4 0 0 0 .4-8A5.5 5.5 0 0 0 7 9.5 4.3 4.3 0 0 0 7 18z',
  fog: 'M4 8h13 M7 12h13 M4 16h13 M8 20h9',
  drizzle: `${cloud} M8 18v1 M12 19v1 M16 18v1`,
  rain: `${cloud} M8 18l-1 3 M12.5 18l-1 3 M17 18l-1 3`,
  snow: `${cloud} M8 19h.01 M12 21h.01 M16 19h.01 M12 18h.01`,
  thunderstorm: `${cloud} M12.5 15.5L10 19h3l-2 3.5`,
  hail: `${cloud} M8 18.5a1 1 0 1 0 .01 0z M12 20a1 1 0 1 0 .01 0z M16 18.5a1 1 0 1 0 .01 0z`,
  unknown: 'M9 9a3 3 0 1 1 4.5 2.6c-1 .6-1.5 1.2-1.5 2.4 M12 18h.01',
};

export const conditionKeys: Record<Condition, Key> = {
  clear: 'wxClear', partly_cloudy: 'wxPartlyCloudy', cloudy: 'wxCloudy', fog: 'wxFog', drizzle: 'wxDrizzle',
  rain: 'wxRain', snow: 'wxSnow', thunderstorm: 'wxThunderstorm', hail: 'wxHail', unknown: 'wxUnknown',
};

/** Decoration only: always shown beside the condition's name. */
export function ConditionIcon({ condition, size = 24 }: { condition: Condition; size?: number }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="1.8"
         strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d={paths[condition] ?? paths.unknown} />
    </svg>
  );
}
