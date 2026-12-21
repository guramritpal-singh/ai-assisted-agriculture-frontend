'use client';

import { Fragment, type ReactNode, useCallback, useEffect, useRef, useState } from 'react';
import { ApiError } from '@/common/api/client';
import { useI18n, type Key } from '@/common/i18n/i18n';
import { ask, deleteChat, getChat, listChats } from '../api/chatApi';
import type { ChatConversation, ChatMessage, ChatSource } from '../model/types';

/** The answer being written: what it is doing, the passages it was given, and the text so far. */
type Pending = { stage: 'searching' | 'writing'; text: string; sources: ChatSource[] };

const OPEN_CHAT = 'chatConversation';

/**
 * The farmer's chat: an Ask button on every page opens a panel where the farmer asks about their crops. Answers are
 * written by Claude from PAU's Package of Practices and appear as they are written, with the booklet pages they come
 * from. Chats are kept on the server; the open one is remembered in this tab.
 */
export function ChatWidget() {
  const { t, lang } = useI18n();
  const [open, setOpen] = useState(false);
  const [view, setView] = useState<'chat' | 'history'>('chat');
  const [conversationId, setConversationId] = useState<string>();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [pending, setPending] = useState<Pending | null>(null);
  const [error, setError] = useState<string>();
  const [input, setInput] = useState('');
  const abort = useRef<AbortController | null>(null);
  const end = useRef<HTMLDivElement>(null);
  const box = useRef<HTMLTextAreaElement>(null);

  const load = useCallback(async (id: string) => {
    try {
      const chat = await getChat(id);
      setConversationId(chat.id);
      setMessages(chat.messages);
      sessionStorage.setItem(OPEN_CHAT, chat.id);
      setError(undefined);
    } catch {
      sessionStorage.removeItem(OPEN_CHAT);
      setConversationId(undefined);
      setMessages([]);
    }
  }, []);

  // The chat open earlier in this tab comes back when the panel opens.
  useEffect(() => {
    if (!open) return;
    const kept = sessionStorage.getItem(OPEN_CHAT);
    if (kept && kept !== conversationId) load(kept);
    setTimeout(() => box.current?.focus(), 50);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  useEffect(() => { end.current?.scrollIntoView({ block: 'end' }); }, [messages, pending, open, view]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  const newChat = () => {
    if (pending) return;
    sessionStorage.removeItem(OPEN_CHAT);
    setConversationId(undefined);
    setMessages([]);
    setError(undefined);
    setView('chat');
    box.current?.focus();
  };

  const send = async () => {
    const text = input.trim();
    if (!text || pending) return;
    const local: ChatMessage = { id: `local-${Date.now()}`, role: 'farmer', content: text, language: lang,
      status: 'done', sources: [], createdAt: new Date().toISOString() };
    setMessages((m) => [...m, local]);
    setInput('');
    setError(undefined);
    setPending({ stage: 'searching', text: '', sources: [] });
    let started = false;
    const controller = new AbortController();
    abort.current = controller;
    try {
      await ask({ conversationId, text, language: lang }, (event) => {
        switch (event.type) {
          case 'question':
            started = true;
            setConversationId(event.conversationId);
            sessionStorage.setItem(OPEN_CHAT, event.conversationId);
            setMessages((m) => m.map((x) => (x.id === local.id ? { ...x, id: event.messageId } : x)));
            break;
          case 'status': setPending((p) => p && { ...p, stage: event.stage }); break;
          case 'sources': setPending((p) => p && { ...p, sources: event.sources }); break;
          case 'delta': setPending((p) => p && { ...p, stage: 'writing', text: p.text + event.text }); break;
          case 'done':
            setMessages((m) => [...m, event.message]);
            setPending(null);
            break;
        }
      }, controller.signal);
    } catch (e) {
      if (controller.signal.aborted) return;
      if (!started) {
        // Refused before it was saved: take the question back so it can be sent again.
        setMessages((m) => m.filter((x) => x.id !== local.id));
        setInput(text);
      }
      setError(started ? t('chatStopped') : refusal(e, t));
    } finally {
      setPending(null);
      abort.current = null;
    }
  };

  // Stop listening when the page goes away; the answer is still saved on the server.
  useEffect(() => () => abort.current?.abort(), []);

  return (
    <>
      {!open && (
        <button type="button" className="chat-fab" onClick={() => setOpen(true)} aria-label={t('chatTitle')}>
          <ChatIcon /> <span>{t('chatOpen')}</span>
        </button>
      )}
      {open && (
        <section className="chat-panel" role="dialog" aria-label={t('chatTitle')}>
          <header className="chat-head">
            {view === 'history'
              ? <button type="button" className="link" onClick={() => setView('chat')}>← {t('chatBack')}</button>
              : <strong>{t('chatTitle')}</strong>}
            <span className="row">
              {view === 'chat' && (
                <button type="button" className="link" onClick={() => setView('history')}>{t('chatHistory')}</button>
              )}
              <button type="button" className="link" onClick={newChat} disabled={!!pending}>{t('chatNew')}</button>
              <button type="button" className="chat-close" onClick={() => setOpen(false)} aria-label={t('chatClose')}>×</button>
            </span>
          </header>
          {view === 'history' ? (
            <History current={conversationId} onOpen={(id) => { load(id); setView('chat'); }}
                     onDeleted={(id) => { if (id === conversationId) newChat(); }} />
          ) : (
            <>
              <div className="chat-body" aria-live="polite">
                {messages.length === 0 && !pending && (
                  <div className="chat-intro">
                    <p>{t('chatIntro')}</p>
                    <p className="muted">{t('chatExamples')}</p>
                  </div>
                )}
                {messages.map((m) => <Bubble key={m.id} message={m} />)}
                {pending && (
                  <div className="chat-msg chat-answer">
                    {pending.text
                      ? <AnswerText text={pending.text} />
                      : <p className="chat-status"><span className="chat-dots" aria-hidden />{t(pending.stage === 'searching' ? 'chatSearching' : 'chatWriting')}</p>}
                  </div>
                )}
                {error && <p className="chat-error" role="alert">{error}</p>}
                <div ref={end} />
              </div>
              <form className="chat-input" onSubmit={(e) => { e.preventDefault(); send(); }}>
                <textarea ref={box} value={input} onChange={(e) => setInput(e.target.value)} rows={2} maxLength={1000}
                          placeholder={t('chatPlaceholder')} aria-label={t('chatPlaceholder')}
                          onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); } }} />
                <button className="btn" disabled={!!pending || !input.trim()}>{t('chatSend')}</button>
              </form>
              <p className="chat-note">{t('chatCheck')}</p>
            </>
          )}
        </section>
      )}
    </>
  );
}

function refusal(e: unknown, t: (key: Key) => string) {
  if (!(e instanceof ApiError)) return t('chatFailed');
  if (e.status === 0) return t('offline');
  if (e.message === 'busy') return t('chatBusy');
  if (e.message === 'daily-limit') return t('chatDailyLimit');
  if (e.status === 404) return t('chatNoProfile');
  if (e.status === 503) return t('chatUnavailable');
  return t('chatFailed');
}

function Bubble({ message }: { message: ChatMessage }) {
  const { t } = useI18n();
  if (message.role === 'farmer') return <div className="chat-msg chat-question">{message.content}</div>;
  if (message.status === 'failed') {
    return <div className="chat-msg chat-answer chat-failed">{t(message.content === 'unavailable' ? 'chatUnavailable' : 'chatFailed')}</div>;
  }
  // Passages from the same part of a booklet show as one source, with all their numbers.
  const cited: { numbers: number[]; source: ChatSource }[] = [];
  for (const s of message.sources.filter((x) => x.cited)) {
    const same = cited.find((c) => c.source.sectionId === s.sectionId);
    if (same) same.numbers.push(s.n);
    else cited.push({ numbers: [s.n], source: s });
  }
  return (
    <div className="chat-msg chat-answer">
      <AnswerText text={message.content} />
      {cited.length > 0 && (
        <div className="chat-sources">
          <span className="muted">{t('chatSources')}:</span>
          <ul>
            {cited.map(({ numbers, source: s }) => (
              <li key={s.n}>
                {numbers.map((n) => <sup key={n} className="chat-cite">{n}</sup>)}{' '}
                <strong>{s.documentTitle}</strong>, {t('chatPage', { page: s.pageLabel ?? String(s.pageFrom) })}
                <span className="muted"> · {s.path.split(' › ').slice(-2).join(' › ')}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

/**
 * The answer's text: paragraphs, "- " bullet points (indented ones nested a step), **bold**, and [n] citations shown as
 * small numbers. Plain React elements only, never HTML from the answer.
 */
function AnswerText({ text }: { text: string }) {
  const blocks: ReactNode[] = [];
  let items: { depth: number; text: string }[] = [];
  const flush = () => {
    if (items.length === 0) return;
    const list = items;
    blocks.push(
      <ul key={`ul${blocks.length}`}>
        {list.map((item, i) => <li key={i} className={item.depth > 0 ? 'chat-sub' : undefined}>{inline(item.text)}</li>)}
      </ul>,
    );
    items = [];
  };
  for (const line of text.split('\n')) {
    const bullet = /^(\s*)[-*•]\s+(.*)$/.exec(line);
    if (bullet) {
      items.push({ depth: bullet[1].length >= 2 ? 1 : 0, text: bullet[2] });
    } else if (line.trim()) {
      flush();
      blocks.push(<p key={`p${blocks.length}`}>{inline(line.trim())}</p>);
    } else {
      flush();
    }
  }
  flush();
  return <div className="chat-text">{blocks}</div>;
}

function inline(text: string): ReactNode[] {
  return text.split(/(\*\*[^*]+\*\*|\[\d{1,2}\])/).map((part, i) => {
    if (/^\*\*[^*]+\*\*$/.test(part)) return <strong key={i}>{part.slice(2, -2)}</strong>;
    if (/^\[\d{1,2}\]$/.test(part)) return <sup key={i} className="chat-cite">{part.slice(1, -1)}</sup>;
    return <Fragment key={i}>{part}</Fragment>;
  });
}

function History({ current, onOpen, onDeleted }: {
  current?: string; onOpen: (id: string) => void; onDeleted: (id: string) => void;
}) {
  const { t, date } = useI18n();
  const [chats, setChats] = useState<ChatConversation[]>();
  const [error, setError] = useState(false);
  useEffect(() => { listChats().then(setChats).catch(() => setError(true)); }, []);
  const remove = async (id: string) => {
    if (!window.confirm(t('chatDeleteConfirm'))) return;
    await deleteChat(id);
    setChats((c) => c?.filter((x) => x.id !== id));
    onDeleted(id);
  };
  return (
    <div className="chat-body">
      {error && <p className="chat-error">{t('chatUnavailable')}</p>}
      {chats?.length === 0 && <p className="muted">{t('chatNoChats')}</p>}
      <ul className="chat-history">
        {chats?.map((c) => (
          <li key={c.id} className={c.id === current ? 'on' : undefined}>
            <button type="button" className="chat-history-open" onClick={() => onOpen(c.id)}>
              <span>{c.title}</span>
              <small className="muted">{date(c.updatedAt)}</small>
            </button>
            <button type="button" className="link" onClick={() => remove(c.id)}>{t('chatDelete')}</button>
          </li>
        ))}
      </ul>
    </div>
  );
}

function ChatIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden fill="none" stroke="currentColor" strokeWidth="2"
         strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z" />
    </svg>
  );
}
