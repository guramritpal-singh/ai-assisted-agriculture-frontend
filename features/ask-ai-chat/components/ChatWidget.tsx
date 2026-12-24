'use client';

import { useEffect, useRef, useState, type MouseEvent } from 'react';
import { useI18n } from '@/common/i18n/i18n';
import { AskExpertLink } from '@/features/advice-check/components/AskExpertLink';
import { ConfidenceTag } from '@/features/advice-check/components/ConfidenceTag';
import type { chatApi } from '../api/chatApi';
import type { ChatConversation, ChatMessage } from '../model/types';
import { AnswerText } from './AnswerText';
import { MicButton, MicStatus } from './MicButton';
import { Sources } from './Sources';
import { useChatSession } from './useChatSession';
import { useSpeechInput } from './useSpeechInput';

/** Where the open chat is remembered in this tab. */
const OPEN_CHAT_KEY = 'chatConversation';

/**
 * The farmer's chat: an Ask button on every page opens a panel where farmers ask about their crops. Answers are written
 * by Claude from PAU's Package of Practices and appear as they are written, with the booklet pages they come from.
 * Chats are kept on the server; the open one is remembered in this tab. Experts have the Ask AI page instead.
 */
export function ChatWidget() {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const [view, setView] = useState<'chat' | 'history'>('chat');
  const chat = useChatSession('farmer', {
    onConversation: (id) => {
      if (id) sessionStorage.setItem(OPEN_CHAT_KEY, id);
      else sessionStorage.removeItem(OPEN_CHAT_KEY);
    },
  });
  const { api, conversationId, messages, pending, error, input, setInput, load } = chat;
  const speech = useSpeechInput(input, setInput, !!pending);
  const end = useRef<HTMLDivElement>(null);
  const box = useRef<HTMLTextAreaElement>(null);

  // The chat open earlier in this tab comes back when the panel opens.
  useEffect(() => {
    if (!open) return;
    const kept = sessionStorage.getItem(OPEN_CHAT_KEY);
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
    chat.newChat();
    setView('chat');
    box.current?.focus();
  };

  const send = () => { chat.send(); };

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
            <History api={api} current={conversationId} onOpen={(id) => { load(id); setView('chat'); }}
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
                {messages.map((m) => <Bubble key={m.id} message={m} onLeave={() => setOpen(false)} />)}
                {pending && (
                  <div className="chat-msg chat-answer">
                    {pending.text
                      ? <AnswerText text={pending.text} />
                      : <p className="chat-status"><span className="chat-dots" aria-hidden />{t(STAGES[pending.stage])}</p>}
                  </div>
                )}
                {error && <p className="chat-error" role="alert">{error}</p>}
                <div ref={end} />
              </div>
              {/* Speaking language and mic on their own row, so the question box keeps the full width below. */}
              <form className="chat-input" onSubmit={(e) => { e.preventDefault(); send(); }}>
                {speech.supported && (
                  <div className="chat-mic-row">
                    <MicButton speech={speech} className="btn ghost chat-mic" disabled={!!pending} />
                  </div>
                )}
                <div className="chat-type-row">
                  <textarea ref={box} value={input} onChange={(e) => setInput(e.target.value)} rows={2} maxLength={1000}
                            placeholder={speech.listening ? t('micListening') : t('chatPlaceholder')} aria-label={t('chatPlaceholder')}
                            onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); } }} />
                  <button className="btn" disabled={!!pending || !input.trim()}>{t('chatSend')}</button>
                </div>
              </form>
              <MicStatus speech={speech} className="chat-note mic-status" />
              <p className="chat-note">{t('chatCheck')}</p>
            </>
          )}
        </section>
      )}
    </>
  );
}

const STAGES = { searching: 'chatSearching', writing: 'chatWriting', checking: 'chatChecking' } as const;

/** onLeave closes the panel when a link in an answer goes to a page, which the panel would cover on a phone. */
function Bubble({ message, onLeave }: { message: ChatMessage; onLeave: () => void }) {
  const { t } = useI18n();
  // Caught on the way down: the "?" box keeps its own clicks from reaching the answer.
  const leaving = (e: MouseEvent) => { if ((e.target as HTMLElement).closest('a')) onLeave(); };
  // Anything that is not an answer is the person's own question.
  if (message.role !== 'assistant') return <div className="chat-msg chat-question">{message.content}</div>;
  if (message.status === 'failed') {
    return <div className="chat-msg chat-answer chat-failed">{t(message.content === 'unavailable' ? 'chatUnavailable' : 'chatFailed')}</div>;
  }
  if (message.withheld) {
    return (
      <div className="chat-msg chat-answer chat-withheld" onClickCapture={leaving}>
        <p>{t(message.withheld === 'low' ? 'chatWithheldLow' : 'chatUnchecked')}</p>
        {message.withheld === 'low' && <p><AskExpertLink /></p>}
      </div>
    );
  }
  return (
    <div className="chat-msg chat-answer" onClickCapture={leaving}>
      <AnswerText text={message.content} />
      <Sources sources={message.sources} />
      {typeof message.confidence === 'number' && <p><ConfidenceTag n={message.confidence} /></p>}
    </div>
  );
}

function History({ api, current, onOpen, onDeleted }: {
  api: ReturnType<typeof chatApi>; current?: string; onOpen: (id: string) => void; onDeleted: (id: string) => void;
}) {
  const { t, date } = useI18n();
  const [chats, setChats] = useState<ChatConversation[]>();
  const [error, setError] = useState(false);
  useEffect(() => { api.listChats().then(setChats).catch(() => setError(true)); }, [api]);
  const remove = async (id: string) => {
    if (!window.confirm(t('chatDeleteConfirm'))) return;
    await api.deleteChat(id);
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
