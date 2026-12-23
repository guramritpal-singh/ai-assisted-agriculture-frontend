'use client';

import Link from 'next/link';
import { useLoad } from '@/common/hooks/useLoad';
import { useI18n } from '@/common/i18n/i18n';
import { activeCyclesPath } from '@/features/crop/api/cropApi';
import type { Calendar } from '@/features/crop/model/types';

/**
 * Where a farmer asks an expert from outside a crop's page: experts are asked with a record on a crop, so this goes to
 * the one growing crop's record form, or to Today to choose among several. Nothing without a growing crop.
 */
export function AskExpertLink() {
  const { t } = useI18n();
  const cycles = useLoad<Calendar[]>(activeCyclesPath);
  const list = cycles.data ?? [];
  if (list.length === 0) return null;
  const href = list.length === 1 ? `/crops/${list[0].cycleId}#record` : '/today';
  return <Link href={href} className="link">{t('askAnExpert')} →</Link>;
}
