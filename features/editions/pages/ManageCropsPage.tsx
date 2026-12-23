'use client';

import Link from 'next/link';
import { useI18n } from '@/common/i18n/i18n';
import { useAccount } from '@/features/account/components/AccountProvider';
import { HelpTip } from '@/features/help/components/HelpTip';
import { CropTiles } from '../components/CropTiles';
import { EditionReview } from '../components/EditionReview';

/** Experts and admins: update a crop's stages and tasks in a draft of its timeline, review it and publish. */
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
  // Without ?id= the crop tiles; with it, that one version and the way back to them.
  return (
    <EditionReview basePath="/manage-crops" knowledge showList={false} top={(tools) => (tools.selected ? (
      <div><Link href="/manage-crops" className="link">← All crops</Link></div>
    ) : (
      <>
        <div className="stack">
          <h1>{t('navManageCrops')} <HelpTip id="admin-editions" /></h1>
          <p className="muted">{t('manageCropsIntro')}</p>
          <p><Link href="/irrigation-rule" className="link">{t('navIrrigationRule')} →</Link></p>
        </div>
        <CropTiles {...tools} />
      </>
    ))} />
  );
}
