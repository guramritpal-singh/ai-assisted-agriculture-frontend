// Types and calls for the Spring Boot API. Every call goes to /api on this app, which passes it on (next.config.mjs).

export type Stage = { code: string; nameEn: string; namePa: string | null; startDay: number; endDay: number };

export type TaskStatus = 'pending' | 'done' | 'skipped' | 'overdue';

export type Task = {
  id: string; code: string; stage: string; kind: string; titleEn: string; titlePa: string | null;
  windowStart: string; dueDate: string; windowEnd: string; status: TaskStatus; completedAt: string | null;
  notes: string | null; instructionsMd: string | null; sourceRef: string | null; requiresPhoto: boolean;
  photoGuide: string | null;
};

export type Calendar = {
  cycleId: string; plotId: string; cropCode: string; sowingDate: string; expectedHarvest: string | null;
  status: string; daysAfterSowing: number; currentStage: Stage | null; tasks: Task[];
};

export type Plot = {
  id: string; name: string; district: string | null; village: string | null; areaAcres: number | null;
  soilType: string | null; irrigationSource: string | null;
};

export type CropCycle = {
  id: string; plotId: string; cropId: number; varietyId: number | null; sowingDate: string; status: string;
  expectedHarvest: string | null; sowingMethod: string | null;
};

export type Crop = { id: number; code: string; nameEn: string; namePa: string | null };

export type Variety = {
  id: number; cropId: number; name: string; durationDays: number | null;
  sowingWindowStart: string | null; sowingWindowEnd: string | null;
};

export type Product = {
  id: number; name: string; activeIngredient: string | null; category: string | null; labelDose: string | null;
  pauApproved: boolean; restrictions: string | null;
};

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

export type GuideTask = {
  code: string; kind: string; titleEn: string; titlePa: string | null; offsetDay: number; windowDays: number;
  instructionsMd: string | null; sourceRef: string | null;
};

export type GuideStage = Stage & { tasks: GuideTask[] };

export type Rule = {
  id: number; cropCode: string | null; stageCode: string | null; condition: Record<string, unknown>;
  action: Record<string, unknown>; origin: string; status: 'draft' | 'review' | 'live' | 'retired';
};

export type Alert = {
  id: string; district: string | null; cropCode: string | null; title: string; body: string | null;
  severity: 'info' | 'warning' | 'urgent'; validFrom: string; validTo: string | null;
};

/** The server's RFC 7807 answer: a message, and for validation errors one message per field. */
export class ApiError extends Error {
  constructor(message: string, readonly status: number, readonly fields: Record<string, string> = {}) {
    super(message);
  }
}

export async function api<T>(path: string, init?: RequestInit): Promise<T> {
  let response: Response;
  try {
    response = await fetch('/api' + path, { cache: 'no-store', ...init });
  } catch {
    throw new ApiError('offline', 0);
  }
  if (!response.ok) {
    const problem = await response.json().catch(() => ({}));
    throw new ApiError(problem.detail ?? response.statusText, response.status, problem.errors ?? {});
  }
  return response.status === 204 ? (undefined as T) : response.json();
}

export function send<T>(method: 'POST' | 'PUT' | 'PATCH', path: string, body: unknown): Promise<T> {
  return api<T>(path, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
}

/** A form's filled-in fields: empty ones are left out, number inputs become numbers. */
export function formBody(form: HTMLFormElement): Record<string, unknown> {
  const body: Record<string, unknown> = {};
  for (const el of Array.from(form.elements) as HTMLInputElement[]) {
    if (!el.name || el.disabled) continue;
    if (el.type === 'checkbox') body[el.name] = el.checked;
    else if (el.value.trim() !== '') body[el.name] = el.type === 'number' ? Number(el.value) : el.value.trim();
  }
  return body;
}

/** Today's date in Punjab, whatever the phone's own time zone. */
export function todayInPunjab(): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(new Date());
}

export function addDays(iso: string, days: number): string {
  const d = new Date(iso + 'T00:00:00Z');
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}
