'use client';

import Link from 'next/link';
import { use } from 'react';
import { ErrorBox, Loading } from '@/common/components/ui';
import { useLoad } from '@/common/hooks/useLoad';
import { useI18n } from '@/common/i18n/i18n';
import { plotsPath } from '@/features/field/api/fieldApi';
import type { Plot } from '@/features/field/model/types';
import { StartCropForm } from '../components/StartCropForm';

/** Start a crop on any field, or on a new one named in the same form. ?field=<id> picks the field. */
export default function NewCropPage({ searchParams }: { searchParams: Promise<{ field?: string }> }) {
  const { field } = use(searchParams);
  const { t } = useI18n();
  const plots = useLoad<Plot[]>(plotsPath);

  return (
    <div className="stack-lg">
      <div>
        <Link href="/today" className="link">← {t('todayTitle')}</Link>
        <h1>{t('startCrop')}</h1>
      </div>
      <ErrorBox error={plots.error} retry={plots.reload} />
      {!plots.data && !plots.error && <Loading />}
      {plots.data && <StartCropForm plots={plots.data} initialPlotId={field} heading={false} />}
    </div>
  );
}
