'use client';

import Link from 'next/link';
import { useI18n } from '@/common/i18n/i18n';
import type { AdviceState } from '../model/types';

/** The line a farmer reads in place of advice that is not shown. askHref is where they can ask an expert, if anywhere. */
export function AdviceHeld({ state, askHref }: { state: AdviceState; askHref?: string }) {
  const { t } = useI18n();
  if (state === 'checking') return <p className="advice-held">{t('adviceChecking')}</p>;
  return (
    <p className="advice-held">
      {t('adviceLow')}{' '}
      {askHref ? <Link href={askHref} className="link">{t('askAnExpert')} →</Link> : t('askAnExpertPlain')}
    </p>
  );
}
