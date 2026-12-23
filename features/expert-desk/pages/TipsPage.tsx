'use client';

import { useI18n } from '@/common/i18n/i18n';
import { HelpTip } from '@/features/help/components/HelpTip';
import { StaffOnly } from '../components/StaffOnly';
import { TipsReview } from '../components/TipsReview';

/** Tips farmers shared, for experts to check before other farmers see them. */
export default function TipsPage() {
  const { t } = useI18n();
  return (
    <StaffOnly>
      <div className="stack-lg">
        <h1>{t('tabTips')} <HelpTip id="expert-tips-review" /></h1>
        <TipsReview />
      </div>
    </StaffOnly>
  );
}
