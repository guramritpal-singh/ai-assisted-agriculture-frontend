'use client';

import { useState } from 'react';
import { ErrorBox } from '@/common/components/ui';
import { useI18n } from '@/common/i18n/i18n';
import { MIN_CONFIDENCE } from '@/features/advice-check/model/types';
import { HelpTip } from '@/features/help/components/HelpTip';
import { retryAiDraft } from '../api/recordApi';
import type { AiDraft } from '../model/types';
import { useStageName } from './AiTrail';

/** The answer form's boxes, empty. */
export const answerFields = { confirmedLabel: '', comment: '', advice: '', productId: '', sourceRef: '' };

/** The answer form's boxes as the draft would fill them. */
export const draftFields = (d: AiDraft): typeof answerFields => ({
  confirmedLabel: d.confirmedLabel ?? '', comment: d.comment ?? '', advice: d.advice ?? '',
  productId: d.productId == null ? '' : String(d.productId), sourceRef: d.sourceRef ?? '',
});

/** What of a draft the form takes, to tell whether the form was filled from this one. */
export const draftKey = (d: AiDraft) =>
  JSON.stringify(d.followUps?.length ? { ...draftFields(d), followUps: d.followUps } : draftFields(d));

/** Green from the score farmers' advice needs, mustard below it or without one. */
const scoreChip = (score: number | null) => (score != null && score >= MIN_CONFIDENCE ? '' : 'chip-warning');

/** The row's marker of where the AI is with this query; nothing without a draft. */
export function AiMarker({ draft }: { draft: AiDraft | null | undefined }) {
  const { t } = useI18n();
  const stageName = useStageName();
  if (!draft) return null;
  const markers: Record<AiDraft['status'], [string, string]> = {
    queued: ['chip-pending', t('aiWorking')],
    running: ['chip-pending', draft.stage ? t('aiWorkingStage', { stage: stageName(draft.stage) }) : t('aiWorking')],
    ready: [scoreChip(draft.score), draft.score != null ? t('aiReadyScore', { n: draft.score }) : t('aiReady')],
    needs_info: ['chip-warning', t('aiNeedsInfo')],
    failed: ['chip-overdue', t('aiFailed')],
  };
  const marker = markers[draft.status];
  return marker ? <span className={`chip ai-mark ${marker[0]}`}>{marker[1]}</span> : null;
}

/** What the expert should know about the draft before answering, above the form. */
export function AiDraftNotice({ diagnosisId, draft, isNew, unapprovedProduct, onUse, onRetried }: {
  diagnosisId: string; draft: AiDraft | null | undefined;
  /** A ready draft that is not the one the boxes were filled from. */
  isNew: boolean; unapprovedProduct: boolean;
  onUse: () => void; onRetried: (draft: AiDraft) => void;
}) {
  const { t } = useI18n();
  const stageName = useStageName();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<unknown>();
  if (!draft) return null;

  async function retry() {
    setBusy(true);
    setError(undefined);
    try {
      onRetried(await retryAiDraft(diagnosisId));
    } catch (err) {
      setError(err);
    } finally {
      setBusy(false);
    }
  }

  if (draft.status === 'queued' || draft.status === 'running') {
    return (
      <p className="muted" role="status">
        {draft.status === 'running' && draft.stage
          ? t('aiStillWorkingStage', { stage: stageName(draft.stage) }) : t('aiStillWorking')}
      </p>
    );
  }
  const notSent = draft.notSentReason && <p>{t('aiNotSent', { reason: draft.notSentReason })}</p>;
  if (draft.status === 'ready') {
    return (
      <div className="notice ai-notice" role="status">
        <div className="row">
          <strong>{isNew ? t('aiNewDraft') : t('aiCheckDraft')}</strong>
          {draft.score != null && <span className={`chip ${scoreChip(draft.score)}`}>{t('aiScore', { n: draft.score })}</span>}
          <HelpTip id="expert-ai-draft" />
        </div>
        {notSent}
        {draft.heldReason && draft.heldReason !== draft.notSentReason && <p>{draft.heldReason}</p>}
        {unapprovedProduct && <p>{t('aiUnapprovedProduct')}</p>}
        {isNew && <button type="button" className="btn ghost" onClick={onUse}>{t('aiUseDraft')}</button>}
      </div>
    );
  }
  if (draft.status !== 'needs_info' && draft.status !== 'failed') return null;
  const needsInfo = draft.status === 'needs_info';
  return (
    <div className={needsInfo ? 'notice ai-notice' : 'notice notice-bad ai-notice'}>
      <div className="row">
        <strong>{needsInfo ? t('aiNeedsInfo') : t('aiFailed')}</strong>
        <HelpTip id="expert-ai-draft" />
      </div>
      {draft.error && <p>{draft.error}</p>}
      {notSent}
      {draft.heldReason && draft.heldReason !== draft.notSentReason && <p>{draft.heldReason}</p>}
      <p className="muted">{needsInfo ? t('aiNeedsInfoHelp') : t('aiFailedHelp')}</p>
      <ErrorBox error={error} />
      <button type="button" className="btn ghost" onClick={retry} disabled={busy}>{busy ? t('saving') : t('retry')}</button>
    </div>
  );
}
