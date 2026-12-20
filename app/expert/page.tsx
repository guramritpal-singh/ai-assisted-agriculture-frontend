'use client';

import { useState } from 'react';
import { ErrorBox, Field, Loading, StatusChip, useSubmit } from '@/components/ui';
import { formBody, send, todayInPunjab, type Alert, type Crop, type Product, type ReviewItem, type Rule, type Variety } from '@/lib/api';
import { useI18n } from '@/lib/i18n';
import { useLoad } from '@/lib/useLoad';

type Tab = 'queue' | 'tips' | 'alerts' | 'catalog';

export default function ExpertPage() {
  const { t } = useI18n();
  const [tab, setTab] = useState<Tab>('queue');
  const tabs: [Tab, string][] = [['queue', t('tabQueue')], ['tips', t('tabTips')], ['alerts', t('tabAlerts')], ['catalog', t('tabCatalog')]];
  return (
    <div className="stack-lg">
      <h1>{t('expertTitle')}</h1>
      <div className="tabs" role="tablist">
        {tabs.map(([key, label]) => (
          <button key={key} type="button" role="tab" aria-selected={tab === key} className={tab === key ? 'on' : undefined}
                  onClick={() => setTab(key)}>{label}</button>
        ))}
      </div>
      {tab === 'queue' && <Queue />}
      {tab === 'tips' && <Tips />}
      {tab === 'alerts' && <Alerts />}
      {tab === 'catalog' && <Catalog />}
    </div>
  );
}

function Queue() {
  const { t, pick, date } = useI18n();
  const queue = useLoad<ReviewItem[]>('/reviews/waiting');
  const products = useLoad<Product[]>('/products');
  const crops = useLoad<Crop[]>('/crops');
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
              {item.plotName}{item.district && `, ${item.district}`} · {cropName(item.cropCode)} ·{' '}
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
  const answer = useSubmit((form) => send('POST', `/diagnoses/${item.diagnosisId}/review`, formBody(form)), onDone);
  return (
    <form className="stack" onSubmit={answer.onSubmit}>
      <Field label={t('diagnosisLabel')} error={answer.fields.confirmedLabel}>
        <input name="confirmedLabel" required maxLength={200} list="labels" />
      </Field>
      <datalist id="labels">
        {['Yellow rust', 'Brown rust', 'Powdery mildew', 'Karnal bunt', 'Aphids', 'Pink stem borer', 'Phalaris minor',
          'Broadleaf weeds', 'Zinc deficiency', 'Manganese deficiency', 'Nitrogen deficiency', 'Heat stress',
          'Lodging', 'Healthy crop', 'Photo unclear'].map((l) => <option key={l} value={l} />)}
      </datalist>
      <Field label={t('comment')} hint={t('optional')}><textarea name="comment" rows={2} /></Field>
      <Field label={t('adviceText')} hint={t('optional')}><textarea name="advice" rows={3} /></Field>
      <div className="grid2">
        <Field label={t('product')} hint={t('onlyApproved')} error={answer.fields.productId}>
          <select name="productId" defaultValue="">
            <option value="">{t('noProduct')}</option>
            {products.map((p) => <option key={p.id} value={p.id}>{p.name}{p.labelDose ? ` · ${p.labelDose}` : ''}</option>)}
          </select>
        </Field>
        <Field label={t('sourceRef')} hint={t('optional')}><input name="sourceRef" maxLength={300} /></Field>
      </div>
      <ErrorBox error={answer.error} />
      <button className="btn" disabled={answer.busy}>{answer.busy ? t('saving') : t('sendAnswer')}</button>
    </form>
  );
}

function Tips() {
  const { t } = useI18n();
  const rules = useLoad<Rule[]>('/rules');
  const [error, setError] = useState<unknown>();
  if (rules.error) return <ErrorBox error={rules.error} retry={rules.reload} />;
  if (!rules.data) return <Loading />;
  if (!rules.data.length) return <p className="muted">{t('noTips')}</p>;
  const order = { review: 0, draft: 1, live: 2, retired: 3 };
  const sorted = [...rules.data].sort((a, b) => order[a.status] - order[b.status] || b.id - a.id);
  const text = (o: Record<string, unknown>) => Object.entries(o).map(([k, v]) => k === 'symptom' || k === 'alert' ? String(v) : `${k}: ${String(v)}`).join(' · ');

  async function setStatus(rule: Rule, status: Rule['status']) {
    setError(undefined);
    try {
      const next = await send<Rule>('PATCH', `/rules/${rule.id}`, { status });
      rules.setData(rules.data!.map((r) => (r.id === next.id ? next : r)));
    } catch (e) {
      setError(e);
    }
  }

  return (
    <div className="stack">
      <ErrorBox error={error} />
      <ul className="stack">
        {sorted.map((r) => (
          <li key={r.id} className="card stack">
            <div className="row between">
              <span className="muted">{r.cropCode} · {r.stageCode?.replaceAll('_', ' ').toLowerCase()} · {t('from', { origin: r.origin })}</span>
              <StatusChip status={r.status} />
            </div>
            <p><strong>{t('when')}:</strong> {text(r.condition)}</p>
            <p><strong>{t('then')}:</strong> {text(r.action)}</p>
            <div className="row">
              {r.status !== 'live' && <button type="button" className="btn" onClick={() => setStatus(r, 'live')}>{t('makeLive')}</button>}
              {r.status !== 'review' && <button type="button" className="btn ghost" onClick={() => setStatus(r, 'review')}>{t('backToReview')}</button>}
              {r.status !== 'retired' && <button type="button" className="btn ghost" onClick={() => setStatus(r, 'retired')}>{t('retire')}</button>}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Alerts() {
  const { t, pick, date } = useI18n();
  const alerts = useLoad<Alert[]>('/alerts');
  const crops = useLoad<Crop[]>('/crops');
  const add = useSubmit((form) => send<Alert>('POST', '/alerts', formBody(form)), (a, form) => {
    form.reset();
    alerts.setData([a, ...(alerts.data ?? [])]);
  });
  return (
    <div className="stack-lg">
      <form className="card stack" onSubmit={add.onSubmit}>
        <h2>{t('newAlert')}</h2>
        <Field label={t('alertTitle')} error={add.fields.title}><input name="title" required maxLength={200} /></Field>
        <Field label={t('alertBody')} hint={t('optional')}><textarea name="body" rows={3} /></Field>
        <div className="grid2">
          <Field label={t('district')} hint={t('allDistricts')}><input name="district" maxLength={100} /></Field>
          <Field label={t('crop')}>
            <select name="cropCode" defaultValue="">
              <option value="">{t('allCrops')}</option>
              {crops.data?.map((c) => <option key={c.code} value={c.code}>{pick(c.nameEn, c.namePa)}</option>)}
            </select>
          </Field>
          <Field label={t('severity')}>
            <select name="severity" defaultValue="warning">
              <option value="info">{t('sevInfo')}</option>
              <option value="warning">{t('sevWarning')}</option>
              <option value="urgent">{t('sevUrgent')}</option>
            </select>
          </Field>
          <Field label={t('validFrom')} error={add.fields.validFrom}><input name="validFrom" type="date" required defaultValue={todayInPunjab()} /></Field>
          <Field label={t('validTo')} hint={t('optional')}><input name="validTo" type="date" /></Field>
        </div>
        <ErrorBox error={add.error} />
        <button className="btn" disabled={add.busy}>{t('publish')}</button>
      </form>
      <ErrorBox error={alerts.error} retry={alerts.reload} />
      {alerts.data?.length === 0 && <p className="muted">{t('noAlerts')}</p>}
      <ul className="stack">
        {alerts.data?.map((a) => (
          <li key={a.id} className={`alert alert-${a.severity}`}>
            <div className="row between"><strong>{a.title}</strong><StatusChip status={a.severity} /></div>
            {a.body && <p>{a.body}</p>}
            <p className="muted">
              {a.district ?? t('allDistricts')} · {a.cropCode ?? t('allCrops')} · {date(a.validFrom)}{a.validTo && ` – ${date(a.validTo)}`}
            </p>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Catalog() {
  const { t, pick, date } = useI18n();
  const crops = useLoad<Crop[]>('/crops');
  const [cropCode, setCropCode] = useState<string>();
  const code = cropCode ?? crops.data?.[0]?.code;
  const varieties = useLoad<Variety[]>(code ? `/crops/${code}/varieties` : null);
  const products = useLoad<Product[]>('/products');
  const addVariety = useSubmit((form) => send<Variety>('POST', `/crops/${code}/varieties`, formBody(form)), (v, form) => {
    form.reset();
    varieties.setData([...(varieties.data ?? []), v].sort((a, b) => a.name.localeCompare(b.name)));
  });
  const addProduct = useSubmit((form) => send<Product>('POST', '/products', formBody(form)), (p, form) => {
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
        <form className="card stack" onSubmit={addVariety.onSubmit}>
          <h3>{t('addVariety')}</h3>
          <Field label={t('varietyName')} error={addVariety.fields.name}><input name="name" required maxLength={100} /></Field>
          <div className="grid2">
            <Field label={t('duration')} hint={t('optional')} error={addVariety.fields.durationDays}>
              <input name="durationDays" type="number" min="1" step="1" />
            </Field>
            <span />
            <Field label={t('windowStart')} hint={t('optional')}><input name="sowingWindowStart" type="date" /></Field>
            <Field label={t('windowEnd')} hint={t('optional')}><input name="sowingWindowEnd" type="date" /></Field>
          </div>
          <ErrorBox error={addVariety.error} />
          <button className="btn" disabled={addVariety.busy || !code}>{t('addVariety')}</button>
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
        <form className="card stack" onSubmit={addProduct.onSubmit}>
          <h3>{t('addProduct')}</h3>
          <Field label={t('productName')} error={addProduct.fields.name}><input name="name" required maxLength={200} /></Field>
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
          <ErrorBox error={addProduct.error} />
          <button className="btn" disabled={addProduct.busy}>{t('addProduct')}</button>
        </form>
      </section>
    </div>
  );
}
