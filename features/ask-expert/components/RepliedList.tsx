'use client';

import { useState } from 'react';
import { ErrorBox, Loading } from '@/common/components/ui';
import { useAutoRefresh } from '@/common/hooks/useAutoRefresh';
import { useLoad } from '@/common/hooks/useLoad';
import { useI18n } from '@/common/i18n/i18n';
import { cropsPath } from '@/features/crop/api/cropApi';
import type { Crop } from '@/features/crop/model/types';
import { repliedReviewsPath } from '../api/recordApi';
import type { Feedback, Observation, ReviewItem } from '../model/types';
import { AiTrail } from './AiTrail';
import { AnswerFollowUps } from './AnswerFollowUps';
import { ExpandRow } from './ExpandRow';
import { ReviewHeader } from './ReviewHeader';

/** Answers already sent to farmers, newest first. A row opens to show the whole answer and what the
 *  farmer said about the advice. Read only. */
export function RepliedList() {
  const { t } = useI18n();
  const replied = useLoad<ReviewItem[]>(repliedReviewsPath, { keepDataOnError: true });
  useAutoRefresh(replied.reload, 30_000);
  const crops = useLoad<Crop[]>(cropsPath);
  const [openId, setOpenId] = useState<string | null>(null);
  // A failed background refresh keeps the list, and any answer being typed, on screen.
  if (replied.error && !replied.data) return <ErrorBox error={replied.error} retry={replied.reload} />;
  if (!replied.data) return <Loading />;
  if (!replied.data.length) return <p className="muted">{t('repliedEmpty')}</p>;

  return (
    <ul className="stack">
      {replied.data.map((item) => (
        <ExpandRow key={item.diagnosisId} open={openId === item.diagnosisId}
                   onToggle={() => setOpenId(openId === item.diagnosisId ? null : item.diagnosisId)}
                   photoUrl={item.observation.photoUrl} openLabel={t('viewAnswer')}
                   header={<ReviewHeader item={item} crops={crops.data} />}
                   summary={<Summary observation={item.observation} aiDraft={item.aiDraft} />}>
          {item.observation.text && <blockquote>{item.observation.text}</blockquote>}
          <SentAnswer observation={item.observation} />
          <AnswerFollowUps diagnosisId={item.diagnosisId} />
          <AiTrail draft={item.aiDraft} />
        </ExpandRow>
      ))}
    </ul>
  );
}

function useAnsweredLine(o: Observation) {
  const { t, date } = useI18n();
  if (!o.answeredAt) return '';
  const when = date(o.answeredAt);
  // Who sent an AI answer is said by its chip.
  return o.answeredBy && !o.answeredByAi ? t('answeredByOn', { name: o.answeredBy, date: when }) : t('answeredOn', { date: when });
}

/** The one line a closed row shows: what it was, who answered and when, and whether the farmer has said anything. */
function Summary({ observation: o, aiDraft }: { observation: Observation; aiDraft: ReviewItem['aiDraft'] }) {
  const { t } = useI18n();
  const answered = useAnsweredLine(o);
  return (
    <p>
      {o.label && <strong>{o.label}</strong>}{o.label && answered && ' · '}<span className="muted">{answered}</span>
      {o.answeredByAi && <> <span className="chip ai-mark">{t('sentByAi')}</span></>}
      {o.advice.some((a) => a.feedback) && <> <span className="chip">{t('farmerFeedback')}</span></>}
      {/* A draft the AI sent that a person then answered again was not used by that person. */}
      {!o.answeredByAi && aiDraft?.status === 'ready' && !aiDraft.autoSent
        && <> <span className="chip chip-pending ai-mark">{t('aiUsedByPerson')}</span></>}
    </p>
  );
}

function SentAnswer({ observation: o }: { observation: Observation }) {
  const { t } = useI18n();
  const answered = useAnsweredLine(o);
  return (
    <>
      <div className="verdict">
        {o.answeredByAi && <p><span className="chip ai-mark">{t('sentByAi')}</span></p>}
        {answered && <p className="muted">{answered}</p>}
        {o.label && <strong>{t(o.answeredByAi ? 'expertSaysAi' : 'expertSays', { label: o.label })}</strong>}
        {o.expertComment && <p>{o.expertComment}</p>}
      </div>
      {o.advice.map((a) => (
        <div key={a.id} className="advice">
          <span className="eyebrow">{t('advice')}</span>
          <p>{a.text}</p>
          {a.productName && (
            <p><strong>{t('product')}:</strong> {a.productName}{a.productDose && ` · ${t('dose')}: ${a.productDose}`}</p>
          )}
          {a.sourceRef && <p className="source">{t('source')}: {a.sourceRef}</p>}
          <FarmerFeedback feedback={a.feedback} />
        </div>
      ))}
    </>
  );
}

const HELPED = { yes: 'fbHelped', no: 'fbNotHelped', unsure: 'fbUnsure' } as const;

function FarmerFeedback({ feedback }: { feedback: Feedback | null }) {
  const { t } = useI18n();
  return (
    <div className="feedback">
      <span className="muted">{t('farmerFeedback')}</span>
      <span>{!feedback ? t('fbNone') : t(feedback.followed ? HELPED[feedback.helped] : 'fbNotFollowed')}</span>
      {feedback?.comment && <blockquote>{feedback.comment}</blockquote>}
    </div>
  );
}
