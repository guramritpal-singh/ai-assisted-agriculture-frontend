import type { Effect } from '@/features/bulletin/model/types';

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

/** How farmers' questions are answered, set by an admin. */
export type AiSettings = {
  mode: 'in_person' | 'auto';
  /** In auto mode, an answer that recommends a product still waits for a person. */
  holdChemicals: boolean;
  updatedByName: string | null; updatedAt: string | null;
};

/** A task an expert adds to the farmer's crop with an answer, due this many days after it is sent. */
export type FollowUp = { title: string; days: number; note: string | null };

/** What sending an answer posts: the form's filled boxes, and any follow-up tasks. */
export type ReviewRequest = Record<string, unknown> & { followUps?: FollowUp[] };

/** A follow-up task an answer made, as the expert wrote it, and how the farmer marked it. */
export type AnswerFollowUp = {
  id: string; title: string; note: string | null; dueDate: string; windowEnd: string;
  status: 'pending' | 'done' | 'skipped' | 'overdue'; completedAt: string | null; farmerNotes: string | null;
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
  sources: {
    kind: 'booklet' | 'web' | 'weather' | 'records' | 'catalogue' | 'bulletin';
    title: string; url: string | null; page: string | null;
  }[];
  steps: { stage: string; status: 'done' | 'failed' | 'skipped'; summary: string | null; detail: string | null; finishedAt: string }[];
  updatedAt: string;
  /** Follow-up tasks the AI proposes; absent from an older server. */
  followUps?: FollowUp[];
};

export type ReviewItem = {
  diagnosisId: string; cropCode: string; plotName: string; district: string | null; taskTitle: string | null;
  observation: Observation;
  /** Absent from a server without the AI expert. */
  aiDraft?: AiDraft | null;
  /** A question back in the queue because the farmer said the AI Expert's answer did not help. */
  returned?: Returned | null;
  /** This week's points of PAU's bulletin for the crop; absent from an older server. */
  bulletin?: BulletinPoint[];
};

export type BulletinPoint = {
  id: string; cropLabel: string; issued: string; validTo: string; effect: Effect; textEn: string; textPa: string | null;
};

export type Returned = {
  reason: 'did_not_help'; comment: string | null; at: string;
  previousAnswer: { confirmedLabel: string; comment: string | null; advice: string | null };
};

export type Harvest = {
  harvestDate: string; yieldQtlAcre: number | null; problems: string[];
  notes: string | null;
};

/** One judgement of the AI weather check: a task in a district, for the experts to review. */
export type AiWeatherDecision = {
  id: number; taskCode: string; taskTitleEn: string; taskTitlePa: string | null; cropCode: string; district: string;
  decidedOn: string; effect: 'do_now' | 'wait' | 'none'; messageEn: string | null; messagePa: string | null;
  days: string[]; basis: string | null; score: number | null;
  status: 'sent' | 'waiting' | 'approved' | 'rejected' | 'held' | 'none' | 'failed';
  reason: string | null; crops: number; createdAt: string; decidedByName: string | null; decidedAt: string | null;
  /** Farmers are shown it now. */
  live: boolean;
};

export type AiWeather = {
  enabled: boolean; mode: 'in_person' | 'auto'; lastRunAt: string | null; decisions: AiWeatherDecision[];
};

export type AiWeatherRun = { judged: number; notices: number; skipped: number };
