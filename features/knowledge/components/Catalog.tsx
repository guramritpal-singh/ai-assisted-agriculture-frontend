'use client';

import { useState } from 'react';
import { formBody } from '@/common/api/client';
import { ErrorBox, Field, useSubmit } from '@/common/components/ui';
import { useLoad } from '@/common/hooks/useLoad';
import { useI18n } from '@/common/i18n/i18n';
import { cropsPath } from '@/features/crop/api/cropApi';
import type { Crop } from '@/features/crop/model/types';
import { addProduct, addVariety, productsPath, varietiesPath } from '../api/knowledgeApi';
import type { Product, Variety } from '../model/types';

/** The varieties and products experts can choose from. */
export function Catalog() {
  const { t, pick, date } = useI18n();
  const crops = useLoad<Crop[]>(cropsPath);
  const [cropCode, setCropCode] = useState<string>();
  const code = cropCode ?? crops.data?.[0]?.code;
  const varieties = useLoad<Variety[]>(code ? varietiesPath(code) : null);
  const products = useLoad<Product[]>(productsPath);
  const varietyForm = useSubmit((form) => addVariety(code!, formBody(form)), (v, form) => {
    form.reset();
    varieties.setData([...(varieties.data ?? []), v].sort((a, b) => a.name.localeCompare(b.name)));
  });
  const productForm = useSubmit((form) => addProduct(formBody(form)), (p, form) => {
    form.reset();
    products.setData([...(products.data ?? []), p].sort((a, b) => a.name.localeCompare(b.name)));
  });

  return (
    <div className="columns">
      <section className="stack">
        <div className="row between">
          <h2>{t('varietiesTitle')}</h2>
          {crops.data && crops.data.length > 1 && (
            <select value={code} onChange={(e) => setCropCode(e.target.value)} aria-label={t('crop')}>
              {crops.data.map((c) => <option key={c.code} value={c.code}>{pick(c.nameEn, c.namePa)}</option>)}
            </select>
          )}
        </div>
        <ErrorBox error={varieties.error} retry={varieties.reload} />
        {varieties.data?.length === 0 && <p className="muted">{t('noVarieties')}</p>}
        <ul className="list">
          {varieties.data?.map((v) => (
            <li key={v.id} className="list-item">
              <strong>{v.name}</strong>
              <span className="muted">
                {v.durationDays && `${v.durationDays} d`}
                {v.sowingWindowStart && ` · ${date(v.sowingWindowStart)} – ${date(v.sowingWindowEnd)}`}
              </span>
            </li>
          ))}
        </ul>
        <form className="card stack" onSubmit={varietyForm.onSubmit}>
          <h3>{t('addVariety')}</h3>
          <Field label={t('varietyName')} error={varietyForm.fields.name}><input name="name" required maxLength={100} /></Field>
          <div className="grid2">
            <Field label={t('duration')} hint={t('optional')} error={varietyForm.fields.durationDays}>
              <input name="durationDays" type="number" min="1" step="1" />
            </Field>
            <span />
            <Field label={t('windowStart')} hint={t('optional')}><input name="sowingWindowStart" type="date" /></Field>
            <Field label={t('windowEnd')} hint={t('optional')}><input name="sowingWindowEnd" type="date" /></Field>
          </div>
          <ErrorBox error={varietyForm.error} />
          <button className="btn" disabled={varietyForm.busy || !code}>{t('addVariety')}</button>
        </form>
      </section>

      <section className="stack">
        <h2>{t('productsTitle')}</h2>
        <ErrorBox error={products.error} retry={products.reload} />
        {products.data?.length === 0 && <p className="muted">{t('noProducts')}</p>}
        <ul className="list">
          {products.data?.map((p) => (
            <li key={p.id} className="list-item">
              <strong>{p.name}</strong>
              <span className="muted">{[p.activeIngredient, p.category, p.labelDose].filter(Boolean).join(' · ')}</span>
              <span className={p.pauApproved ? 'chip chip-live' : 'chip chip-retired'}>{p.pauApproved ? t('approved') : t('notApproved')}</span>
            </li>
          ))}
        </ul>
        <form className="card stack" onSubmit={productForm.onSubmit}>
          <h3>{t('addProduct')}</h3>
          <Field label={t('productName')} error={productForm.fields.name}><input name="name" required maxLength={200} /></Field>
          <div className="grid2">
            <Field label={t('activeIngredient')} hint={t('optional')}><input name="activeIngredient" maxLength={200} /></Field>
            <Field label={t('category')} hint={t('optional')}>
              <select name="category" defaultValue="">
                <option value="" />
                {['Herbicide', 'Fungicide', 'Insecticide', 'Fertiliser', 'Micronutrient', 'Seed treatment'].map((c) => <option key={c}>{c}</option>)}
              </select>
            </Field>
            <Field label={t('labelDose')} hint={t('optional')}><input name="labelDose" maxLength={200} /></Field>
          </div>
          <Field label={t('restrictions')} hint={t('optional')}><textarea name="restrictions" rows={2} /></Field>
          <label className="check"><input type="checkbox" name="pauApproved" /> {t('pauApproved')}</label>
          <ErrorBox error={productForm.error} />
          <button className="btn" disabled={productForm.busy}>{t('addProduct')}</button>
        </form>
      </section>
    </div>
  );
}
