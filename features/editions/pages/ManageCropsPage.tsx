'use client';

import Link from 'next/link';
import { useI18n } from '@/common/i18n/i18n';
import { useAccount } from '@/features/account/components/AccountProvider';
import { EditionReview } from '../components/EditionReview';

/** Experts and admins: the crop editions drafted from the uploaded PAU booklets, to review, correct and publish. */
export default function ManageCropsPage() {
  const { t } = useI18n();
  const { account } = useAccount();
  if (account?.role === 'farmer') {
    return (
      <div className="stack">
        <p className="notice">{t('notForYou')}</p>
        <Link href="/" className="link">{t('goHome')}</Link>
      </div>
    );
  }
  if (!account) return null;
  return (
    <div className="stack-lg">
      <div className="stack">
        <h1>{t('navManageCrops')}</h1>
        <p className="muted">{t('manageCropsIntro')}</p>
      </div>
      <EditionReview basePath="/manage-crops" knowledge={account.role === 'admin'} />
    </div>
  );
}
