'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ApiError } from '@/common/api/client';
import { useI18n, type Key } from '@/common/i18n/i18n';
import { chatApi, type ChatAudience } from '../api/chatApi';
import type { ChatMessage, ChatSource } from '../model/types';

/** The answer being written: what it is doing, the passages it was given, and the text so far. */
type Pending = { stage: 'searching' | 'writing' | 'checking'; text: string; sources: ChatSource[] };

/** The words for a refused question that differ between the farmer's chat and the expert's. */
const REFUSALS = {
  farmer: { busy: 'chatBusy', notFound: 'chatNoProfile' },
  expert: { busy: 'expertChatBusy', notFound: 'chatFailed' },
} as const satisfies Record<ChatAudience, { busy: Key; notFound: Key }>;

/** The question being answered, with what has arrived of the answer. */
type Run = {
  controller: AbortController; localId: string; question: string;
  started: boolean; text: string; sources: ChatSource[];
};

type Options = {
  /** The open chat changed: one was loaded or begun on the server, or (undefined) a new one was started. */
  onConversation?: (id: string | undefined) => void;
  /** The list of chats on the server has probably changed. */
  onChanged?: () => void;
};

/** One open chat: its messages, the question box, and the answer being written. */
export function useChatSession(audience: ChatAudience, options: Options = {}) {
  const { t, lang } = useI18n();
  const api = useMemo(() => chatApi(audience), [audience]);
  const [conversationId, setConversationId] = useState<string>();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [pending, setPending] = useState<Pending | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string>();
  const [input, setInput] = useState('');
  const run = useRef<Run | null>(null);
  /** The chat open or being opened, known before the state catches up. */
  const current = useRef<string | undefined>(undefined);
  /** Goes up each time another chat is opened, so that what belonged to the last one is dropped. */
  const turn = useRef(0);
  const callbacks = useRef(options);
  useEffect(() => { callbacks.current = options; });

  /** Stop listening to the answer being written; it is still saved on the server. */
  const detach = useCallback(() => {
    run.current?.controller.abort();
    run.current = null;
    setPending(null);
  }, []);

  const clear = useCallback(() => {
    current.current = undefined;
    setConversationId(undefined);
    setMessages([]);
  }, []);

  const load = useCallback(async (id: string) => {
    if (run.current && id === current.current) return;
    detach();
    const mine = ++turn.current;
    current.current = id;
    setLoading(true);
    setError(undefined);
    try {
      const chat = await api.getChat(id);
      if (mine !== turn.current) return;
      setConversationId(chat.id);
      setMessages(chat.messages);
      callbacks.current.onConversation?.(chat.id);
    } catch {
      if (mine !== turn.current) return;
      clear();
      callbacks.current.onConversation?.(undefined);
    }
    setLoading(false);
  }, [api, detach, clear]);

  const newChat = useCallback(() => {
    detach();
    turn.current++;
    clear();
    setLoading(false);
    setError(undefined);
    callbacks.current.onConversation?.(undefined);
  }, [detach, clear]);

  const refusal = (e: unknown) => {
    const words = REFUSALS[audience];
    if (!(e instanceof ApiError)) return t('chatFailed');
    if (e.status === 0) return t('offline');
    if (e.message === 'busy') return t(words.busy);
    if (e.message === 'daily-limit') return t('chatDailyLimit');
    if (e.status === 404) return t(words.notFound);
    if (e.status === 503) return t('chatUnavailable');
    return t('chatFailed');
  };

  /** Sends what is in the question box, or the given text (an example question). */
  const send = async ({ text: given, crop }: { text?: string; crop?: string } = {}) => {
    const text = (given ?? input).trim();
    if (!text || run.current || loading) return;
    const local: ChatMessage = { id: `local-${Date.now()}`, role: 'farmer', content: text, language: lang,
      status: 'done', sources: [], createdAt: new Date().toISOString() };
    setMessages((m) => [...m, local]);
    setInput('');
    setError(undefined);
    setPending({ stage: 'searching', text: '', sources: [] });
    const controller = new AbortController();
    const mine: Run = { controller, localId: local.id, question: text, started: false, text: '', sources: [] };
    const openTurn = turn.current;
    run.current = mine;
    try {
      await api.ask({ conversationId: current.current, text, language: lang, crop: crop || undefined }, (event) => {
        if (controller.signal.aborted) return;
        switch (event.type) {
          case 'question':
            mine.started = true;
            current.current = event.conversationId;
            setConversationId(event.conversationId);
            callbacks.current.onConversation?.(event.conversationId);
            callbacks.current.onChanged?.();
            setMessages((m) => m.map((x) => (x.id === local.id ? { ...x, id: event.messageId } : x)));
            break;
          case 'status': setPending((p) => p && { ...p, stage: event.stage }); break;
          case 'sources':
            mine.sources = event.sources;
            setPending((p) => p && { ...p, sources: event.sources });
            break;
          case 'delta':
            mine.text += event.text;
            setPending((p) => p && { ...p, stage: 'writing', text: p.text + event.text });
            break;
          case 'done':
            run.current = null;
            setMessages((m) => [...m, event.message]);
            setPending(null);
            callbacks.current.onChanged?.();
            break;
        }
      }, controller.signal);
    } catch (e) {
      if (controller.signal.aborted || openTurn !== turn.current) return;
      if (!mine.started) {
        // Refused before it was saved: take the question back so it can be sent again.
        setMessages((m) => m.filter((x) => x.id !== local.id));
        setInput(text);
      }
      setError(mine.started ? t('chatStopped') : refusal(e));
    } finally {
      if (run.current === mine) {
        run.current = null;
        setPending(null);
      }
    }
  };

  /** The person stops the answer: what has arrived of it stays on screen. */
  const stop = () => {
    const stopped = run.current;
    if (!stopped) return;
    detach();
    if (!stopped.started) {
      setMessages((m) => m.filter((x) => x.id !== stopped.localId));
      setInput(stopped.question);
    } else {
      if (stopped.text) {
        const sources = stopped.sources.map((s) => ({ ...s, cited: stopped.text.includes(`[${s.n}]`) }));
        setMessages((m) => [...m, { id: `stopped-${stopped.localId}`, role: 'assistant', content: stopped.text,
          language: lang, status: 'done', sources, createdAt: new Date().toISOString() }]);
      }
      setError(t('askStopped'));
    }
    callbacks.current.onChanged?.();
  };

  // Stop listening when the page goes away; the answer is still saved on the server.
  useEffect(() => () => run.current?.controller.abort(), []);

  return { api, conversationId, current, messages, pending, loading, error, input, setInput, load, newChat, send, stop };
}
