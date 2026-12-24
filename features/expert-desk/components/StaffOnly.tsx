'use client';

import Link from 'next/link';
import type { ReactNode } from 'react';
import { useI18n } from '@/common/i18n/i18n';
import { useAccount } from '@/features/account/components/AccountProvider';

/** Experts and admins only: a farmer is sent home. */
export function StaffOnly({ children }: { children: ReactNode }) {
  const { t } = useI18n();
  const { account } = useAccount();
  if (!account) return null;
  if (account.role === 'farmer') {
    return (
      <div className="stack">
        <p className="notice">{t('notForYou')}</p>
        <Link href="/" className="link">{t('goHome')}</Link>
      </div>
    );
  }
  return <>{children}</>;
}
