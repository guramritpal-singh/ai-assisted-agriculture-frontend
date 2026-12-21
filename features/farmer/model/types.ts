/** A crop the farmer is growing, and the stage they last reported it at. */
export type FarmerCrop = {
  cycleId: string; plotId: string; plotName: string; cropCode: string; sowingDate: string;
  stageCode: string | null; stageSince: string | null;
};

export type FarmerProfile = {
  id: string; name: string; phone: string | null; village: string | null; district: string | null;
  language: 'pa' | 'hi' | 'en'; crops: FarmerCrop[];
};
