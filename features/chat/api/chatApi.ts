import { api, ApiError } from '@/common/api/client';
import type { ChatConversation, ChatConversationDetail, ChatEvent } from '../model/types';

export const listChats = () => api<ChatConversation[]>('/chat/conversations');
export const getChat = (id: string) => api<ChatConversationDetail>(`/chat/conversations/${id}`);
export const deleteChat = (id: string) => api<void>(`/chat/conversations/${id}`, { method: 'DELETE' });

/**
 * Asks a question and calls onEvent for each event of the answer as it arrives (server-sent events over a POST).
 * Throws ApiError when the question is refused before the answer starts (busy, daily limit, no profile).
 */
export async function ask(body: { conversationId?: string; text: string; language: string },
                          onEvent: (event: ChatEvent) => void, signal?: AbortSignal): Promise<void> {
  let response: Response;
  try {
    response = await fetch('/api/chat/messages', {
      method: 'POST', cache: 'no-store', signal,
      headers: { 'Content-Type': 'application/json', Accept: 'text/event-stream' },
      body: JSON.stringify(body),
    });
  } catch (e) {
    if (signal?.aborted) throw e;
    throw new ApiError('offline', 0);
  }
  if (!response.ok || !response.body) {
    const problem = await response.json().catch(() => ({}));
    throw new ApiError(problem.detail ?? response.statusText, response.status);
  }
  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';
  for (;;) {
    const { value, done } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true }).replace(/\r\n/g, '\n');
    let end: number;
    while ((end = buffer.indexOf('\n\n')) >= 0) {
      const block = buffer.slice(0, end);
      buffer = buffer.slice(end + 2);
      let name = 'message';
      const data: string[] = [];
      for (const line of block.split('\n')) {
        if (line.startsWith('event:')) name = line.slice(6).trim();
        else if (line.startsWith('data:')) data.push(line.slice(5).replace(/^ /, ''));
      }
      if (data.length === 0) continue;
      const payload = JSON.parse(data.join('\n'));
      if (name === 'sources') onEvent({ type: 'sources', sources: payload });
      else onEvent({ type: name, ...payload } as ChatEvent);
    }
  }
}
