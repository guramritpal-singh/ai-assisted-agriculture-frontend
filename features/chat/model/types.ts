/** A passage of a PAU booklet an answer was given; cited when the answer refers to it as [n]. */
export type ChatSource = {
  n: number; sectionId: string; documentId: string; documentTitle: string; path: string;
  pageLabel: string | null; pageFrom: number; pageTo: number; cited: boolean;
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
