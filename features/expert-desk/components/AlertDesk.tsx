'use client';

import { useRef, useState } from 'react';
import { ApiError, formBody } from '@/common/api/client';
import { ChoiceSelect, useChoices } from '@/common/choices/choices';
import { ErrorBox, Field, StatusChip, useSubmit } from '@/common/components/ui';
import { useLoad } from '@/common/hooks/useLoad';
import { useI18n } from '@/common/i18n/i18n';
import { todayInPunjab } from '@/common/lib/dates';
import { CropOptions } from '@/features/crop/components/CropOptions';
import { cropsPath } from '@/features/crop/api/cropApi';
import type { Crop } from '@/features/crop/model/types';
import { alertsPath } from '@/features/crop-guide/api/cropGuideApi';
import { publishAlert, translateAlert } from '../api/expertDeskApi';
import type { Alert } from '@/features/crop-guide/model/types';

/** Publish an alert for a district and crop, and see the ones already out. */
export function AlertDesk() {
  const { t, pick, date } = useI18n();
  const { label } = useChoices();
  const alerts = useLoad<Alert[]>(alertsPath);
  const crops = useLoad<Crop[]>(cropsPath);
  const cropName = (code: string) => { const c = crops.data?.find((x) => x.code === code); return c ? pick(c.nameEn, c.namePa) : code; };
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  // The translation on show for checking, and the text it was made from.
  const [draft, setDraft] = useState<{ lang: 'en' | 'pa'; title: string; body: string; from: { title: string; body: string } }>();
  const [translating, setTranslating] = useState(false);
  const [translateError, setTranslateError] = useState<unknown>();
  // An answer that arrives after the alert it was asked for is published is dropped.
  const asked = useRef(0);
  // Edited since it was translated: it is not sent, and the server translates the new text.
  const stale = !!draft && (draft.from.title !== title.trim() || draft.from.body !== body.trim());

  async function translate() {
    const from = { title: title.trim(), body: body.trim() };
    const mine = ++asked.current;
    setTranslating(true);
    setTranslateError(undefined);
    try {
      const answer = await translateAlert(from);
      if (mine === asked.current) setDraft({ lang: answer.lang, title: answer.title, body: answer.body ?? '', from });
    } catch (err) {
      if (mine !== asked.current) return;
      setDraft(undefined);
      setTranslateError(err);
    } finally {
      if (mine === asked.current) setTranslating(false);
    }
  }

  const add = useSubmit((form) => publishAlert({
    ...formBody(form),
    ...(draft && !stale && { translatedTitle: draft.title.trim(), translatedBody: draft.body.trim() || undefined }),
  }), (a, form) => {
    form.reset();
    asked.current++;
    setTitle('');
    setBody('');
    setDraft(undefined);
    setTranslating(false);
    setTranslateError(undefined);
    alerts.setData([a, ...(alerts.data ?? [])]);
  });
  return (
    <div className="stack-lg">
      <form className="card stack" onSubmit={add.onSubmit}>
        <h2>{t('newAlert')}</h2>
        <Field label={t('alertTitle')} help="expert-alert-title" error={add.fields.title}><input name="title" required maxLength={200} onChange={(e) => setTitle(e.target.value)} /></Field>
        <Field label={t('alertBody')} help="expert-alert-message" hint={t('optional')}><textarea name="body" rows={3} onChange={(e) => setBody(e.target.value)} /></Field>
        <div className="grid2">
          <Field label={t('district')} help="expert-district" error={add.fields.district}>
            <ChoiceSelect list="district" name="district" empty={t('allDistricts')} />
          </Field>
          <Field label={t('crop')} help="expert-crop">
            <select name="cropCode" defaultValue="">
              <option value="">{t('allCrops')}</option>
              <CropOptions crops={crops.data} />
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
        <p className="muted">{t('alertLanguageHelp')}</p>
        {!draft && (
          <button type="button" className="btn ghost" disabled={!title.trim() || translating} onClick={translate}>
            {t(translating ? 'translating' : 'checkTranslation')}
          </button>
        )}
        {translateError instanceof ApiError && translateError.status === 503
          ? <p className="error" role="alert">{t('translationUnavailable')}</p>
          : <ErrorBox error={translateError} />}
        {draft && (
          <fieldset className="stack">
            <legend>{t(draft.lang === 'pa' ? 'punjabiVersion' : 'englishVersion')}</legend>
            {stale
              ? (
                <div className="notice stack">
                  <span role="status">{t('translationStale')}</span>
                  <button type="button" className="btn ghost" disabled={!title.trim() || translating} onClick={translate}>
                    {t(translating ? 'translating' : 'translateAgain')}
                  </button>
                </div>
              )
              : <p className="muted">{t('translationCheckHint')}</p>}
            <Field label={t('alertTitle')}>
              <input lang={draft.lang} value={draft.title} required maxLength={300} disabled={stale}
                     onChange={(e) => setDraft({ ...draft, title: e.target.value })} />
            </Field>
            <Field label={t('alertBody')}>
              <textarea lang={draft.lang} rows={3} value={draft.body} required={!!draft.from.body} disabled={stale}
                        onChange={(e) => setDraft({ ...draft, body: e.target.value })} />
            </Field>
          </fieldset>
        )}
        <ErrorBox error={add.error} />
        <button className="btn" disabled={add.busy}>{t('publish')}</button>
      </form>
      <ErrorBox error={alerts.error} retry={alerts.reload} />
      {alerts.data?.length === 0 && <p className="muted">{t('noAlerts')}</p>}
      <ul className="stack">
        {alerts.data?.map((a) => (
          <li key={a.id} className={`alert alert-${a.severity}`}>
            <div className="row between">
              <strong>{a.title}</strong>
              <span>
                {a.translation && (
                  <span className="chip chip-active">
                    <span aria-hidden>{a.translation.lang.toUpperCase()} ✓</span>
                    <span className="sr-only">{t(a.translation.lang === 'pa' ? 'hasPunjabi' : 'hasEnglish')}</span>
                  </span>
                )}{' '}
                <StatusChip status={a.severity} />
              </span>
            </div>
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
