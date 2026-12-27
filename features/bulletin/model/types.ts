/** 'extracting' while the server reads the PDF, then 'draft', or 'failed' with the reason in `error`. */
export type BulletinStatus = 'extracting' | 'draft' | 'failed' | 'published' | 'withdrawn';
export type Zone = 'all' | 'submontane' | 'central' | 'southwest';
export type Effect = 'wait' | 'do_now' | 'info';
export const ZONES: Zone[] = ['all', 'submontane', 'central', 'southwest'];
export const EFFECTS: Effect[] = ['wait', 'do_now', 'info'];
export const TASK_KINDS = ['irrigation', 'fertilizer', 'spray', 'scout', 'photo', 'weed', 'harvest', 'other'] as const;
export type TaskKind = (typeof TASK_KINDS)[number];

/** A UUID. */
export type Id = string;

export type BulletinSummary = {
  id: Id;
  /** Null while the PDF is being read, and when reading it failed. */
  issueDate: string | null; status: BulletinStatus; fileName: string; uploadedAt: string; publishedAt: string | null;
  kept: number; dropped: number; unverified: number;
  /** The last day the bulletin holds; null until it has been read. */
  validUntil: string | null;
  /** Withdrawn, or published and either replaced by a newer bulletin or expired. */
  archived: boolean;
};

/** One piece of advice read out of the bulletin. */
export type BulletinItem = {
  id: Id; position: number;
  /** 'all', 'other' (a crop the app has no farmers for), or a catalogue crop's code. */
  cropCode: string;
  /** The crop as the bulletin prints it. */
  cropLabel: string;
  zone: Zone; taskKinds: TaskKind[]; effect: Effect; validFrom: string; validTo: string;
  textEn: string; textPa: string | null; noticeEn: string | null; noticePa: string | null;
  /** False when the text was not found word for word in the PDF. */
  verbatim: boolean;
  /** Changed, or confirmed as checked, by an expert. */
  edited: boolean; dropped: boolean;
  /** Farmers get this point as a task of this week, under the short title. */
  asTask: boolean; taskTitleEn: string | null; taskTitlePa: string | null;
  /** How farmers answered that task, on a published or archived bulletin. */
  taskDone?: number; taskSkipped?: number; taskOpen?: number;
  /** How many farmers are holding a task for this "wait" point; may be absent. */
  heldCount?: number;
};

export type Bulletin = BulletinSummary & {
  source: string; error: string | null; items: BulletinItem[];
  /** While the server writes the missing Punjabi. */
  translating: boolean;
};

/** The most days after its issue date a bulletin may hold. */
export const VALID_DAYS_MAX = 31;
/** Why an archived bulletin is there, given today's date in Punjab. */
export const archiveReason = (b: BulletinSummary, today: string): 'withdrawn' | 'expired' | 'replaced' =>
  b.status === 'withdrawn' ? 'withdrawn' : b.validUntil && today > b.validUntil ? 'expired' : 'replaced';

/** The longest task notice the server publishes. */
export const NOTICE_MAX = 300;
/** Kept text the AI may have changed, which nobody has checked: the server will not publish it. */
export const isUnchecked = (i: BulletinItem) => !i.dropped && !i.verbatim && !i.edited;
/** A kept notice over the limit, as a machine-made Punjabi one can be: the server will not publish it either. */
export const isTooLong = (i: BulletinItem) =>
  !i.dropped && Math.max(i.noticeEn?.length ?? 0, i.noticePa?.length ?? 0) > NOTICE_MAX;

/** A point going to farmers without all its Punjabi: the server will not publish it. */
export const isPunjabiMissing = (i: BulletinItem) =>
  !i.dropped && i.cropCode !== 'other' && (!i.textPa?.trim() || (!!i.noticeEn?.trim() && !i.noticePa?.trim()));

/** The longest task title the server takes. */
export const TASK_TITLE_MAX = 120;
/** A kept point that is to be a task, without its title in both languages: the server will not publish it. */
export const isTaskTitleMissing = (i: BulletinItem) =>
  !i.dropped && i.asTask && (!i.taskTitleEn?.trim() || !i.taskTitlePa?.trim());

/** What the expert may change on an item of a draft. */
export type ItemChange = Partial<Pick<BulletinItem, 'cropCode' | 'zone' | 'taskKinds' | 'effect' | 'validFrom' | 'validTo'
  | 'textEn' | 'textPa' | 'noticeEn' | 'noticePa' | 'asTask' | 'taskTitleEn' | 'taskTitlePa' | 'dropped'>> & { checked?: true };

/** A published item as a farmer it applies to gets it. */
export type BulletinAdvice = {
  id: Id; bulletinId: Id; issued: string; source: string; cropCode: string; cropLabel: string; zone: Zone;
  effect: Effect; taskKinds: TaskKind[]; validFrom: string; validTo: string;
  textEn: string; textPa: string | null; noticeEn: string | null; noticePa: string | null;
};
