'use client';

import { useState } from 'react';
import { formBody } from '@/common/api/client';
import { ChoiceSelect, useChoices } from '@/common/choices/choices';
import { ErrorBox, Field, useSubmit } from '@/common/components/ui';
import { useLoad } from '@/common/hooks/useLoad';
import { MONTHS, useI18n } from '@/common/i18n/i18n';
import { cropsPath } from '@/features/crop/api/cropApi';
import { CropOptions } from '@/features/crop/components/CropOptions';
import { seasonsOf } from '@/features/crop/model/growingSeason';
import type { Crop } from '@/features/crop/model/types';
import { productsPath, varietiesPath } from '@/features/crop-guide/api/cropGuideApi';
import { addProduct, addVariety } from '../api/expertDeskApi';
import type { Product, Variety } from '@/features/crop-guide/model/types';

/** The varieties and products experts can choose from. */
export function Catalog() {
  const { t, pick, date, lang } = useI18n();
  const { label } = useChoices();
  const crops = useLoad<Crop[]>(cropsPath);
  const [cropCode, setCropCode] = useState<string>();
  const code = cropCode ?? crops.data?.[0]?.code;
  const [seasonPicked, setSeason] = useState<string>();
  const seasons = seasonsOf(crops.data?.find((c) => c.code === code));
  const growingSeason = seasons.length > 1
    ? seasons.find((s) => s.code === seasonPicked)?.code ?? seasons[0].code : undefined;
  const varieties = useLoad<Variety[]>(code ? varietiesPath(code, growingSeason) : null);
  const products = useLoad<Product[]>(productsPath);
  const varietyForm = useSubmit((form) => addVariety(code!, withWindow(formBody(form)), growingSeason), (v, form) => {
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
            <select value={code} onChange={(e) => { setCropCode(e.target.value); setSeason(undefined); }} aria-label={t('crop')}>
              <CropOptions crops={crops.data} />
            </select>
          )}
          {growingSeason && (
            <select value={growingSeason} onChange={(e) => setSeason(e.target.value)} aria-label={t('growingSeason')}>
              {seasons.map((s) => <option key={s.code} value={s.code}>{pick(s.nameEn, s.namePa)}</option>)}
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
                {v.sowingFrom && v.sowingTo && ` · ${date(`2000-${v.sowingFrom}`)} – ${date(`2000-${v.sowingTo}`)}`}
              </span>
            </li>
          ))}
        </ul>
        <form className="card stack" onSubmit={varietyForm.onSubmit}>
          <h3>{t('addVariety')}</h3>
          <Field label={t('varietyName')} help="expert-variety-name" error={varietyForm.fields.name}><input name="name" required maxLength={100} /></Field>
          <div className="grid2">
            <Field label={t('duration')} help="expert-duration" hint={t('optional')} error={varietyForm.fields.durationDays}>
              <input name="durationDays" type="number" min="1" step="1" />
            </Field>
            <span />
            <Field label={t('windowStart')} help="expert-sowing-from" hint={t('optional')} error={varietyForm.fields.sowingFrom}>
              <MonthDay name="sowingFrom" months={MONTHS[lang]} />
            </Field>
            <Field label={t('windowEnd')} help="expert-sowing-until" hint={t('optional')} error={varietyForm.fields.sowingTo}>
              <MonthDay name="sowingTo" months={MONTHS[lang]} />
            </Field>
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
              <span className="muted">{[p.activeIngredient, label('product_category', p.category), p.labelDose].filter(Boolean).join(' · ')}</span>
              <span className={p.pauApproved ? 'chip chip-live' : 'chip chip-retired'}>{p.pauApproved ? t('approved') : t('notApproved')}</span>
            </li>
          ))}
        </ul>
        <form className="card stack" onSubmit={productForm.onSubmit}>
          <h3>{t('addProduct')}</h3>
          <Field label={t('productName')} help="expert-product-name" error={productForm.fields.name}><input name="name" required maxLength={200} /></Field>
          <div className="grid2">
            <Field label={t('activeIngredient')} help="expert-ingredient" hint={t('optional')}><input name="activeIngredient" maxLength={200} /></Field>
            <Field label={t('category')} help="expert-category" hint={t('optional')} error={productForm.fields.category}>
              <ChoiceSelect list="product_category" name="category" />
            </Field>
            <Field label={t('labelDose')} help="expert-dose" hint={t('optional')}><input name="labelDose" maxLength={200} /></Field>
          </div>
          <Field label={t('restrictions')} help="expert-restrictions" hint={t('optional')}><textarea name="restrictions" rows={2} /></Field>
          <label className="check"><input type="checkbox" name="pauApproved" /> {t('pauApproved')}</label>
          <ErrorBox error={productForm.error} />
          <button className="btn" disabled={productForm.busy}>{t('addProduct')}</button>
        </form>
      </section>
    </div>
  );
}

/** A day of the year without a year: the variety's PAU edition says which season. */
function MonthDay({ name, months }: { name: string; months: string[] }) {
  const { t } = useI18n();
  return (
    <div style={{ display: 'flex', gap: '.5rem' }}>
      <select name={`${name}Month`} aria-label={t('month')} defaultValue="" style={{ flex: 2, minWidth: 0 }}>
        <option value="" />
        {months.map((m, i) => <option key={m} value={i + 1}>{m}</option>)}
      </select>
      <select name={`${name}Day`} aria-label={t('dayOfMonth')} defaultValue="" style={{ flex: 1, minWidth: 0 }}>
        <option value="" />
        {Array.from({ length: 31 }, (_, i) => <option key={i} value={i + 1}>{i + 1}</option>)}
      </select>
    </div>
  );
}

/** Turns the month and day pickers into the "MM-DD" the backend stores; a half-filled one is sent as it is, to be refused. */
function withWindow(body: Record<string, unknown>): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(body)) if (!/(Month|Day)$/.test(k)) out[k] = v;
  for (const end of ['sowingFrom', 'sowingTo']) {
    const m = body[`${end}Month`];
    const d = body[`${end}Day`];
    if (m && d) out[end] = `${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    else if (m || d) out[end] = `${m ?? ''}-${d ?? ''}`;
  }
  return out;
}
