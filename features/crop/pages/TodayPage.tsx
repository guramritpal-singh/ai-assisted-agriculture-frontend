'use client';

import Link from 'next/link';
import { ErrorBox, Loading, StatusChip } from '@/common/components/ui';
import { useLoad } from '@/common/hooks/useLoad';
import { useI18n } from '@/common/i18n/i18n';
import { addDays, todayInPunjab } from '@/common/lib/dates';
import { plotsPath } from '@/features/field/api/fieldApi';
import type { Plot } from '@/features/field/model/types';
import { waterKey } from '@/features/irrigation-rule/components/changedKey';
import { TodayRain } from '@/features/irrigation-rule/components/TodayRain';
import { alertsPath } from '@/features/expert-desk/api/knowledgeApi';
import type { Alert } from '@/features/expert-desk/model/types';
import { activeCyclesPath, cropsPath } from '../api/cropApi';
import { SeasonRuler } from '../components/SeasonRuler';
import { TaskItem } from '../components/TaskItem';
import type { Calendar, Crop } from '../model/types';
import { HelpTip } from '@/features/help/components/HelpTip';

export default function TodayPage() {
  const { t, pick } = useI18n();
  const cycles = useLoad<Calendar[]>(activeCyclesPath);
  const plots = useLoad<Plot[]>(plotsPath);
  const crops = useLoad<Crop[]>(cropsPath);
  const alerts = useLoad<Alert[]>(alertsPath);

  if (cycles.error || plots.error) return <ErrorBox error={cycles.error ?? plots.error} retry={() => { cycles.reload(); plots.reload(); }} />;
  if (!cycles.data || !plots.data) return <Loading />;

  const today = todayInPunjab();
  const plotOf = (id: string) => plots.data!.find((p) => p.id === id);
  const cropName = (code: string) => {
    const c = crops.data?.find((x) => x.code === code);
    return c ? pick(c.nameEn, c.namePa) : code;
  };
  // An alert matters here if it is for one of the farmer's districts (or all) and one of the crops growing (or all).
  const districts = new Set(plots.data.map((p) => p.district?.trim().toLowerCase()).filter(Boolean));
  const growing = new Set(cycles.data.map((c) => c.cropCode));
  const relevant = (alerts.data ?? []).filter((a) => a.validFrom <= today
    && (!a.district || districts.has(a.district.trim().toLowerCase()))
    && (!a.cropCode || growing.has(a.cropCode)));

  const replace = (next: Calendar) =>
    cycles.setData(cycles.data!.map((c) => (c.cycleId === next.cycleId ? next : c)));

  return (
    <div className="stack-lg">
      <div className="row between">
        <h1>{t('todayTitle')}<HelpTip id="today" /></h1>
        {cycles.data.length > 0 && <Link className="btn ghost" href="/crops/new">+ {t('startCrop')}</Link>}
      </div>
      {relevant.map((a) => (
        <aside key={a.id} className={`alert alert-${a.severity}`}>
          <div className="row between"><strong>{a.title}</strong><StatusChip status={a.severity} /></div>
          {a.body && <p>{a.body}</p>}
        </aside>
      ))}
      {cycles.data.length === 0 && (
        <div className="card empty">
          <p>{t('noCrops')}</p>
          <Link className="btn" href="/crops/new">{t('startCrop')}</Link>
        </div>
      )}
      {cycles.data.map((c) => {
        const open = c.tasks.filter((x) => x.status === 'pending' || x.status === 'overdue');
        const overdue = open.filter((x) => x.status === 'overdue');
        // A task the weather calls for is today's work, even before its window starts.
        const isNow = (x: (typeof open)[number]) => x.windowStart <= today || x.weather?.effect === 'do_now';
        const now = open.filter((x) => x.status === 'pending' && isNow(x));
        const soon = open.filter((x) => x.status === 'pending' && !isNow(x) && x.windowStart <= addDays(today, 14)).slice(0, 2);
        const plot = plotOf(c.plotId);
        return (
          <section key={c.cycleId} className="card stack">
            <div className="row between">
              <h2>{plot?.name ?? '—'} · {cropName(c.cropCode)}</h2>
              <Link href={`/crops/${c.cycleId}`} className="link">{t('openCrop')} →</Link>
            </div>
            <SeasonRuler cropCode={c.cropCode} das={c.daysAfterSowing} />
            {c.cropCode === 'wheat' && <TodayRain cycleId={c.cycleId} changed={waterKey(c)} />}
            {overdue.length + now.length === 0 && <p className="muted">{t('nothingDue')}</p>}
            {[[t('overdue'), overdue], [t('dueNow'), now], [t('comingUp'), soon]].map(([label, list]) =>
              (list as typeof open).length > 0 && (
                <div key={label as string}>
                  <h3 className="eyebrow">{label as string}</h3>
                  <ul className="tasks">
                    {(list as typeof open).map((task) => (
                      <TaskItem key={task.id} task={task} cycleId={c.cycleId} cropCode={c.cropCode} sowingDate={c.sowingDate} onChange={replace}
                                tasks={c.tasks} />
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
