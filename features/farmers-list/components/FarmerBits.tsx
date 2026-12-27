'use client';

import { useEffect, useState } from 'react';
import { useLoad } from '@/common/hooks/useLoad';
import { useI18n } from '@/common/i18n/i18n';
import { cropsPath } from '@/features/crop/api/cropApi';
import { withSeason } from '@/features/crop/model/growingSeason';
import type { Crop, StartedSeason } from '@/features/crop/model/types';
import { guideOf } from '@/features/crop-guide/api/cropGuideApi';
import type { GuideStage } from '@/features/crop-guide/model/types';
import { tehsilName, villageName } from '@/features/location/model/format';
import type { VillageDetail } from '@/features/location/model/types';

/** A crop's name in the language on screen, with the growing season of a started crop where the crop has several. */
export function useCropName() {
  const { pick } = useI18n();
  const crops = useLoad<Crop[]>(cropsPath);
  return (code: string, started?: StartedSeason) => {
    const c = crops.data?.find((x) => x.code === code);
    return c ? withSeason(pick(c.nameEn, c.namePa), c, started, pick) : code;
  };
}

/** A crop's stage name, from the crop's guide (the same names the farmer sees); nothing is fetched unless it is needed. */
function useStageName(cropCode: string, growingSeason: string | undefined, needed: boolean) {
  const { pick } = useI18n();
  const [guide, setGuide] = useState<GuideStage[]>();
  useEffect(() => {
    if (needed) guideOf(cropCode, growingSeason).then(setGuide).catch(() => setGuide(undefined));
  }, [cropCode, growingSeason, needed]);
  return (code: string | null) => {
    if (!code) return null;
    const s = guide?.find((g) => g.code === code);
    return s ? pick(s.nameEn, s.namePa) : code.replaceAll('_', ' ').toLowerCase();
  };
}

/** "Crop · stage". The stage's name is the crop record's own; an older server does not send it, then the guide's. */
export function CropStage({ cropCode, growingSeason, stageCode, stageNameEn, stageNamePa, cropName }: {
  cropCode: string; growingSeason?: string; stageCode: string | null; stageNameEn?: string | null; stageNamePa?: string | null;
  cropName: string;
}) {
  const { t, pick } = useI18n();
  const fromGuide = useStageName(cropCode, growingSeason, !stageNameEn && !!stageCode);
  const stage = stageNameEn ? pick(stageNameEn, stageNamePa) : fromGuide(stageCode);
  return <>{cropName} · {stage ?? t('stageUnknown')}</>;
}

/** "Village · tehsil · district". */
export function placeLine(v: VillageDetail | null, pa: boolean) {
  return v ? [villageName(v, pa), tehsilName(v.tehsil, pa), v.district].join(' · ') : '';
}
