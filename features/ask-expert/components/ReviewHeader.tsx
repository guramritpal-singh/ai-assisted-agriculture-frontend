'use client';

import { useChoices } from '@/common/choices/choices';
import { useI18n } from '@/common/i18n/i18n';
import type { Crop } from '@/features/crop/model/types';
import type { ReviewItem } from '../model/types';

/** Whose record this is: plot, district, crop, days after sowing, date and task. */
export function ReviewHeader({ item, crops }: { item: ReviewItem; crops: Crop[] | undefined }) {
  const { t, pick, date } = useI18n();
  const { label } = useChoices();
  const crop = crops?.find((c) => c.code === item.cropCode);
  return (
    <p className="muted">
      {item.plotName}{item.district && `, ${label('district', item.district)}`} · {crop ? pick(crop.nameEn, crop.namePa) : item.cropCode} ·{' '}
      {item.observation.daysAfterSowing != null && t('day', { n: item.observation.daysAfterSowing })} · {date(item.observation.observedAt)}
      {item.taskTitle && ` · ${item.taskTitle}`}
    </p>
  );
}
