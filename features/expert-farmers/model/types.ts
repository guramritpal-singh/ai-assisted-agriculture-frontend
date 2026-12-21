import type { VillageDetail } from '@/features/location/model/types';

export type FarmerCrop = {
  cycleId: string; plotId: string; plotName: string; cropCode: string; sowingDate: string;
  stageCode: string | null; stageStartedOn: string | null;
};

/** A farmer as an expert sees them (GET /api/expert/farmers). */
export type FarmerSummary = {
  id: number; username: string; name: string; fatherName: string | null; phone: string | null;
  village: VillageDetail | null; crops: FarmerCrop[];
};
