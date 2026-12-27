'use client';

import { formBody } from '@/common/api/client';
import { useRef, useState } from 'react';
import { ErrorBox, Field, Loading, useSubmit } from '@/common/components/ui';
import { useAutoRefresh } from '@/common/hooks/useAutoRefresh';
import { useLoad } from '@/common/hooks/useLoad';
import { useI18n } from '@/common/i18n/i18n';
import { cropsPath } from '@/features/crop/api/cropApi';
import type { Crop } from '@/features/crop/model/types';
import { productsPath } from '@/features/crop-guide/api/cropGuideApi';
import type { Product } from '@/features/crop-guide/model/types';
import { reviewDiagnosis, waitingReviewsPath } from '../api/recordApi';
import type { AiDraft, BulletinPoint, Returned, ReviewItem } from '../model/types';
import { AiDraftNotice, AiMarker, answerFields, draftFields, draftKey } from './AiDraftStatus';
import { AiTrail } from './AiTrail';
import { ExpandRow } from './ExpandRow';
import { followUpsFrom, FollowUpRows, rowsFrom } from './FollowUpRows';
import { ReviewHeader } from './ReviewHeader';

/** Photos farmers sent to an expert, oldest first. A row opens to show the whole query and the form to answer it. */
export function ReviewQueue() {
  const { t } = useI18n();
  const queue = useLoad<ReviewItem[]>(waitingReviewsPath, { keepDataOnError: true });
  useAutoRefresh(queue.reload, 30_000);
  const products = useLoad<Product[]>(productsPath);
  const crops = useLoad<Crop[]>(cropsPath);
  const [openId, setOpenId] = useState<string | null>(null);
  // A retry answers later, by which time a refresh may have brought a newer list.
  const latest = useRef(queue.data);
  latest.current = queue.data;
  function setDraft(diagnosisId: string, aiDraft: AiDraft) {
    if (!latest.current) return;
    queue.setData(latest.current.map((x) => (x.diagnosisId === diagnosisId ? { ...x, aiDraft } : x)));
    // Drops a refresh still in flight, which could bring the old draft back.
    queue.reload();
  }
  // A failed background refresh keeps the list, and any answer being typed, on screen.
  if (queue.error && !queue.data) return <ErrorBox error={queue.error} retry={queue.reload} />;
  if (!queue.data) return <Loading />;
  if (!queue.data.length) return <p className="muted">{t('queueEmpty')}</p>;
  const approved = (products.data ?? []).filter((p) => p.pauApproved);

  return (
    <div className="stack">
      <p className="muted">{t('waitingCount', { n: queue.data.length })}</p>
      <ul className="stack">
        {queue.data.map((item) => (
          <ExpandRow key={item.diagnosisId} open={openId === item.diagnosisId}
                     onToggle={() => setOpenId(openId === item.diagnosisId ? null : item.diagnosisId)}
                     photoUrl={item.observation.photoUrl} openLabel={t('openAnswer')}
                     header={<ReviewHeader item={item} crops={crops.data} />}
                     summary={<>
                       {item.observation.text && <p className="expand-note">{item.observation.text}</p>}
                       {item.returned && <span className="chip chip-warning ai-mark">{t('returnedMarker')}</span>}
                       {/* A draft already sent and sent back is not "ready" any more. */}
                       {!(item.returned && item.aiDraft?.autoSent) && <AiMarker draft={item.aiDraft} />}
                     </>}>
            {item.observation.text && <blockquote>{item.observation.text}</blockquote>}
            <WeekBulletin points={item.bulletin ?? []} />
            <Answer item={item} products={approved} productsLoaded={!!products.data}
                    onDraft={(draft) => setDraft(item.diagnosisId, draft)}
                    onDone={() => {
                      queue.setData(queue.data!.filter((x) => x.diagnosisId !== item.diagnosisId));
                      // Drops a refresh still in flight, which could bring the answered query back.
                      queue.reload();
                    }} />
            <AiTrail draft={item.aiDraft} />
          </ExpandRow>
        ))}
      </ul>
    </div>
  );
}

function Answer({ item, products, productsLoaded, onDraft, onDone }: {
  item: ReviewItem; products: Product[]; productsLoaded: boolean;
  onDraft: (draft: AiDraft) => void; onDone: () => void;
}) {
  const { t } = useI18n();
  const answer = useSubmit((form) => {
    const followUps = followUpsFrom(rows);
    return reviewDiagnosis(item.diagnosisId, { ...formBody(form), ...(followUps.length > 0 && { followUps }) });
  }, onDone);
  const draft = item.aiDraft;
  const ready = draft?.status === 'ready' ? draft : null;
  // The boxes are filled once, when the form first shows. A draft that arrives or changes later waits for the
  // button, so a background refresh never writes over what the expert typed. A returned question starts empty:
  // the answer that did not help is loaded only on request.
  const returned = item.returned;
  const initial = ready && !returned ? ready : null;
  const [fields, setFields] = useState(() => (initial ? draftFields(initial) : answerFields));
  const [rows, setRows] = useState(() => rowsFrom(initial?.followUps));
  const [used, setUsed] = useState(() => (initial ? draftKey(initial) : null));
  // The draft that was sent is the previous answer itself, which the panel above the form already offers.
  const sent = returned && ready?.autoSent ? ready : null;
  const set = (name: keyof typeof answerFields) => (e: { target: { value: string } }) =>
    setFields((f) => ({ ...f, [name]: e.target.value }));
  function applyDraft(d: AiDraft) {
    setFields(draftFields(d));
    setRows(rowsFrom(d.followUps));
    setUsed(draftKey(d));
  }
  function applyPrevious({ previousAnswer: p }: Returned) {
    // The product and source come from the draft that was sent, when it is still here.
    const next = {
      confirmedLabel: p.confirmedLabel ?? '', comment: p.comment ?? '', advice: p.advice ?? '',
      productId: sent?.productId == null ? '' : String(sent.productId), sourceRef: sent?.sourceRef ?? '',
    };
    setFields(next);
    setUsed(JSON.stringify(next));
  }
  // The draft's product can be chosen only while it is on the approved list.
  const productId = products.some((p) => String(p.id) === fields.productId) ? fields.productId : '';
  const unapproved = !!ready && ready.productId != null && productsLoaded && !products.some((p) => p.id === ready.productId);

  return (
    <>
      {returned && <PreviousAnswer returned={returned} onUse={() => applyPrevious(returned)} />}
      {!sent && (
        <AiDraftNotice diagnosisId={item.diagnosisId} draft={draft} unapprovedProduct={unapproved}
                       isNew={!!ready && draftKey(ready) !== used}
                       onUse={() => ready && applyDraft(ready)} onRetried={onDraft} />
      )}
      <form className="stack" onSubmit={answer.onSubmit}>
        <Field label={t('diagnosisLabel')} help="expert-diagnosis" error={answer.fields.confirmedLabel}>
          <input name="confirmedLabel" required maxLength={200} list="labels"
                 value={fields.confirmedLabel} onChange={set('confirmedLabel')} />
        </Field>
        <datalist id="labels">
          {['Yellow rust', 'Brown rust', 'Powdery mildew', 'Karnal bunt', 'Aphids', 'Pink stem borer', 'Phalaris minor',
            'Broadleaf weeds', 'Zinc deficiency', 'Manganese deficiency', 'Nitrogen deficiency', 'Heat stress',
            'Lodging', 'Healthy crop', 'Photo unclear'].map((l) => <option key={l} value={l} />)}
        </datalist>
        <Field label={t('comment')} help="expert-comment" hint={t('optional')}>
          <textarea name="comment" rows={used ? 4 : 2} value={fields.comment} onChange={set('comment')} />
        </Field>
        <Field label={t('adviceText')} help="expert-advice" hint={t('optional')}>
          <textarea name="advice" rows={used ? 7 : 3} value={fields.advice} onChange={set('advice')} />
        </Field>
        <FollowUpRows rows={rows} onChange={setRows} />
        <div className="grid2">
          <Field label={t('product')} help="expert-product" hint={t('onlyApproved')} error={answer.fields.productId}>
            <select name="productId" value={productId} onChange={set('productId')}>
              <option value="">{t('noProduct')}</option>
              {products.map((p) => <option key={p.id} value={p.id}>{p.name}{p.labelDose ? ` · ${p.labelDose}` : ''}</option>)}
            </select>
          </Field>
          <Field label={t('sourceRef')} help="expert-source" hint={t('optional')}>
            <input name="sourceRef" maxLength={300} value={fields.sourceRef} onChange={set('sourceRef')} />
          </Field>
        </div>
        <ErrorBox error={answer.error} />
        <button className="btn" disabled={answer.busy}>{answer.busy ? t('saving') : t('sendAnswer')}</button>
      </form>
    </>
  );
}

/** This week's points of PAU's bulletin for the question's crop, folded. */
function WeekBulletin({ points }: { points: BulletinPoint[] }) {
  const { t, pick, date } = useI18n();
  if (!points.length) return null;
  return (
    <details className="ai-trail">
      <summary>{t('blWeekPoints', { n: points.length })}</summary>
      <ul className="ai-sources">
        {points.map((p) => (
          <li key={p.id}>
            <strong>{p.cropLabel}:</strong> {pick(p.textEn, p.textPa)}{' '}
            <span className="muted">· {t('blValidUntil', { date: date(p.validTo) })}</span>
          </li>
        ))}
      </ul>
    </details>
  );
}

/** What the AI Expert told the farmer and what the farmer said about it, above the form. */
function PreviousAnswer({ returned, onUse }: { returned: Returned; onUse: () => void }) {
  const { t, date } = useI18n();
  const previous = returned.previousAnswer;
  return (
    <div className="notice ai-notice returned">
      <strong>{t('returnedMarker')} · {date(returned.at)}</strong>
      <p className="eyebrow">{t('returnedComment')}</p>
      {returned.comment ? <blockquote>{returned.comment}</blockquote> : <p className="muted">{t('returnedNoComment')}</p>}
      <p className="eyebrow">{t('returnedPrevious')}</p>
      <p><strong>{previous.confirmedLabel}</strong></p>
      {previous.comment && <p>{previous.comment}</p>}
      {previous.advice && <p>{previous.advice}</p>}
      <p className="muted">{t('returnedUseHelp')}</p>
      <button type="button" className="btn ghost" onClick={onUse}>{t('returnedUse')}</button>
    </div>
  );
}
