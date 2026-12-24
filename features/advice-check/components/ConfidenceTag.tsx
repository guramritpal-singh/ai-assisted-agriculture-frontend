'use client';

import { useI18n } from '@/common/i18n/i18n';
import { HelpTip } from '@/features/help/components/HelpTip';

/** "Confidence 9/10": how well PAU's booklets support the advice. The "?" says it is not the chance it is right. */
export function ConfidenceTag({ n, help = true }: { n: number; help?: boolean }) {
  const { t } = useI18n();
  return (
    <span className="confidence">
      <span className="confidence-n">
        <span aria-hidden>{t('confidence', { n })}</span>
        <span className="sr-only">{t('confidenceLabel', { n })}</span>
      </span>
      {help && <HelpTip id="confidence" />}
    </span>
  );
}
