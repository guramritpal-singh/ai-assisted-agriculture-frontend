'use client';

import Link from 'next/link';
import { formBody } from '@/common/api/client';
import { ErrorBox, Field, Loading, useSubmit } from '@/common/components/ui';
import { useLoad } from '@/common/hooks/useLoad';
import { useI18n } from '@/common/i18n/i18n';
import { addPlot, plotsPath } from '../api/fieldApi';
import type { Plot } from '../model/types';

export default function FieldsPage() {
  const { t } = useI18n();
  const plots = useLoad<Plot[]>(plotsPath);
  const add = useSubmit((form) => addPlot(formBody(form)), (plot, form) => {
    form.reset();
    plots.setData([...(plots.data ?? []), plot]);
  });

  return (
    <div className="stack-lg">
      <h1>{t('fieldsTitle')}</h1>
      <ErrorBox error={plots.error} retry={plots.reload} />
      {!plots.data && !plots.error && <Loading />}
      {plots.data?.length === 0 && <p className="muted">{t('noFields')}</p>}
      {plots.data && plots.data.length > 0 && (
        <ul className="list">
          {plots.data.map((p) => (
            <li key={p.id}>
              <Link href={`/fields/${p.id}`} className="list-item">
                <strong>{p.name}</strong>
                <span className="muted">
                  {[p.village, p.district].filter(Boolean).join(', ')}
                  {p.areaAcres != null && ` · ${p.areaAcres} ac`}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
      <form className="card stack" onSubmit={add.onSubmit}>
        <h2>{t('addField')}</h2>
        <Field label={t('fieldName')} error={add.fields.name}><input name="name" required maxLength={200} /></Field>
        <div className="grid2">
          <Field label={t('village')} hint={t('optional')}><input name="village" maxLength={100} /></Field>
          <Field label={t('district')} hint={t('optional')}><input name="district" maxLength={100} list="districts" /></Field>
          <Field label={t('area')} hint={t('optional')} error={add.fields.areaAcres}>
            <input name="areaAcres" type="number" min="0.01" step="0.01" inputMode="decimal" />
          </Field>
          <Field label={t('soilType')} hint={t('optional')}>
            <select name="soilType" defaultValue="">
              <option value="" />
              {['Sandy', 'Sandy loam', 'Loam', 'Clay loam', 'Clay'].map((s) => <option key={s}>{s}</option>)}
            </select>
          </Field>
          <Field label={t('irrigation')} hint={t('optional')}>
            <select name="irrigationSource" defaultValue="">
              <option value="" />
              {['Tubewell', 'Canal', 'Tubewell and canal', 'Rainfed'].map((s) => <option key={s}>{s}</option>)}
            </select>
          </Field>
        </div>
        <datalist id="districts">
          {['Amritsar', 'Barnala', 'Bathinda', 'Faridkot', 'Fatehgarh Sahib', 'Fazilka', 'Ferozepur', 'Gurdaspur',
            'Hoshiarpur', 'Jalandhar', 'Kapurthala', 'Ludhiana', 'Malerkotla', 'Mansa', 'Moga', 'Pathankot', 'Patiala',
            'Rupnagar', 'Sahibzada Ajit Singh Nagar', 'Sangrur', 'Shaheed Bhagat Singh Nagar', 'Sri Muktsar Sahib',
            'Tarn Taran'].map((d) => <option key={d} value={d} />)}
        </datalist>
        <ErrorBox error={add.error} />
        <button className="btn" disabled={add.busy}>{add.busy ? t('saving') : t('addField')}</button>
      </form>
    </div>
  );
}
