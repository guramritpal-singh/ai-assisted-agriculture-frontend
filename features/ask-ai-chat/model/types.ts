/**
 * A passage of a PAU booklet, or a point of PAU's weekly bulletin, an answer was given; cited when the answer refers to
 * it as [n]. For a bulletin point, path is the crop's label, sectionId the point's id and the pages are empty.
 */
export type ChatSource = {
  n: number; sectionId: string; documentId: string; documentTitle: string; path: string;
  pageLabel: string | null; pageFrom: number; pageTo: number; cited: boolean;
  /** Absent on older messages, which cite booklets only. */
  kind?: 'booklet' | 'bulletin';
  /** The day the bulletin was issued, yyyy-mm-dd; null for a booklet. */
  issued?: string | null;
};

/**
 * A question or an answer. A failed answer has status "failed" and a reason code as its content: unavailable
 * (search or embeddings down), claude (Claude did not answer) or error.
 */
export type ChatMessage = {
  id: string; role: 'farmer' | 'assistant'; content: string; language: string | null;
  status: 'done' | 'failed'; sources: ChatSource[]; createdAt: string | null;
  /** How well PAU supports the answer, out of 10. A withheld answer comes with no content and no sources. */
  confidence?: number | null; withheld?: 'low' | 'unchecked' | null;
};

export type ChatConversation = { id: string; title: string; createdAt: string; updatedAt: string };
export type ChatConversationDetail = { id: string; title: string; messages: ChatMessage[] };

/** The events of an answer being written, in order. */
export type ChatEvent =
  | { type: 'question'; conversationId: string; messageId: string }
  | { type: 'status'; stage: 'searching' | 'writing' | 'checking' }
  | { type: 'sources'; sources: ChatSource[] }
  | { type: 'delta'; text: string }
  | { type: 'done'; message: ChatMessage };
