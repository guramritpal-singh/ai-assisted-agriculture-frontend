import type { VillageDetail } from '@/features/location/model/types';

/** A crop the farmer is growing, with its names, and the stage they last reported it at. */
export type FarmerCrop = {
  cycleId: string; plotId: string; plotName: string; cropCode: string; cropNameEn: string; cropNamePa: string | null; sowingDate: string;
  stageCode: string | null; stageSince: string | null;
};

export type FarmerProfile = {
  id: string; name: string; fatherName: string | null; phone: string | null; village: VillageDetail | null; district?: string | null;
  language: 'pa' | 'hi' | 'en'; crops: FarmerCrop[];
};
