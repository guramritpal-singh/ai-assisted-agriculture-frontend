export type Feedback = { followed: boolean; helped: 'yes' | 'no' | 'unsure'; comment: string | null };

export type Advice = {
  id: string; text: string; sourceRef: string | null; productName: string | null; productDose: string | null;
  feedback: Feedback | null;
};

export type Observation = {
  id: string; cycleId: string; taskId: string | null; observedAt: string; daysAfterSowing: number | null;
  photoUrl: string | null; text: string | null; reviewStatus: 'none' | 'waiting' | 'reviewed';
  label: string | null; expertComment: string | null; advice: Advice[];
};

export type ReviewItem = {
  diagnosisId: string; cropCode: string; plotName: string; district: string | null; taskTitle: string | null;
  observation: Observation;
};

export type Harvest = {
  harvestDate: string; yieldQtlAcre: number | null; problems: string[]; inputCost: number | null;
  salePrice: number | null; notes: string | null;
};
