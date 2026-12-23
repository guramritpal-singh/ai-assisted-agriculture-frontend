'use client';

import { formBody } from '@/common/api/client';
import { ChoiceSelect, useChoices } from '@/common/choices/choices';
import { ErrorBox, Field, StatusChip, useSubmit } from '@/common/components/ui';
import { useLoad } from '@/common/hooks/useLoad';
import { useI18n } from '@/common/i18n/i18n';
import { todayInPunjab } from '@/common/lib/dates';
import { cropsPath } from '@/features/crop/api/cropApi';
import type { Crop } from '@/features/crop/model/types';
import { alertsPath } from '@/features/crop-guide/api/cropGuideApi';
import { publishAlert } from '../api/expertDeskApi';
import type { Alert } from '@/features/crop-guide/model/types';

/** Publish an alert for a district and crop, and see the ones already out. */
export function AlertDesk() {
  const { t, pick, date } = useI18n();
  const { label } = useChoices();
  const alerts = useLoad<Alert[]>(alertsPath);
  const crops = useLoad<Crop[]>(cropsPath);
  const cropName = (code: string) => { const c = crops.data?.find((x) => x.code === code); return c ? pick(c.nameEn, c.namePa) : code; };
  const add = useSubmit((form) => publishAlert(formBody(form)), (a, form) => {
    form.reset();
    alerts.setData([a, ...(alerts.data ?? [])]);
  });
  return (
    <div className="stack-lg">
      <form className="card stack" onSubmit={add.onSubmit}>
        <h2>{t('newAlert')}</h2>
        <Field label={t('alertTitle')} help="expert-alert-title" error={add.fields.title}><input name="title" required maxLength={200} /></Field>
        <Field label={t('alertBody')} help="expert-alert-message" hint={t('optional')}><textarea name="body" rows={3} /></Field>
        <div className="grid2">
          <Field label={t('district')} help="expert-district" error={add.fields.district}>
            <ChoiceSelect list="district" name="district" empty={t('allDistricts')} />
          </Field>
          <Field label={t('crop')} help="expert-crop">
            <select name="cropCode" defaultValue="">
              <option value="">{t('allCrops')}</option>
              {crops.data?.map((c) => <option key={c.code} value={c.code}>{pick(c.nameEn, c.namePa)}</option>)}
            </select>
          </Field>
          <Field label={t('severity')} help="expert-severity">
            <select name="severity" defaultValue="warning">
              <option value="info">{t('sevInfo')}</option>
              <option value="warning">{t('sevWarning')}</option>
              <option value="urgent">{t('sevUrgent')}</option>
            </select>
          </Field>
          <Field label={t('validFrom')} help="expert-valid-from" error={add.fields.validFrom}><input name="validFrom" type="date" required defaultValue={todayInPunjab()} /></Field>
          <Field label={t('validTo')} help="expert-valid-to" hint={t('optional')}><input name="validTo" type="date" /></Field>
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
              {a.district ? label('district', a.district) : t('allDistricts')} · {a.cropCode ? cropName(a.cropCode) : t('allCrops')} · {date(a.validFrom)}{a.validTo && ` – ${date(a.validTo)}`}
            </p>
          </li>
        ))}
      </ul>
    </div>
  );
}
