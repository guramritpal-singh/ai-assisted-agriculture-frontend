'use client';

import { useI18n } from '@/common/i18n/i18n';
import type { AdviceState } from '../model/types';

/** What a farmer sees in place of advice that is not shown: a note while it is checked, else the way to ask an expert. */
export function AdviceHeld({ state, onAsk }: { state: AdviceState; onAsk?: () => void }) {
  const { t } = useI18n();
  if (state === 'checking') return <p className="advice-held">{t('adviceChecking')}</p>;
  return (
    <p className="advice-held">
      {onAsk
        ? <button type="button" className="link" onClick={onAsk}>{t('askAnExpert')} →</button>
        : t('askAnExpertPlain')}
    </p>
  );
}
