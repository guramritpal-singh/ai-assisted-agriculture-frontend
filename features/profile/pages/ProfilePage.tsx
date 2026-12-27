'use client';

import Link from 'next/link';
import { useState } from 'react';
import { formBody } from '@/common/api/client';
import { useChoices } from '@/common/choices/choices';
import { ErrorBox, Field, Loading, useSubmit } from '@/common/components/ui';
import { useLoad } from '@/common/hooks/useLoad';
import { useAccount } from '@/features/account/components/AccountProvider';
import { MyAccount } from '@/features/account/components/MyAccount';
import { useI18n } from '@/common/i18n/i18n';
import { cropsPath, cyclePath } from '@/features/crop/api/cropApi';
import { withSeason } from '@/features/crop/model/growingSeason';
import type { Calendar, Crop } from '@/features/crop/model/types';
import { mePath, updateMe, languageSync } from '../api/farmerApi';
import { initials } from '../model/initials';
import type { FarmerCrop, FarmerProfile } from '../model/types';
import { tehsilName, villageName } from '@/features/location/model/format';
import { HelpTip } from '@/features/help/components/HelpTip';

export default function ProfilePage() {
  const { t, setLang, lang } = useI18n();
  const { label } = useChoices();
  const farmer = useAccount().account?.role === 'farmer';
  const me = useLoad<FarmerProfile>(mePath);
  const crops = useLoad<Crop[]>(cropsPath);
  const [saved, setSaved] = useState(false);
  const missing = me.error?.status === 404;
  const save = useSubmit((form) => updateMe(formBody(form)), (profile) => {
    // The language just saved with the profile is newer than a switch still waiting.
    languageSync.forget();
    if (profile.language === 'en' || profile.language === 'pa') setLang(profile.language);
    me.setData(profile);
    me.reload();
    setSaved(true);
  });

  if (!me.data && !me.error) return <Loading />;
  // Staff have no farmer profile, only the account below.
  if (me.error && !missing && farmer) return <ErrorBox error={me.error} retry={me.reload} />;
  const p = me.data;

  return (
    <div className="stack-lg">
      <div className="profile-head">
        <span className="avatar avatar-lg" aria-hidden>{initials(p?.name)}</span>
        <div>
          <h1>{p?.name ?? t('profileTitle')}<HelpTip id="profile" /></h1>
          {p?.village && <p className="muted">{[villageName(p.village, lang === 'pa'), label('district', p.village.district)].filter(Boolean).join(', ')}</p>}
        </div>
      </div>
      {missing && farmer && <p className="notice">{t('noProfile')}</p>}

      {p && (
        <section className="stack">
          <h2>{t('myCrops')}</h2>
          {p.crops.length === 0 && <p className="muted">{t('noCrops')}</p>}
          <ul className="list">
            {p.crops.map((c) => <CropLine key={c.cycleId} crop={c} crops={crops.data} />)}
          </ul>
        </section>
      )}

      {p && <form className="card stack" onSubmit={save.onSubmit} onChange={() => setSaved(false)} key={p.id}>
        <h2>{t('editProfile')}</h2>
        <dl className="stack">
          <div><dt className="muted">{t('farmerName')}</dt><dd><strong>{p.name}</strong></dd></div>
          <div><dt className="muted">{t('fatherName')}<HelpTip id="father-name" /></dt><dd><strong>{p.fatherName ?? '—'}</strong></dd></div>
          <div>
            <dt className="muted">{t('village')}<HelpTip id="village" /></dt>
            <dd><strong>{p.village ? villageName(p.village, lang === 'pa') : '—'}</strong>
              {p.village && <span className="muted"> · {t('tehsil')}: {tehsilName(p.village.tehsil, lang === 'pa')}
                {' · '}{t('district')}: {label('district', p.village.district)}
                {p.village.pinCode && <> · {t('pinCode')}: {p.village.pinCode}</>}</span>}</dd>
          </div>
        </dl>
        <p className="muted">{t('askAdminToChange')}</p>
        <Field label={`${t('phone')} · ${t('optional')}`} error={save.fields.phone}>
          <input name="phone" type="tel" maxLength={30} defaultValue={p?.phone ?? ''} autoComplete="tel" />
        </Field>
        <Field label={t('language')}>
          <select name="language" defaultValue={p?.language ?? 'pa'}>
            <option value="pa">ਪੰਜਾਬੀ</option>
            <option value="en">English</option>
          </select>
        </Field>
        <ErrorBox error={save.error} />
        {saved && <p className="ok" role="status">{t('saved')}</p>}
        <button className="btn" disabled={save.busy}>{save.busy ? t('saving') : t('save')}</button>
      </form>}

      <MyAccount />
    </div>
  );
}

function CropLine({ crop, crops }: { crop: FarmerCrop; crops?: Crop[] }) {
  const { t, pick, date } = useI18n();
  // The calendar tells a stage the farmer reported from one the days suggest; the profile alone does not.
  const calendar = useLoad<Calendar>(cyclePath(crop.cycleId));
  const c = crops?.find((x) => x.code === crop.cropCode);
  const reported = calendar.data?.reportedStage;
  const since = calendar.data?.reportedStageSince;
  const byDays = calendar.data?.currentStage;
  return (
    <li>
      <Link className="list-item" href={`/crops/${crop.cycleId}`}>
        <strong>{c ? withSeason(pick(c.nameEn, c.namePa), c, crop.growingSeason ? crop : calendar.data, pick) : crop.cropCode} · {crop.plotName}</strong>
        <span className="muted">
          {!calendar.data ? (calendar.error ? t('stageNotReported') : t('loading'))
            : reported && since ? t('stageSince', { stage: pick(reported.nameEn, reported.namePa), date: date(since) })
            : byDays ? t('stageByDays', { stage: pick(byDays.nameEn, byDays.namePa) }) : t('stageNotReported')}
        </span>
      </Link>
    </li>
  );
}

