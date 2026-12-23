export type Feedback = { followed: boolean; helped: 'yes' | 'no' | 'unsure'; comment: string | null };

export type Advice = {
  id: string; text: string; sourceRef: string | null; productName: string | null; productDose: string | null;
  feedback: Feedback | null;
};

export type Observation = {
  id: string; cycleId: string; taskId: string | null; observedAt: string; daysAfterSowing: number | null;
  photoUrl: string | null; text: string | null; reviewStatus: 'none' | 'waiting' | 'reviewed';
  label: string | null; expertComment: string | null; advice: Advice[];
  answeredBy: string | null; answeredAt: string | null;
};

/** The answer the AI prepared for a query, and the trail of how it got there. Its texts are English, for the expert. */
export type AiDraft = {
  status: 'queued' | 'running' | 'ready' | 'failed' | 'needs_info';
  /** The stage reached: intake, context, research, weather, critique, facts, safety or final. */
  stage: string | null;
  confirmedLabel: string | null; comment: string | null; advice: string | null;
  productId: number | null; sourceRef: string | null;
  /** 0-10, from the fact check. */
  score: number | null;
  /** Why a person should look closely. */
  heldReason: string | null;
  /** Why it failed, or what is missing from the farmer. */
  error: string | null;
  sources: { kind: 'booklet' | 'web' | 'weather' | 'records' | 'catalogue'; title: string; url: string | null; page: string | null }[];
  steps: { stage: string; status: 'done' | 'failed' | 'skipped'; summary: string | null; detail: string | null; finishedAt: string }[];
  updatedAt: string;
};

export type ReviewItem = {
  diagnosisId: string; cropCode: string; plotName: string; district: string | null; taskTitle: string | null;
  observation: Observation;
  /** Absent from a server without the AI expert. */
  aiDraft?: AiDraft | null;
};

export type Harvest = {
  harvestDate: string; yieldQtlAcre: number | null; problems: string[]; inputCost: number | null;
  salePrice: number | null; notes: string | null;
};
