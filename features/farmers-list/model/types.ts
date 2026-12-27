import type { StartedSeason } from '@/features/crop/model/types';
import type { VillageDetail } from '@/features/location/model/types';

export type FarmerCrop = {
  cycleId: string; plotId: string; plotName: string; cropCode: string; sowingDate: string;
  stageCode: string | null; stageStartedOn: string | null;
  /** The stage's names in the crop record's own timeline; absent from an older server. */
  stageNameEn?: string | null; stageNamePa?: string | null;
} & StartedSeason;

/** A farmer as an expert sees them (GET /api/expert/farmers). */
export type FarmerSummary = {
  id: number; username: string; name: string; fatherName: string | null; phone: string | null;
  village: VillageDetail | null; crops: FarmerCrop[];
};
