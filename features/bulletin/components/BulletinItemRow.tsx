'use client';

import { useEffect, useState } from 'react';
import { ErrorBox, useSubmit } from '@/common/components/ui';
import { useI18n, type Key } from '@/common/i18n/i18n';
import { CropOptions } from '@/features/crop/components/CropOptions';
import type { Crop } from '@/features/crop/model/types';
import { changeItem } from '../api/bulletinApi';
import {
  EFFECTS, isPunjabiMissing, isTaskTitleMissing, isTooLong, isUnchecked, NOTICE_MAX, TASK_KINDS, TASK_TITLE_MAX, ZONES,
  type BulletinItem, type Effect, type Id, type ItemChange, type TaskKind, type Zone,
} from '../model/types';

export const ZONE_KEYS: Record<Zone, Key> = {
  all: 'blZoneAll', submontane: 'blZoneSubmontane', central: 'blZoneCentral', southwest: 'blZoneSouthwest',
};
export const EFFECT_KEYS: Record<Effect, Key> = { wait: 'blEffectWait', do_now: 'blEffectDoNow', info: 'blEffectInfo' };
const KIND_KEYS: Record<TaskKind, Key> = {
  irrigation: 'blKindIrrigation', fertilizer: 'blKindFertilizer', spray: 'blKindSpray', scout: 'blKindScout',
  photo: 'blKindPhoto', weed: 'blKindWeed', harvest: 'blKindHarvest', other: 'blKindOther',
};

type Field = Exclude<keyof ItemChange, 'dropped' | 'checked'>;
const same = (a: unknown, b: unknown) =>
  Array.isArray(a) && Array.isArray(b) ? [...a].sort().join() === [...b].sort().join() : (a ?? '') === (b ?? '');

/**
 * One item of the review table. Only what the expert has changed and not yet saved is kept here, so the rest always
 * shows what the server last answered. onUnsettled says when the row has changes not yet on the server.
 */
export function BulletinItemRow({ bulletinId, item, crops, editable, validUntil, locked, onSaved, onUnsettled }: {
  bulletinId: Id; item: BulletinItem; crops: Crop[]; editable: boolean;
  /** The bulletin's last day: no point may be given a later one. */
  validUntil: string | null;
  /** Set while the whole bulletin is being translated or published: nothing is edited or saved meanwhile. */
  locked: boolean;
  onSaved: (item: BulletinItem) => void; onUnsettled: (itemId: Id, unsettled: boolean) => void;
}) {
  const { t, pick } = useI18n();
  const [edits, setEdits] = useState<ItemChange>({});
  const value = <K extends Field>(key: K) => (edits[key] ?? item[key] ?? '') as NonNullable<BulletinItem[K]>;
  const set = <K extends Field>(key: K, next: NonNullable<ItemChange[K]>) => setEdits((e) => ({ ...e, [key]: next }));
  const changed = (Object.keys(edits) as Field[]).filter((key) => !same(edits[key], item[key]));
  const dirty = changed.length > 0;

  // Drops the edits the server now has; anything typed while saving stays.
  const settle = (sent: ItemChange) => setEdits((now) => Object.fromEntries(
    Object.entries(now).filter(([key, v]) => !same(v, sent[key as Field]))) as ItemChange);

  const save = useSubmit(async () => {
    const change = Object.fromEntries(changed.map((key) => [key, edits[key]])) as ItemChange;
    return { change, saved: await changeItem(bulletinId, item.id, change) };
  }, ({ change, saved }) => {
    onSaved(saved);
    settle(change);
  });
  const toggle = useSubmit(() => changeItem(bulletinId, item.id, { dropped: !item.dropped }), onSaved);
  const check = useSubmit(() => changeItem(bulletinId, item.id, { checked: true }), onSaved);
  const busy = save.busy || toggle.busy || check.busy;

  const unsettled = dirty || busy;
  useEffect(() => {
    onUnsettled(item.id, unsettled);
    return () => onUnsettled(item.id, false);
  }, [item.id, unsettled, onUnsettled]);

  const fixed = !editable || item.dropped || locked;
  const kinds = value('taskKinds');
  const cropCode = value('cropCode');
  const known = cropCode === 'all' || cropCode === 'other' || crops.some((c) => c.code === cropCode);
  const noDates = !value('validFrom') || !value('validTo');
  // The English was changed but not its Punjabi, which may now say something else.
  const stale = (en: Field, pa: Field) => changed.includes(en) && !changed.includes(pa) && !!item[pa];
  // Saved English with no Punjabi, as after an edit: the server clears the old one.
  const missing = (en: Field, pa: Field) => !fixed && !!item[en] && !item[pa] && !changed.includes(pa);
  const punjabiNote = (en: Field, pa: Field) => (stale(en, pa) || missing(en, pa)) && (
    <small className="notice" role="status">{t(stale(en, pa) ? 'blCheckPunjabi' : 'blPunjabiMissing')}</small>
  );

  const area = (key: 'textEn' | 'textPa' | 'noticeEn' | 'noticePa', label: Key, lang: 'en' | 'pa', max?: number) => (
    <label className="field">
      <span className="field-label">{t(label)}{max && (
        <em className={value(key).length > max ? 'field-error' : undefined}> · {value(key).length}/{max}</em>
      )}</span>
      <textarea lang={lang} rows={max ? 3 : 5} maxLength={max} readOnly={fixed} value={value(key)}
                onChange={(e) => set(key, e.target.value)} />
    </label>
  );

  const asTask = !!value('asTask');
  const title = (key: 'taskTitleEn' | 'taskTitlePa', label: Key, lang: 'en' | 'pa') => (
    <label className="field">
      <span className="field-label">{t(label)}</span>
      <input lang={lang} maxLength={TASK_TITLE_MAX} readOnly={fixed} value={value(key)}
             onChange={(e) => set(key, e.target.value)} />
    </label>
  );

  return (
    <tr className={item.dropped ? 'bulletin-dropped' : undefined}>
      <td className="bulletin-applies">
        <div className="stack">
          {!item.verbatim && (item.edited
            ? <small className="muted">{t('blChecked')}</small>
            : <span className="chip chip-warning bulletin-flag">{t('blNotVerbatim')}</span>)}
          {isTooLong(item) && <span className="chip chip-overdue bulletin-flag">{t('blTooLong', { max: NOTICE_MAX })}</span>}
          {editable && isPunjabiMissing(item) && <span className="chip chip-warning bulletin-flag">{t('blPunjabiMissingChip')}</span>}
          {editable && isTaskTitleMissing(item) && <span className="chip chip-warning bulletin-flag">{t('blTaskTitleMissingChip')}</span>}
          {item.cropCode === 'other' && <span className="chip chip-pending bulletin-flag">{t('blStoredOnly')}</span>}
          {item.dropped && <span className="chip chip-retired bulletin-flag">{t('blDropped')}</span>}
          <label className="field">
            <span className="field-label">{t('crop')}</span>
            <select value={cropCode} disabled={fixed} onChange={(e) => set('cropCode', e.target.value)}>
              <option value="all">{t('allCrops')}</option>
              <CropOptions crops={crops} />
              {!known && <option value={cropCode}>{cropCode}</option>}
              <option value="other">{t('blCropOther')}</option>
            </select>
            {item.cropLabel && <small className="muted">{t('blAsPrinted', { crop: item.cropLabel })}</small>}
          </label>
          <label className="field">
            <span className="field-label">{t('blZone')}</span>
            <select value={value('zone')} disabled={fixed} onChange={(e) => set('zone', e.target.value as Zone)}>
              {ZONES.map((z) => <option key={z} value={z}>{t(ZONE_KEYS[z])}</option>)}
            </select>
          </label>
          <label className="field">
            <span className="field-label">{t('blEffect')}</span>
            <select value={value('effect')} disabled={fixed} onChange={(e) => set('effect', e.target.value as Effect)}>
              {EFFECTS.map((x) => <option key={x} value={x}>{t(EFFECT_KEYS[x])}</option>)}
            </select>
          </label>
          <label className="field">
            <span className="field-label">{t('validFrom')}</span>
            <input type="date" value={value('validFrom')} disabled={fixed} onChange={(e) => set('validFrom', e.target.value)} />
          </label>
          <label className="field">
            <span className="field-label">{t('validTo')}</span>
            <input type="date" value={value('validTo')} max={validUntil ?? undefined} disabled={fixed} onChange={(e) => set('validTo', e.target.value)} />
          </label>
        </div>
      </td>
      <td>
        <fieldset className="bulletin-kinds" disabled={fixed}>
          <legend className="sr-only">{t('blTaskKinds')}</legend>
          {TASK_KINDS.map((k) => (
            <label key={k} className="row">
              <input type="checkbox" checked={kinds.includes(k)}
                     onChange={(e) => set('taskKinds', TASK_KINDS.filter((x) => (x === k ? e.target.checked : kinds.includes(x))))} />
              {t(KIND_KEYS[k])}
            </label>
          ))}
        </fieldset>
      </td>
      <td className="bulletin-text">
        <div className="stack">
          {area('textEn', 'blPauText', 'en')}
          {area('textPa', 'blPauTextPa', 'pa')}
          {punjabiNote('textEn', 'textPa')}
        </div>
      </td>
      <td className="bulletin-text">
        <div className="stack">
          {area('noticeEn', 'blNotice', 'en', NOTICE_MAX)}
          {area('noticePa', 'blNoticePa', 'pa', NOTICE_MAX)}
          {punjabiNote('noticeEn', 'noticePa')}
          {!editable && item.effect === 'wait' && item.heldCount !== undefined && (
            <small className="muted">{item.heldCount === 1 ? t('blHeldByOne') : t('blHeldBy', { n: item.heldCount })}</small>
          )}
          {(editable ? !item.dropped : item.asTask) && (
            <label className="row">
              <input type="checkbox" checked={asTask} disabled={fixed} onChange={(e) => set('asTask', e.target.checked)} />
              {t('blAsTask')}
            </label>
          )}
          {asTask && !item.dropped && (
            <>
              {title('taskTitleEn', 'blTaskTitle', 'en')}
              {title('taskTitlePa', 'blTaskTitlePa', 'pa')}
              {stale('taskTitleEn', 'taskTitlePa') && <small className="notice" role="status">{t('blCheckPunjabi')}</small>}
              {!editable && item.taskDone !== undefined && (
                <small className="muted">
                  {t('blTaskCounts', { done: item.taskDone, skipped: item.taskSkipped ?? 0, open: item.taskOpen ?? 0 })}
                </small>
              )}
            </>
          )}
        </div>
      </td>
      {editable && (
        <td className="bulletin-actions">
          <div className="stack">
            {!item.dropped && (
              <form onSubmit={save.onSubmit}>
                <button className="btn" disabled={!dirty || busy || locked || noDates}>{t('save')}</button>
              </form>
            )}
            {isUnchecked(item) && (
              <form onSubmit={check.onSubmit}>
                <button className="btn ghost" disabled={dirty || busy || locked}>{t('blIHaveChecked')}</button>
              </form>
            )}
            <form onSubmit={toggle.onSubmit}>
              <button className="btn ghost" disabled={busy || locked}>{t(item.dropped ? 'blRestore' : 'blDrop')}</button>
            </form>
            {dirty && <small className="muted" role="status">{t('blUnsaved')}</small>}
            {noDates && <small className="field-error">{t('blDatesNeeded')}</small>}
            <ErrorBox error={save.error ?? toggle.error ?? check.error} />
            {Object.values(save.fields).map((m) => <small key={m} className="field-error">{m}</small>)}
          </div>
        </td>
      )}
    </tr>
  );
}
