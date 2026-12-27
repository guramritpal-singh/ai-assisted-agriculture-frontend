import { useI18n } from '@/common/i18n/i18n';
import type { BulletinStatus } from '../model/types';

const STATUS = {
  extracting: ['blStatusExtracting', 'chip-pending'], draft: ['blStatusDraft', 'chip-waiting'],
  failed: ['blStatusFailed', 'chip-overdue'], published: ['blStatusPublished', ''], withdrawn: ['blStatusWithdrawn', 'chip-retired'],
} as const;

export function BulletinStatusChip({ status }: { status: BulletinStatus }) {
  const { t } = useI18n();
  const [key, look] = STATUS[status];
  return <span className={`chip ${look}`}>{t(key)}</span>;
}
