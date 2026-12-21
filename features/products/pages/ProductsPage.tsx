'use client';

import Link from 'next/link';
import { useI18n } from '@/common/i18n/i18n';
import { useAccount } from '@/features/account/components/AccountProvider';
import { HelpTip } from '@/features/help/components/HelpTip';

/** The products this expert offers. A screen only for now: nothing is loaded or saved. */
export default function ProductsPage() {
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
  return (
    <div className="stack-lg">
      <div className="stack">
        <h1>{t('navProducts')} <HelpTip id="expert-products" /></h1>
        <p className="muted">{t('productsIntro')}</p>
      </div>
      <div className="card stack">
        <p className="muted">{t('productsEmpty')}</p>
        <div><button type="button" className="btn" disabled title={t('comingSoon')}>{t('addOffering')}</button></div>
      </div>
    </div>
  );
}
