'use client';

import Link from 'next/link';
import { useState } from 'react';
import { formBody } from '@/common/api/client';
import { ChoiceSelect, useChoices } from '@/common/choices/choices';
import { ErrorBox, Field, Loading, useSubmit } from '@/common/components/ui';
import { useLoad } from '@/common/hooks/useLoad';
import { useI18n } from '@/common/i18n/i18n';
import { cropsPath } from '@/features/crop/api/cropApi';
import type { Crop } from '@/features/crop/model/types';
import { guidePath } from '@/features/knowledge/api/knowledgeApi';
import type { GuideStage } from '@/features/knowledge/model/types';
import { mePath, updateMe } from '../api/farmerApi';
import { initials } from '../model/initials';
import type { FarmerCrop, FarmerProfile } from '../model/types';
import { HelpTip } from '@/features/help/components/HelpTip';

export default function ProfilePage() {
  const { t, setLang } = useI18n();
  const { label } = useChoices();
  const me = useLoad<FarmerProfile>(mePath);
  const crops = useLoad<Crop[]>(cropsPath);
  const [saved, setSaved] = useState(false);
  const missing = me.error?.status === 404;
  const save = useSubmit((form) => updateMe(formBody(form)), (profile) => {
    if (profile.language === 'en' || profile.language === 'pa') setLang(profile.language);
    me.setData(profile);
    me.reload();
    setSaved(true);
  });

  if (!me.data && !me.error) return <Loading />;
  if (me.error && !missing) return <ErrorBox error={me.error} retry={me.reload} />;
  const p = me.data;

  return (
    <div className="stack-lg">
      <div className="profile-head">
        <span className="avatar avatar-lg" aria-hidden>{initials(p?.name)}</span>
        <div>
          <h1>{p?.name ?? t('profileTitle')}<HelpTip id="profile" /></h1>
          {p && <p className="muted">{[p.village, label('district', p.district)].filter(Boolean).join(', ')}</p>}
        </div>
      </div>
      {missing && <p className="notice">{t('noProfile')}</p>}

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
        <Field label={t('farmerName')} error={save.fields.name}>
          <input name="name" required maxLength={200} defaultValue={p?.name} autoComplete="name" />
        </Field>
        <Field label={`${t('phone')} · ${t('optional')}`} error={save.fields.phone}>
          <input name="phone" type="tel" maxLength={30} defaultValue={p?.phone ?? ''} autoComplete="tel" />
        </Field>
        <Field help="village" label={t('village')} error={save.fields.village}>
          <input name="village" maxLength={100} defaultValue={p?.village ?? ''} />
        </Field>
        <Field help="district" label={t('district')} error={save.fields.district}>
          <ChoiceSelect list="district" name="district" defaultValue={p?.district} empty="—" />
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
    </div>
  );
}

function CropLine({ crop, crops }: { crop: FarmerCrop; crops?: Crop[] }) {
  const { t, pick, date } = useI18n();
  const guide = useLoad<GuideStage[]>(guidePath(crop.cropCode));
  const c = crops?.find((x) => x.code === crop.cropCode);
  const stage = guide.data?.find((s) => s.code === crop.stageCode);
  return (
    <li>
      <Link className="list-item" href={`/crops/${crop.cycleId}`}>
        <strong>{c ? pick(c.nameEn, c.namePa) : crop.cropCode} · {crop.plotName}</strong>
        <span className="muted">
          {stage ? t('stageSince', { stage: pick(stage.nameEn, stage.namePa), date: date(crop.stageSince) }) : t('stageNotReported')}
        </span>
      </Link>
    </li>
  );
}

