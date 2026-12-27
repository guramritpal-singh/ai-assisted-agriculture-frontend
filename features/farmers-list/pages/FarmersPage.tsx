'use client';

import Link from 'next/link';
import { useState } from 'react';
import { ErrorBox, Loading } from '@/common/components/ui';
import { useLoad } from '@/common/hooks/useLoad';
import { useI18n } from '@/common/i18n/i18n';
import { useAccount } from '@/features/account/components/AccountProvider';
import { HelpTip } from '@/features/help/components/HelpTip';
import { farmerLine } from '@/features/location/model/format';
import { farmersPath } from '../api/farmersApi';
import { CropStage, placeLine, useCropName } from '../components/FarmerBits';
import type { FarmerSummary } from '../model/types';

export default function FarmersPage() {
  const { t, lang } = useI18n();
  const { account } = useAccount();
  const farmers = useLoad<FarmerSummary[]>(account && account.role !== 'farmer' ? farmersPath : null);
  const cropName = useCropName();
  const [q, setQ] = useState('');
  if (account?.role === 'farmer') {
    return (
      <div className="stack">
        <p className="notice">{t('notForYou')}</p>
        <Link href="/" className="link">{t('goHome')}</Link>
      </div>
    );
  }
  const needle = q.trim().toLowerCase();
  const shown = (farmers.data ?? []).filter((f) => !needle || [f.name, f.fatherName, f.village?.name, f.village?.namePa, f.username]
    .some((x) => x?.toLowerCase().includes(needle)));
  return (
    <div className="stack-lg">
      <div className="stack">
        <h1>{t('farmersTitle')} <HelpTip id="expert-farmers" /></h1>
        <p className="muted">{t('farmersIntro')}</p>
      </div>
      <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={t('searchFarmers')} aria-label={t('searchFarmers')} />
      <ErrorBox error={farmers.error} retry={farmers.reload} />
      {!farmers.data ? (!farmers.error && <Loading />) : farmers.data.length === 0 ? <p className="muted">{t('noFarmers')}</p>
        : shown.length === 0 ? <p className="muted">{t('noMatchingFarmers')}</p> : (
          <div className="list">
            {shown.map((f) => (
              <Link key={f.id} href={`/farmers/${f.id}`} className="card stack-sm">
                <strong>{farmerLine(f.name, f.fatherName, null, t('sonOf'))}</strong>
                {f.village && <span className="muted">{placeLine(f.village, lang === 'pa')}</span>}
                {f.phone && <span className="muted">{f.phone}</span>}
                <span>
                  {f.crops.length === 0 ? <span className="muted">{t('noActiveCrops')}</span> : f.crops.map((c) => (
                    <span key={c.cycleId} className="block">
                      <CropStage cropCode={c.cropCode} growingSeason={c.growingSeason} stageCode={c.stageCode}
                                 stageNameEn={c.stageNameEn} stageNamePa={c.stageNamePa}
                                 cropName={cropName(c.cropCode, c)} />
                    </span>
                  ))}
                </span>
              </Link>
            ))}
          </div>
        )}
    </div>
  );
}
