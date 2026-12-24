import type { Key } from '@/common/i18n/i18n';
import type { WeatherRule } from './types';

type T = (key: Key, vars?: Record<string, string | number>) => string;

const BOUNDS = [
  ['maxTempAtLeast', 'weatherRuleMaxAtLeast'], ['maxTempAtMost', 'weatherRuleMaxAtMost'],
  ['minTempAtLeast', 'weatherRuleMinAtLeast'], ['minTempAtMost', 'weatherRuleMinAtMost'],
  ['humidityAtLeast', 'weatherRuleHumidity'], ['rainMmAtLeast', 'weatherRuleRainMm'],
  ['rainChanceAtLeast', 'weatherRuleRainChance'],
] as const;

/** A weather rule's days and thresholds in words, in the reader's language. */
export function weatherRuleText(rule: WeatherRule, t: T): string {
  const n = rule.daysInRow ?? 1;
  const within = rule.withinDays ?? 3;
  const when = n > 1 ? t('weatherRuleInRow', { n, within })
    : within > 1 ? t('weatherRuleAnyDay', { within }) : t('weatherRuleToday');
  const bounds = BOUNDS.flatMap(([field, key]) => (rule[field] == null ? [] : [t(key, { v: rule[field] })]));
  const text = t('weatherRuleSentence', { when, bounds: bounds.join(', ') });
  return rule.fromDay == null || rule.toDay == null
    ? text : `${text} ${t('weatherRuleWatched', { from: rule.fromDay, to: rule.toDay })}`;
}
