'use client';

import { formBody } from '@/common/api/client';
import { useChoices } from '@/common/choices/choices';
import { ErrorBox, Field, Loading, useSubmit } from '@/common/components/ui';
import { useLoad } from '@/common/hooks/useLoad';
import { useI18n } from '@/common/i18n/i18n';
import { cropsPath } from '@/features/crop/api/cropApi';
import type { Crop } from '@/features/crop/model/types';
import { productsPath } from '@/features/knowledge/api/knowledgeApi';
import type { Product } from '@/features/knowledge/model/types';
import { reviewDiagnosis, waitingReviewsPath } from '../api/recordApi';
import type { ReviewItem } from '../model/types';

/** Photos farmers sent to an expert, oldest first, each with a form to answer it. */
export function ReviewQueue() {
  const { t, pick, date } = useI18n();
  const { label } = useChoices();
  const queue = useLoad<ReviewItem[]>(waitingReviewsPath);
  const products = useLoad<Product[]>(productsPath);
  const crops = useLoad<Crop[]>(cropsPath);
  if (queue.error) return <ErrorBox error={queue.error} retry={queue.reload} />;
  if (!queue.data) return <Loading />;
  if (!queue.data.length) return <p className="muted">{t('queueEmpty')}</p>;
  const approved = (products.data ?? []).filter((p) => p.pauApproved);
  const cropName = (code: string) => { const c = crops.data?.find((x) => x.code === code); return c ? pick(c.nameEn, c.namePa) : code; };

  return (
    <ul className="stack-lg">
      {queue.data.map((item) => (
        <li key={item.diagnosisId} className="card review">
          {item.observation.photoUrl && <img src={item.observation.photoUrl} alt="" />}
          <div className="stack">
            <p className="muted">
              {item.plotName}{item.district && `, ${label('district', item.district)}`} · {cropName(item.cropCode)} ·{' '}
              {item.observation.daysAfterSowing != null && t('day', { n: item.observation.daysAfterSowing })} · {date(item.observation.observedAt)}
              {item.taskTitle && ` · ${item.taskTitle}`}
            </p>
            {item.observation.text && <blockquote>{item.observation.text}</blockquote>}
            <Answer item={item} products={approved}
                    onDone={() => queue.setData(queue.data!.filter((x) => x.diagnosisId !== item.diagnosisId))} />
          </div>
        </li>
      ))}
    </ul>
  );
}

function Answer({ item, products, onDone }: { item: ReviewItem; products: Product[]; onDone: () => void }) {
  const { t } = useI18n();
  const answer = useSubmit((form) => reviewDiagnosis(item.diagnosisId, formBody(form)), onDone);
  return (
    <form className="stack" onSubmit={answer.onSubmit}>
      <Field label={t('diagnosisLabel')} help="expert-diagnosis" error={answer.fields.confirmedLabel}>
        <input name="confirmedLabel" required maxLength={200} list="labels" />
      </Field>
      <datalist id="labels">
        {['Yellow rust', 'Brown rust', 'Powdery mildew', 'Karnal bunt', 'Aphids', 'Pink stem borer', 'Phalaris minor',
          'Broadleaf weeds', 'Zinc deficiency', 'Manganese deficiency', 'Nitrogen deficiency', 'Heat stress',
          'Lodging', 'Healthy crop', 'Photo unclear'].map((l) => <option key={l} value={l} />)}
      </datalist>
      <Field label={t('comment')} help="expert-comment" hint={t('optional')}><textarea name="comment" rows={2} /></Field>
      <Field label={t('adviceText')} help="expert-advice" hint={t('optional')}><textarea name="advice" rows={3} /></Field>
      <div className="grid2">
        <Field label={t('product')} help="expert-product" hint={t('onlyApproved')} error={answer.fields.productId}>
          <select name="productId" defaultValue="">
            <option value="">{t('noProduct')}</option>
            {products.map((p) => <option key={p.id} value={p.id}>{p.name}{p.labelDose ? ` · ${p.labelDose}` : ''}</option>)}
          </select>
        </Field>
        <Field label={t('sourceRef')} help="expert-source" hint={t('optional')}><input name="sourceRef" maxLength={300} /></Field>
      </div>
      <ErrorBox error={answer.error} />
      <button className="btn" disabled={answer.busy}>{answer.busy ? t('saving') : t('sendAnswer')}</button>
    </form>
  );
}
