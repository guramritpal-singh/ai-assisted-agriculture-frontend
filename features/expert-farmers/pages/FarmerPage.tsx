'use client';

import Link from 'next/link';
import { use } from 'react';
import { ErrorBox, Loading, StatusChip } from '@/common/components/ui';
import { useLoad } from '@/common/hooks/useLoad';
import { useI18n } from '@/common/i18n/i18n';
import { useAccount } from '@/features/account/components/AccountProvider';
import { HelpTip } from '@/features/help/components/HelpTip';
import { cyclePath } from '@/features/crop/api/cropApi';
import { TaskItem } from '@/features/crop/components/TaskItem';
import { SeasonRuler } from '@/features/crop/components/SeasonRuler';
import { termsFor } from '@/features/crop/model/cropTerms';
import type { Calendar, Task } from '@/features/crop/model/types';
import { farmerLine } from '@/features/location/model/format';
import { farmerPath } from '../api/farmersApi';
import { placeLine, useCropName, useStageName } from '../components/FarmerBits';
import type { FarmerCrop, FarmerSummary } from '../model/types';

export default function FarmerPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { t, lang } = useI18n();
  const { account } = useAccount();
  const farmer = useLoad<FarmerSummary>(account && account.role !== 'farmer' ? farmerPath(id) : null);
  const cropName = useCropName();
  if (account?.role === 'farmer') {
    return (
      <div className="stack">
        <p className="notice">{t('notForYou')}</p>
        <Link href="/" className="link">{t('goHome')}</Link>
      </div>
    );
  }
  if (farmer.error) return <ErrorBox error={farmer.error} retry={farmer.reload} />;
  if (!farmer.data) return <Loading />;
  const f = farmer.data;
  return (
    <div className="stack-lg">
      <div className="stack-sm">
        <Link href="/farmers" className="link">← {t('backToFarmers')}</Link>
        <h1>{farmerLine(f.name, f.fatherName, null, t('sonOf'))} <HelpTip id="expert-farmers" /></h1>
        <p className="muted">{[placeLine(f.village, lang === 'pa'), f.phone].filter(Boolean).join(' · ')}</p>
      </div>
      <h2>{t('activeCrops')}</h2>
      {f.crops.length === 0 ? <p className="muted">{t('farmerNoCrop')}</p> : f.crops.map((c) => (
        <CropStages key={c.cycleId} crop={c} name={cropName(c.cropCode)} />
      ))}
    </div>
  );
}

/** One crop's stages, with their tasks and dates, read-only. */
function CropStages({ crop, name }: { crop: FarmerCrop; name: string }) {
  const { t, date } = useI18n();
  const calendar = useLoad<Calendar>(cyclePath(crop.cycleId));
  const stageName = useStageName(crop.cropCode);
  const terms = termsFor(crop.cropCode);
  const c = calendar.data;
  const byStage = new Map<string, Task[]>();
  for (const task of c?.tasks ?? []) byStage.set(task.stage, [...(byStage.get(task.stage) ?? []), task]);
  return (
    <section className="card stack-lg">
      <div className="stack-sm">
        <div className="row between">
          <h3>{name} <small className="muted">· {crop.plotName}</small></h3>
          {c && <StatusChip status={c.status} />}
        </div>
        <p className="muted">
          {t(terms.startedOn, { date: date(crop.sowingDate) })}
          {c?.expectedHarvest && ` · ${t('harvestAround', { date: date(c.expectedHarvest) })}`}
        </p>
      </div>
      <ErrorBox error={calendar.error} retry={calendar.reload} />
      {!c ? (!calendar.error && <Loading />) : (
        <>
          <SeasonRuler cropCode={c.cropCode} das={c.daysAfterSowing} />
          {[...byStage.entries()].map(([stage, tasks]) => (
            <div key={stage}>
              <h4 className="eyebrow">{stage === c.currentStage?.code ? `● ${stageName(stage)}` : stageName(stage)}</h4>
              <ul className="tasks">
                {tasks.map((task) => <TaskItem key={task.id} task={task} cycleId={c.cycleId} onChange={calendar.setData} readOnly />)}
              </ul>
            </div>
          ))}
        </>
      )}
    </section>
  );
}
