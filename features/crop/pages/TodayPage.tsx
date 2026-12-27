'use client';

import Link from 'next/link';
import { useState } from 'react';
import { ErrorBox, Loading, StatusChip } from '@/common/components/ui';
import { useLoad } from '@/common/hooks/useLoad';
import { useI18n } from '@/common/i18n/i18n';
import { addDays, todayInPunjab } from '@/common/lib/dates';
import { textIn } from '@/common/lib/translation';
import { bulletinAdvicePath } from '@/features/bulletin/api/bulletinApi';
import { CropBulletinTile } from '@/features/bulletin/components/CropBulletinTile';
import type { BulletinAdvice } from '@/features/bulletin/model/types';
import { plotsPath } from '@/features/field/api/fieldApi';
import type { Plot } from '@/features/field/model/types';
import { waterKey } from '@/features/irrigation-rule/components/changedKey';
import { TodayRain } from '@/features/irrigation-rule/components/TodayRain';
import { alertsPath } from '@/features/crop-guide/api/cropGuideApi';
import type { Alert } from '@/features/crop-guide/model/types';
import { activeCyclesPath, cropsPath } from '../api/cropApi';
import { SeasonRuler } from '../components/SeasonRuler';
import { TaskItem } from '../components/TaskItem';
import { isDueNow, isHeld } from '../model/due';
import { withSeason } from '../model/growingSeason';
import type { Calendar, Crop } from '../model/types';
import { HelpTip } from '@/features/help/components/HelpTip';
import { TodayWeatherLine } from '@/features/weather-forecast/components/TodayWeatherLine';

export default function TodayPage() {
  const { t, pick, lang } = useI18n();
  const cycles = useLoad<Calendar[]>(activeCyclesPath);
  const plots = useLoad<Plot[]>(plotsPath);
  const crops = useLoad<Crop[]>(cropsPath);
  const alerts = useLoad<Alert[]>(alertsPath);
  const advice = useLoad<BulletinAdvice[]>(bulletinAdvicePath);
  // Irrigations answered "no" on this visit stay listed, so the reason and the advice can be read.
  const [notIrrigated, setNotIrrigated] = useState<string[]>([]);

  if (cycles.error || plots.error) return <ErrorBox error={cycles.error ?? plots.error} retry={() => { cycles.reload(); plots.reload(); }} />;
  if (!cycles.data || !plots.data) return <Loading />;

  const today = todayInPunjab();
  const plotOf = (id: string) => plots.data!.find((p) => p.id === id);
  const cropName = (cycle: Calendar) => {
    const c = crops.data?.find((x) => x.code === cycle.cropCode);
    return c ? withSeason(pick(c.nameEn, c.namePa), c, cycle, pick) : cycle.cropCode;
  };
  // An alert matters here if it is for one of the farmer's districts (or all) and one of the crops growing (or all).
  const districts = new Set(plots.data.map((p) => p.district?.trim().toLowerCase()).filter(Boolean));
  const growing = new Set(cycles.data.map((c) => c.cropCode));
  const relevant = (alerts.data ?? []).filter((a) => a.validFrom <= today
    && (!a.district || districts.has(a.district.trim().toLowerCase()))
    && (!a.cropCode || growing.has(a.cropCode)));

  // Patches the latest list: another crop's answer may have arrived since the button was tapped.
  const replace = (next: Calendar) =>
    cycles.updateData((list) => list.map((c) => (c.cycleId === next.cycleId ? next : c)));

  return (
    <div className="stack-lg">
      <div className="row between">
        <h1>{t('todayTitle')}<HelpTip id="today" /></h1>
        <TodayWeatherLine />
      </div>
      {relevant.map((a) => {
        const { title, body } = textIn(a, lang);
        return (
          <aside key={a.id} className={`alert alert-${a.severity}`}>
            <div className="row between"><strong>{title}</strong><StatusChip status={a.severity} /></div>
            {body && <p>{body}</p>}
          </aside>
        );
      })}
      {cycles.data.length === 0 && (
        <div className="card empty">
          <p>{t('noCrops')}</p>
          <Link className="btn" href="/crops/new">{t('startCrop')}</Link>
        </div>
      )}
      {cycles.data.map((c) => {
        const open = c.tasks.filter((x) => x.status === 'pending' || x.status === 'overdue');
        const overdue = c.tasks.filter((x) => x.status === 'overdue'
          || (x.status === 'skipped' && notIrrigated.includes(x.id)));
        const now = open.filter((x) => x.status === 'pending' && isDueNow(x, today));
        const later = open.filter((x) => !isDueNow(x, today) && x.windowStart <= addDays(today, 14));
        // Every held task stays listed, so it can be undone; then the next two.
        const soon = [...later.filter((x) => isHeld(x, today)), ...later.filter((x) => !isHeld(x, today)).slice(0, 2)];
        const plot = plotOf(c.plotId);
        return (
          <section key={c.cycleId} className="card stack">
            <div className="row between">
              <h2>{plot?.name ?? '—'} · {cropName(c)}</h2>
              <Link href={`/crops/${c.cycleId}`} className="link">{t('openCrop')} →</Link>
            </div>
            <SeasonRuler cropCode={c.cropCode} growingSeason={c.growingSeason} das={c.daysAfterSowing} stages={c.stages} />
            {c.cropCode === 'wheat' && <TodayRain cycleId={c.cycleId} changed={waterKey(c)} />}
            {overdue.length + now.length === 0 && <p className="muted">{t('nothingDue')}</p>}
            <CropBulletinTile advice={advice.data} cropCode={c.cropCode} collapsible ask={{ cycleId: c.cycleId, tasks: c.tasks }} />
            {[[t('overdue'), overdue], [t('dueNow'), now], [t('comingUp'), soon]].map(([label, list]) =>
              (list as typeof open).length > 0 && (
                <div key={label as string}>
                  <h3 className="eyebrow">{label as string}</h3>
                  <ul className="tasks">
                    {(list as typeof open).map((task) => (
                      <TaskItem key={task.id} task={task} cycleId={c.cycleId} dayZero={c.dayZero} sowingDate={c.sowingDate} onChange={replace}
                                tasks={c.tasks} heavyRain={c.heavyRain} onNotIrrigated={(id) => setNotIrrigated((ids) => [...ids, id])} />
                    ))}
                  </ul>
                </div>
              ))}
          </section>
        );
      })}
    </div>
  );
}
