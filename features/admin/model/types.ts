/** An uploaded PDF and the job reading it. pagesDone pages are stored; Resume carries on from pagesDone + 1. */
export type IngestJob = {
  id: string; title: string; filename: string; sizeBytes: number;
  pageCount: number; pagesDone: number; chunkCount: number;
  status: 'queued' | 'running' | 'paused' | 'failed' | 'done';
  error: string | null; createdAt: string; updatedAt: string; finishedAt: string | null;
};

export type AdminStatus = { documentLibrary: boolean };
