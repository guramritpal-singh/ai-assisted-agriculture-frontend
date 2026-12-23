'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { ErrorBox, Loading } from '@/common/components/ui';
import { useLoad } from '@/common/hooks/useLoad';
import { useI18n } from '@/common/i18n/i18n';
import { useAccount } from '@/features/account/components/AccountProvider';
import { cropsPath } from '@/features/crop/api/cropApi';
import type { Crop } from '@/features/crop/model/types';
import { HelpTip } from '@/features/help/components/HelpTip';
import { advicePath } from '../api/adviceApi';
import { AdviceCard, STATE_KEYS } from '../components/AdviceCard';
import type { AdviceItem, AdviceList, AdviceState } from '../model/types';

const STATES = Object.keys(STATE_KEYS) as AdviceState[];
/** How often the list is loaded again while something is waiting to be checked. */
const REFRESH_MS = 20_000;

/** Experts and admins: every scored piece of advice, why it has its number, and hiding it from farmers. */
export default function AdvicePage() {
  const { t, pick } = useI18n();
  const { account } = useAccount();
  const staff = account !== null && account.role !== 'farmer';
  const advice = useLoad<AdviceList>(staff ? advicePath : null);
  const crops = useLoad<Crop[]>(staff ? cropsPath : null);
  const [state, setState] = useState<AdviceState>();
  const [crop, setCrop] = useState('');
  // The last list stays on screen, and keeps refreshing, when a refresh fails.
  const [list, setList] = useState<AdviceList>();
  useEffect(() => { if (advice.data) setList(advice.data); }, [advice.data]);

  const waiting = list?.waiting ?? 0;
  const { reload } = advice;
  useEffect(() => {
    if (waiting === 0) return;
    const timer = setInterval(reload, REFRESH_MS);
    return () => clearInterval(timer);
  }, [waiting, reload]);

  if (account?.role === 'farmer') {
    return (
      <div className="stack">
        <p className="notice">{t('notForYou')}</p>
        <Link href="/" className="link">{t('goHome')}</Link>
      </div>
    );
  }
  if (!account) return null;

  const cropName = (code: string | null) => {
    const c = crops.data?.find((x) => x.code === code);
    return c ? pick(c.nameEn, c.namePa) : code ?? '';
  };
  const all = list?.items ?? [];
  const codes = [...new Set(all.flatMap((i) => (i.cropCode ? [i.cropCode] : [])))];
  const ofCrop = crop ? all.filter((i) => i.cropCode === crop) : all;
  const shown = state ? ofCrop.filter((i) => i.state === state) : ofCrop;
  const replace = (next: AdviceItem) => list && advice.setData({
    ...list, items: list.items.map((i) => (i.kind === next.kind && i.subjectId === next.subjectId ? next : i)),
  });
  const pill = (value: AdviceState | undefined, label: string, count: number) => (
    <button key={value ?? 'all'} type="button" className={`pill${state === value ? ' on' : ''}`}
            aria-pressed={state === value} onClick={() => setState(value)}>{label} ({count})</button>
  );

  return (
    <div className="stack-lg">
      <h1>{t('navAdviceCheck')} <HelpTip id="expert-advice-check" /></h1>
      {list && (
        <p className="notice" role="status">
          {list.active ? `${t('adviceScoringOn', { n: list.minScore })} ${t('adviceWaiting', { n: list.waiting })}`
            : t('adviceScoringOff')}
        </p>
      )}
      <ErrorBox error={advice.error} retry={reload} />
      {!list ? (!advice.error && <Loading />) : all.length === 0 ? <p className="muted">{t('adviceNone')}</p> : (
        <section className="stack">
          <div className="row" role="group" aria-label={t('adviceFilterState')}>
            {pill(undefined, t('ruleAll'), ofCrop.length)}
            {STATES.map((s) => pill(s, t(STATE_KEYS[s]), ofCrop.filter((i) => i.state === s).length))}
          </div>
          <label className="row">
            <span className="field-label">{t('crop')}</span>
            <select className="advice-crop" value={crop} onChange={(e) => setCrop(e.target.value)}>
              <option value="">{t('allCrops')} ({all.length})</option>
              {codes.map((c) => <option key={c} value={c}>{cropName(c)} ({all.filter((i) => i.cropCode === c).length})</option>)}
            </select>
          </label>
          {shown.length === 0 && <p className="muted">{t('adviceNoMatch')}</p>}
          <ul className="advice-list">
            {shown.map((i) => (
              <AdviceCard key={`${i.kind}/${i.subjectId}`} item={i} cropName={cropName(i.cropCode)}
                          onChecked={reload} onChanged={replace} />
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
