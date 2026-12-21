'use client';

import Link from 'next/link';
import { useI18n } from '@/common/i18n/i18n';
import { useAccount } from '@/features/account/components/AccountProvider';
import { KnowledgeBrowser } from '../components/KnowledgeBrowser';

/** Experts and admins: browse and search what the uploaded PAU booklets say. */
export default function KnowledgePage() {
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
        <h1>{t('navKnowledgeBase')}</h1>
        <p className="muted">{t('knowledgeBaseIntro')}</p>
      </div>
      <KnowledgeBrowser basePath="/knowledge" />
    </div>
  );
}
