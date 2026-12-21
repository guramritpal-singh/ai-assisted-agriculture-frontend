'use client';

import { useCallback, useEffect, useState } from 'react';
import { api } from '@/common/api/client';
import { useI18n } from '@/common/i18n/i18n';

/** The dropdown lists the backend keeps (schema/choices.json). Records store an option's code, never its label. */
export type ChoiceList = 'district' | 'soil_type' | 'irrigation_source' | 'sowing_method' | 'previous_crop'
  | 'residue_handling' | 'product_category';

/** crops is empty when the option applies to every crop. */
export type Choice = { list: ChoiceList; code: string; labelEn: string; labelPa: string | null; crops: string[] };

// Loaded once per page load and shared by every dropdown; a failed load is tried again next time.
let loading: Promise<Choice[]> | null = null;
function loadChoices() {
  loading ??= api<Choice[]>('/choices').catch((e) => { loading = null; throw e; });
  return loading;
}

export function useChoices() {
  const { pick } = useI18n();
  const [all, setAll] = useState<Choice[]>();
  useEffect(() => {
    let live = true;
    loadChoices().then((c) => { if (live) setAll(c); }).catch(() => { /* the dropdowns stay empty; forms still work */ });
    return () => { live = false; };
  }, []);

  /** The options of a list, for a crop if given. A crop with no options of its own gets wheat's. */
  const options = useCallback((list: ChoiceList, cropCode?: string) => {
    const inList = (all ?? []).filter((c) => c.list === list);
    if (!cropCode) return inList;
    const forCrop = (crop: string) => inList.filter((c) => c.crops.length === 0 || c.crops.includes(crop));
    return inList.some((c) => c.crops.includes(cropCode)) ? forCrop(cropCode) : forCrop('wheat');
  }, [all]);

  /** An option's label in the current language; text that is not a code is shown as it is. */
  const label = useCallback((list: ChoiceList, code: string | null | undefined) => {
    if (!code) return '';
    const c = all?.find((x) => x.list === list && x.code === code);
    return c ? pick(c.labelEn, c.labelPa) : code;
  }, [all, pick]);

  return { options, label };
}

/** A select of one list's options, sending the chosen code. */
export function ChoiceSelect({ list, name, cropCode, defaultValue, empty = '' }: {
  list: ChoiceList; name: string; cropCode?: string; defaultValue?: string | null; empty?: string;
}) {
  const { options } = useChoices();
  const { pick } = useI18n();
  const shown = options(list, cropCode);
  return (
    // Remounted when the options arrive or the crop changes, so the default is picked from the right list.
    <select name={name} defaultValue={defaultValue ?? ''} key={`${cropCode ?? ''}-${shown.length}`}>
      <option value="">{empty}</option>
      {shown.map((c) => <option key={c.code} value={c.code}>{pick(c.labelEn, c.labelPa)}</option>)}
    </select>
  );
}
