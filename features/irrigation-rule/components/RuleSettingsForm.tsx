'use client';

import { useState, type ReactNode } from 'react';
import { useChoices } from '@/common/choices/choices';
import { ErrorBox, useSubmit } from '@/common/components/ui';
import { useI18n, type Key } from '@/common/i18n/i18n';
import { timeInPunjab } from '@/common/lib/dates';
import { saveRule } from '../api/irrigationApi';
import type { Rule, RuleSettings } from '../model/types';

type NumberName = 'forecastRainMm' | 'forecastRainChance' | 'forecastRainDays' | 'lightRainMm' | 'maxRainMm' | 'windyKmh';

const NUMBERS: { name: NumberName; label: Key; help: Key; min: number; max: number; whole?: boolean; undecided?: Key }[] = [
  { name: 'forecastRainMm', label: 'ruleForecastRainMm', help: 'ruleForecastRainMmHelp', min: 1, max: 200 },
  { name: 'forecastRainChance', label: 'ruleForecastRainChance', help: 'ruleForecastRainChanceHelp', min: 0, max: 100, whole: true },
  { name: 'forecastRainDays', label: 'ruleForecastRainDays', help: 'ruleForecastRainDaysHelp', min: 0, max: 6, whole: true },
  { name: 'lightRainMm', label: 'ruleLightRainMm', help: 'ruleLightRainMmHelp', min: 0, max: 20 },
  { name: 'maxRainMm', label: 'ruleMaxRainMm', help: 'ruleMaxRainMmHelp', min: 10, max: 500, undecided: 'ruleMaxRainMmMeanwhile' },
  { name: 'windyKmh', label: 'ruleWindyKmh', help: 'ruleWindyKmhHelp', min: 5, max: 100, undecided: 'ruleWindyKmhMeanwhile' },
];

/** One setting: its name, what it does, and, while the experts have not decided it, what happens meanwhile. */
function Setting({ label, help, meanwhile, error, children }: {
  label: string; help: string; meanwhile?: string; error?: string; children: ReactNode;
}) {
  const { t } = useI18n();
  return (
    <div className={meanwhile ? 'setting setting-undecided' : 'setting'}>
      <label className="field">
        <span className="field-label">{label}</span>
        <span className="muted setting-help">{help}</span>
        {children}
      </label>
      {meanwhile && <p><span className="chip chip-warning">{t('ruleNotDecided')}</span> {meanwhile}</p>}
      {error && <span className="field-error">{error}</span>}
    </div>
  );
}

/** The rule's numbers, which experts change. An optional one left empty is "not decided". */
export function RuleSettingsForm({ rule, onSaved }: { rule: Rule; onSaved: (rule: Rule) => void }) {
  const { t, pick, date } = useI18n();
  const { options } = useChoices();
  const s = rule.settings;
  const [saved, setSaved] = useState(false);
  const [soils, setSoils] = useState(s.heavySoils ?? []);
  const form = useSubmit((el) => {
    setSaved(false);
    const input = (name: string) => el.elements.namedItem(name) as HTMLInputElement;
    const number = (name: NumberName) => (input(name).value === '' ? null : Number(input(name).value));
    const first = input('rainBeforeFirst').value;
    // Every setting is sent, with null for one left not decided.
    const body: RuleSettings = {
      forecastRainMm: number('forecastRainMm'), forecastRainChance: number('forecastRainChance'),
      forecastRainDays: number('forecastRainDays'), lightRainMm: number('lightRainMm'),
      maxRainMm: number('maxRainMm'), windyKmh: number('windyKmh'),
      rainBeforeFirst: first === '' ? null : first === 'yes',
      heavySoils: soils,
    };
    return saveRule(body);
  }, (next) => { setSaved(true); onSaved(next); });
  const when = rule.changedAt ? timeInPunjab(rule.changedAt) : null;
  const undecided = (name: string, meanwhile?: Key) =>
    meanwhile && rule.undecided.includes(name) ? t(meanwhile) : undefined;

  return (
    <form className="card stack" onSubmit={form.onSubmit} onChange={() => setSaved(false)}>
      <h2>{t('ruleSettingsTitle')}</h2>
      <p>{t('ruleSettingsIntro')}</p>
      <div className="settings">
        {NUMBERS.map((n) => (
          <Setting key={n.name} label={t(n.label)} help={t(n.help)} meanwhile={undecided(n.name, n.undecided)}
                   error={form.fields[n.name]}>
            <input name={n.name} type="number" min={n.min} max={n.max} step={n.whole ? 1 : 'any'}
                   inputMode={n.whole ? 'numeric' : 'decimal'} required={!n.undecided} defaultValue={s[n.name] ?? ''}
                   placeholder={n.undecided ? t('ruleNotDecided') : undefined} />
          </Setting>
        ))}
        <Setting label={t('ruleRainBeforeFirst')} help={t('ruleRainBeforeFirstHelp')} error={form.fields.rainBeforeFirst}
                 meanwhile={undecided('rainBeforeFirst', 'ruleRainBeforeFirstMeanwhile')}>
          <select name="rainBeforeFirst" defaultValue={s.rainBeforeFirst === null ? '' : s.rainBeforeFirst ? 'yes' : 'no'}>
            <option value="">{t('ruleNotDecided')}</option>
            <option value="yes">{t('yes')}</option>
            <option value="no">{t('no')}</option>
          </select>
        </Setting>
        <fieldset className="setting">
          <legend className="field-label">{t('ruleHeavySoils')}</legend>
          <span className="muted setting-help">{t('ruleHeavySoilsHelp')}</span>
          <div className="row">
            {options('soil_type').map((o) => (
              <label key={o.code} className="check">
                <input type="checkbox" checked={soils.includes(o.code)}
                       onChange={(e) => setSoils(e.target.checked ? [...soils, o.code] : soils.filter((x) => x !== o.code))} />
                {pick(o.labelEn, o.labelPa)}
              </label>
            ))}
          </div>
          {form.fields.heavySoils && <span className="field-error">{form.fields.heavySoils}</span>}
        </fieldset>
      </div>
      <ErrorBox error={form.error} />
      <div className="row">
        <button className="btn" disabled={form.busy}>{form.busy ? t('saving') : t('save')}</button>
        {saved && <span className="ok" role="status">{t('saved')}</span>}
      </div>
      <p className="muted">
        {when && rule.changedBy ? t('ruleChangedBy', { name: rule.changedBy, date: date(when.date), time: when.time })
          : t('ruleNeverChanged')}
      </p>
    </form>
  );
}
