import type { DayZero } from '@/features/crop/model/growingSeason';
import type { SowingDay } from '@/features/crop-guide/model/types';
import type { VillageDetail } from '@/features/location/model/types';

/**
 * An uploaded PDF and the job reading it. The PDF is split into sectionCount sections, stored in order; pagesDone
 * pages are stored, and Resume carries on from pagesDone + 1.
 */
export type IngestJob = {
  id: string; title: string; filename: string; sizeBytes: number;
  pageCount: number; pagesDone: number; sectionCount: number; chunkCount: number;
  status: 'queued' | 'running' | 'paused' | 'failed' | 'done';
  error: string | null; createdAt: string; updatedAt: string; finishedAt: string | null;
  /** Only searchable uploads are searched; the others stay in the knowledge base. */
  searchable: boolean;
};

/** Someone who can sign in, as the admin's user list shows them. */
export type AdminUser = {
  id: number; username: string; name: string; fatherName: string | null; role: 'farmer' | 'expert' | 'admin';
  phone: string | null; village: VillageDetail | null; lastLoginAt: string | null; createdAt: string;
  /** Set when the person switched their account off, or asked for their data to be deleted on that day. */
  disabledAt: string | null; deleteAfter: string | null;
};
export type NewUser = {
  username: string; password: string; name: string; role: AdminUser['role'];
  fatherName?: string; villageId?: number; phone?: string;
};
export type UserChange = {
  name: string; fatherName?: string; villageId?: number; phone?: string; role: AdminUser['role'];
};

export type AdminStatus = { documentLibrary: boolean };

/** A section of an uploaded PDF without its text: its place under the headings and the pages it covers. */
export type SectionOutline = {
  id: string; jobId: string; seq: number; crop: string | null; path: string[];
  /** Pages of the uploaded PDF, and the page numbers printed on them (null when the page shows none). */
  pageFrom: number; pageTo: number; pageLabelFrom: string | null; pageLabelTo: string | null;
  chars: number; chunkCount: number; embedded: boolean;
};

/** An upload and its sections, in reading order. */
export type DocumentOutline = {
  id: string; title: string; status: IngestJob['status']; pageCount: number; sectionCount: number; chunkCount: number;
  searchable: boolean;
  sections: SectionOutline[];
};

/** One section with its text. */
export type SectionText = Omit<SectionOutline, 'jobId' | 'chars'> & { documentId: string; documentTitle: string; content: string };

/**
 * A passage found by search. score merges both searches (reciprocal rank fusion); vectorRank and keywordRank are its
 * place in the meaning and word searches (null when that search did not find it), similarity the cosine similarity.
 */
export type SearchHit = {
  chunkId: string; sectionId: string; documentId: string; documentTitle: string; crop: string | null; path: string;
  pageFrom: number; pageTo: number; pageLabel: string | null; text: string;
  score: number; vectorRank: number | null; similarity: number | null; keywordRank: number | null;
};

/**
 * One season's PAU Package of Practices for a crop. draftingState is running, ready or failed when Claude drafted it
 * from a booklet; cropRecords is how many crop records follow its days.
 */
export type EditionSummary = {
  id: number; cropCode: string; season: string; title: string | null;
  status: 'draft' | 'live' | 'retired';
  draftingState: 'running' | 'ready' | 'failed' | null; draftingError: string | null;
  sourceDocId: string | null; createdAt: string; liveSince: string | null; cropRecords: number;
  /** The crop's usual sowing window as "MM-DD"; absent from an older server. */
  sowingFrom?: string | null; sowingTo?: string | null;
  growingSeason?: string; growingSeasonNameEn?: string; growingSeasonNamePa?: string | null; dayZero?: DayZero;
};

/** A stage as the edition has it, beside the live edition's days (null when this is the live one). */
export type EditionStage = {
  code: string; nameEn: string; namePa: string | null; startDay: number; endDay: number;
  liveStartDay: number | null; liveEndDay: number | null; sourcePage: string | null; note: string | null;
};

/** A task's weather rule. A forecast day must meet every bound that is set; at least one is. */
export type EditionWeatherRule = {
  effect: 'do_now' | 'wait';
  daysInRow: number; withinDays: number;
  maxTempAtLeast: number | null; maxTempAtMost: number | null;
  minTempAtLeast: number | null; minTempAtMost: number | null;
  humidityAtLeast: number | null; rainMmAtLeast: number | null; rainChanceAtLeast: number | null;
  /** Days after sowing between which the rule watches: both, or neither for around the task's window. */
  fromDay: number | null; toDay: number | null;
  messageEn: string; messagePa: string | null;
};

export type EditionTask = {
  code: string; stageCode: string; kind: string; titleEn: string; titlePa: string | null; instructionsMd: string | null;
  instructionsPa: string | null; requiresPhoto: boolean; offsetDay: number; windowDays: number;
  liveOffsetDay: number | null; liveWindowDays: number | null;
  sourceSectionId: string | null; sourcePage: string | null; note: string | null;
  /** Advice for a late-sown crop; absent from an older server. */
  lateInstructionsMd?: string | null; lateInstructionsPa?: string | null;
  /** Days that depend on the sowing date; offsetDay and windowDays are then only one row's. */
  bySowing?: SowingDay[];
  /** Whether the task's day moves when the crop is ahead or behind; absent from an older server. */
  followsCrop?: boolean;
  /** Absent from an older server. */
  weatherRule?: EditionWeatherRule | null;
};

/** Sowing window as month-day, e.g. "10-25". */
export type EditionVariety = { id: number; name: string; durationDays: number | null; sowingFrom: string | null; sowingTo: string | null };

export type EditionDetail = {
  edition: EditionSummary; summary: string | null; stages: EditionStage[]; tasks: EditionTask[];
  varieties: EditionVariety[];
  /** The live edition's season the days are compared with; null when this edition is the live one. */
  comparedWith: string | null;
};

/** The settings an admin changes on the Configuration page. */
export type AppSettingKey =
  | 'aiexpert.enabled' | 'aiweather.enabled' | 'recommendation.enabled' | 'recommendation.min-score'
  | 'notification.task-reminders.enabled' | 'notification.rain-warnings.enabled' | 'notification.push.enabled' | 'notification.live.enabled'
  | 'chat.daily-limit' | 'chat.expert-daily-limit';

/** value is 'true', 'false' or a whole number; min and max are null for an on/off setting. */
export type AppSetting = {
  key: AppSettingKey; type: 'boolean' | 'integer'; value: string; min: number | null; max: number | null;
  updatedByName: string | null; updatedAt: string | null;
};

/** What a session or a day's use came from. */
export type SessionClient = 'android' | 'web' | 'other';

/** An account and how much it has been used. Every account is listed, also one never used. */
export type SessionUser = {
  userId: number; name: string; username: string; role: AdminUser['role'];
  lastLoginAt: string | null; lastActiveAt: string | null;
  /** Days with any use in the last 7 and the last 30, today included (Punjab days). */
  activeDays7: number; activeDays30: number;
  /** Minutes of use in the last 7 Punjab days, today included; absent from an older server. */
  activeMinutes7: number;
  clients: SessionClient[]; appVersion: string | null; activeSessions: number;
};

/** Someone signed in on one device or browser now. current marks the admin's own session. */
export type ActiveSession = {
  id: number | string; userId: number; name: string; username: string; role: AdminUser['role'];
  createdAt: string; lastSeenAt: string; expiresAt: string;
  client: SessionClient; appVersion: string | null; current: boolean;
};

/** One Punjab day's use by one client. */
export type SessionDay = { day: string; client: SessionClient; firstSeenAt: string; lastSeenAt: string; requests: number; minutes: number };
