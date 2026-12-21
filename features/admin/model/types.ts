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
