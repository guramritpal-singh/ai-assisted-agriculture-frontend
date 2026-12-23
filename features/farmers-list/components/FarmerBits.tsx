'use client';

import { useEffect, useState } from 'react';
import { useLoad } from '@/common/hooks/useLoad';
import { useI18n } from '@/common/i18n/i18n';
import { cropsPath } from '@/features/crop/api/cropApi';
import type { Crop } from '@/features/crop/model/types';
import { guideOf } from '@/features/expert-desk/api/knowledgeApi';
import type { GuideStage } from '@/features/expert-desk/model/types';
import { tehsilName, villageName } from '@/features/location/model/format';
import type { VillageDetail } from '@/features/location/model/types';

/** A crop's name in the language on screen. */
export function useCropName() {
  const { pick } = useI18n();
  const crops = useLoad<Crop[]>(cropsPath);
  return (code: string) => {
    const c = crops.data?.find((x) => x.code === code);
    return c ? pick(c.nameEn, c.namePa) : code;
  };
}

/** A crop's stage name, from the crop's guide (the same names the farmer sees). */
export function useStageName(cropCode: string) {
  const { pick } = useI18n();
  const [guide, setGuide] = useState<GuideStage[]>();
  useEffect(() => { guideOf(cropCode).then(setGuide).catch(() => setGuide(undefined)); }, [cropCode]);
  return (code: string | null) => {
    if (!code) return null;
    const s = guide?.find((g) => g.code === code);
    return s ? pick(s.nameEn, s.namePa) : code.replaceAll('_', ' ').toLowerCase();
  };
}

/** "Crop · stage". */
export function CropStage({ cropCode, stageCode, cropName }: { cropCode: string; stageCode: string | null; cropName: string }) {
  const { t } = useI18n();
  const stage = useStageName(cropCode)(stageCode);
  return <>{cropName} · {stage ?? t('stageUnknown')}</>;
}

/** "Village · tehsil · district". */
export function placeLine(v: VillageDetail | null, pa: boolean) {
  return v ? [villageName(v, pa), tehsilName(v.tehsil, pa), v.district].join(' · ') : '';
}
