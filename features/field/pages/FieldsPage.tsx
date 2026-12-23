'use client';

import Link from 'next/link';
import { formBody } from '@/common/api/client';
import { useState } from 'react';
import { ChoiceSelect, useChoices } from '@/common/choices/choices';
import { ErrorBox, Field, Loading, useSubmit } from '@/common/components/ui';
import { useLoad } from '@/common/hooks/useLoad';
import { useI18n } from '@/common/i18n/i18n';
import { addPlot, plotsPath } from '../api/fieldApi';
import type { Plot } from '../model/types';
import { mePath } from '@/features/profile/api/farmerApi';
import type { FarmerProfile } from '@/features/profile/model/types';
import { LocationPicker } from '@/features/location/components/LocationPicker';
import { HelpTip } from '@/features/help/components/HelpTip';

export default function FieldsPage() {
  const { t } = useI18n();
  const { label } = useChoices();
  const plots = useLoad<Plot[]>(plotsPath);
  const me = useLoad<FarmerProfile>(mePath);
  const [villageId, setVillageId] = useState<number | null>(null);
  const add = useSubmit((form) => addPlot({ ...formBody(form), ...(villageId ? { villageId } : {}) }), (plot, form) => {
    form.reset();
    plots.setData([...(plots.data ?? []), plot]);
  });

  return (
    <div className="stack-lg">
      <h1>{t('fieldsTitle')}<HelpTip id="add-field" /></h1>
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
                  {[p.village, label('district', p.district)].filter(Boolean).join(', ')}
                  {p.areaAcres != null && ` · ${p.areaAcres} ac`}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
      <form className="card stack" onSubmit={add.onSubmit}>
        <h2>{t('addField')}</h2>
        <Field help="field-name" label={t('fieldName')} error={add.fields.name}><input name="name" required maxLength={200} /></Field>
        {me.data !== undefined || me.error !== undefined ? (
          <LocationPicker initialVillageId={me.data?.village?.id} error={add.fields.villageId}
                          onChange={(id) => setVillageId(id)} />
        ) : <Loading />}
        <div className="grid2">
          <Field help="area" label={t('area')} hint={t('optional')} error={add.fields.areaAcres}>
            <input name="areaAcres" type="number" min="0.01" step="0.01" inputMode="decimal" />
          </Field>
          <Field help="soil-type" label={t('soilType')} hint={t('optional')} error={add.fields.soilType}>
            <ChoiceSelect list="soil_type" name="soilType" />
          </Field>
          <Field help="irrigation" label={t('irrigation')} hint={t('optional')} error={add.fields.irrigationSource}>
            <ChoiceSelect list="irrigation_source" name="irrigationSource" />
          </Field>
        </div>
        <ErrorBox error={add.error} />
        <button className="btn" disabled={add.busy}>{add.busy ? t('saving') : t('addField')}</button>
      </form>
    </div>
  );
}
