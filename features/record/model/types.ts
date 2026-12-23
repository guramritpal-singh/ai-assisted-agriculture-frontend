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
  /** The AI Expert sent the answer, with no person reading it first. Absent from an older server. */
  answeredByAi?: boolean;
  /** What the AI Expert asked the farmer for, on a waiting question. */
  aiNote?: string | null;
};

/** How farmers' questions are answered, set by the expert team. */
export type AiSettings = {
  mode: 'in_person' | 'auto';
  /** In auto mode, an answer that recommends a product still waits for a person. */
  holdChemicals: boolean;
  updatedByName: string | null; updatedAt: string | null;
};

/** The answer the AI prepared for a query, and the trail of how it got there. Its texts are English, for the expert. */
export type AiDraft = {
  status: 'queued' | 'running' | 'ready' | 'failed' | 'needs_info';
  /** The stage reached: intake, context, research, weather, critique, facts, safety, final or send. */
  stage: string | null;
  confirmedLabel: string | null; comment: string | null; advice: string | null;
  productId: number | null; sourceRef: string | null;
  /** 0-10, from the fact check. */
  score: number | null;
  /** Why a person should look closely. */
  heldReason: string | null;
  /** The AI Expert sent this draft to the farmer itself. */
  autoSent?: boolean;
  /** Why it did not. */
  notSentReason?: string | null;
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
  /** A question back in the queue because the farmer said the AI Expert's answer did not help. */
  returned?: Returned | null;
};

export type Returned = {
  reason: 'did_not_help'; comment: string | null; at: string;
  previousAnswer: { confirmedLabel: string; comment: string | null; advice: string | null };
};

export type Harvest = {
  harvestDate: string; yieldQtlAcre: number | null; problems: string[]; inputCost: number | null;
  salePrice: number | null; notes: string | null;
};
