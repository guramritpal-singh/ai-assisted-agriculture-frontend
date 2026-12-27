'use client';

import { Suspense } from 'react';
import { useI18n } from '@/common/i18n/i18n';
import { Bulletins } from '@/features/bulletin/pages/BulletinsPage';
import { AdminGate } from '../components/AdminGate';

/** PAU's weekly bulletin inside the admin frame: the same upload, review and publish as the experts' page. */
export default function BulletinsAdminPage() {
  const { t } = useI18n();
  return (
    <AdminGate title={t('blTitle')} intro={t('blIntro')} needsLibrary={false}>
      <Suspense><Bulletins framed /></Suspense>
    </AdminGate>
  );
}
