import type { StartedSeason } from '@/features/crop/model/types';
import type { VillageDetail } from '@/features/location/model/types';

/** A crop the farmer is growing, with its names, and the stage they last reported it at. */
export type FarmerCrop = {
  cycleId: string; plotId: string; plotName: string; cropCode: string; cropNameEn: string; cropNamePa: string | null; sowingDate: string;
  stageCode: string | null; stageSince: string | null;
  /** The stage's names in the crop record's own timeline; absent from an older server. */
  stageNameEn?: string | null; stageNamePa?: string | null;
} & StartedSeason;

export type FarmerProfile = {
  id: string; name: string; fatherName: string | null; phone: string | null; village: VillageDetail | null; district?: string | null;
  language: 'pa' | 'hi' | 'en'; crops: FarmerCrop[];
};
