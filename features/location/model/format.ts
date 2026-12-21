import type { VillageDetail } from './types';

/** "Name s/o Father, Village" — how a farmer is shown wherever farmers are listed. */
export function farmerLine(name: string, fatherName: string | null | undefined, village: string | null | undefined, sonOf: string) {
  const who = fatherName ? `${name} ${sonOf} ${fatherName}` : name;
  return village ? `${who}, ${village}` : who;
}

export function tehsilName(t: { name: string; namePa: string | null }, pa: boolean) {
  return pa && t.namePa ? t.namePa : t.name;
}

export function villageName(v: Pick<VillageDetail, 'name' | 'namePa'>, pa: boolean) {
  return pa && v.namePa ? v.namePa : v.name;
}
