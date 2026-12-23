'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { useI18n, type Key } from '@/common/i18n/i18n';
import { useAccount } from '@/features/account/components/AccountProvider';
import { knowledgeOutline } from '@/features/booklet-library/api/knowledgeBaseApi';
import { chatApi } from '../api/chatApi';
import { AnswerText } from '../components/AnswerText';
import { ChatSidebar } from '../components/ChatSidebar';
import { Composer } from '../components/Composer';
import { Sources } from '../components/Sources';
import { useChatSession } from '../components/useChatSession';
import type { ChatConversation, ChatMessage } from '../model/types';

const EXAMPLES: Key[] = ['expertChatExample1', 'expertChatExample2', 'expertChatExample3', 'expertChatExample4'];

/** Experts and admins: a full-page chat with the PAU booklets. The open chat is in the address, as /ask?c=id. */
export default function AskPage() {
  const { t } = useI18n();
  const { account } = useAccount();
  if (account?.role === 'farmer') {
    return (
      <div className="stack">
        <p className="notice">{t('notForYou')}</p>
        <Link href="/" className="link">{t('goHome')}</Link>
      </div>
    );
  }
  if (!account) return null;
  return <Suspense fallback={null}><AskChat /></Suspense>;
}

/** Puts the open chat in the address without a navigation, so each message does not reload the page. */
function showInAddress(id: string | undefined) {
  window.history.replaceState(null, '', id ? `/ask?c=${encodeURIComponent(id)}` : '/ask');
}

function AskChat() {
  const { t } = useI18n();
  const wanted = useSearchParams().get('c');
  const [chats, setChats] = useState<ChatConversation[]>();
  const [listFailed, setListFailed] = useState(false);
  const [drawer, setDrawer] = useState(false);
  const [crops, setCrops] = useState<string[]>([]);
  const [crop, setCrop] = useState('');

  const refresh = useCallback(() => {
    chatApi('expert').listChats()
      .then((list) => {
        setChats([...list].sort((a, b) => Date.parse(b.updatedAt) - Date.parse(a.updatedAt)));
        setListFailed(false);
      })
      .catch(() => setListFailed(true));
  }, []);

  const chat = useChatSession('expert', { onConversation: showInAddress, onChanged: refresh });
  const { api, conversationId, current, messages, pending, loading, error, input, setInput, load, newChat } = chat;

  useEffect(refresh, [refresh]);

  // The crop filter lists the knowledge base's crops. Without them (the document library is off, or the call failed)
  // there is no filter.
  useEffect(() => {
    knowledgeOutline()
      .then((docs) => setCrops([...new Set(docs.flatMap((d) => d.sections.flatMap((s) => (s.crop ? [s.crop] : []))))]))
      .catch(() => setCrops([]));
  }, []);

  // Follow the address: on arrival, and when the Ask AI link is clicked while a chat is open.
  useEffect(() => {
    const id = wanted ?? undefined;
    if (id === current.current) return;
    if (id && /^[\w-]+$/.test(id)) load(id);
    else newChat();
  }, [wanted, current, load, newChat]);

  useEffect(() => {
    if (!drawer) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setDrawer(false); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [drawer]);

  // Keep the newest text in view, unless the person has scrolled up to read.
  const scroller = useRef<HTMLDivElement>(null);
  const follow = useRef(true);
  useEffect(() => {
    const el = scroller.current;
    if (el && follow.current) el.scrollTop = el.scrollHeight;
  }, [messages, pending, error]);

  const open = (id: string) => {
    setDrawer(false);
    follow.current = true;
    showInAddress(id);
    load(id);
  };
  const startNew = () => {
    setDrawer(false);
    follow.current = true;
    newChat();
  };
  const send = (text?: string) => {
    follow.current = true;
    chat.send({ text, crop });
  };
  const remove = async (id: string) => {
    if (!window.confirm(t('chatDeleteConfirm'))) return;
    try {
      await api.deleteChat(id);
    } catch {
      setListFailed(true);
      return;
    }
    setChats((c) => c?.filter((x) => x.id !== id));
    if (id === current.current) newChat();
    refresh();
  };

  const empty = messages.length === 0 && !pending && !loading;
  return (
    <div className="ask">
      <ChatSidebar chats={chats} failed={listFailed} current={conversationId} drawer={drawer}
                   onNew={startNew} onOpen={open} onDelete={remove} onClose={() => setDrawer(false)} />
      <section className="ask-main" aria-label={t('expertChatTitle')}>
        <div className="ask-bar">
          <button type="button" className="ask-chats" onClick={() => setDrawer(true)} aria-expanded={drawer}>
            ☰ {t('askChats')}
          </button>
        </div>
        <div className="ask-scroll" ref={scroller} onScroll={(e) => {
          const el = e.currentTarget;
          follow.current = el.scrollHeight - el.scrollTop - el.clientHeight < 80;
        }}>
          <div className="ask-column" aria-live="polite">
            {empty && (
              <div className="ask-welcome">
                <h1>{t('expertChatTitle')}</h1>
                <p className="muted">{t('expertChatIntro')}</p>
                <div className="ask-examples">
                  {EXAMPLES.map((key) => <button key={key} type="button" onClick={() => send(t(key))}>{t(key)}</button>)}
                </div>
              </div>
            )}
            {loading && <p className="chat-status"><span className="chat-dots" aria-hidden />{t('loading')}</p>}
            {!loading && messages.map((m) => <Message key={m.id} message={m} />)}
            {pending && (
              <div className="ask-answer">
                {pending.text
                  ? <AnswerText text={pending.text} />
                  : <p className="chat-status"><span className="chat-dots" aria-hidden />{t(pending.stage === 'searching' ? 'chatSearching' : 'chatWriting')}</p>}
              </div>
            )}
            {error && <p className="chat-error" role="alert">{error}</p>}
          </div>
        </div>
        <Composer value={input} onChange={setInput} onSend={() => send()} onStop={chat.stop}
                  streaming={!!pending} disabled={loading} crops={crops} crop={crop} onCrop={setCrop} />
      </section>
    </div>
  );
}

function Message({ message }: { message: ChatMessage }) {
  const { t } = useI18n();
  // Anything that is not an answer is the person's own question.
  if (message.role !== 'assistant') return <div className="ask-question">{message.content}</div>;
  if (message.status === 'failed') {
    return <p className="chat-error">{t(message.content === 'unavailable' ? 'chatUnavailable' : 'chatFailed')}</p>;
  }
  return (
    <div className="ask-answer">
      <AnswerText text={message.content} />
      <Sources sources={message.sources} collapsible />
    </div>
  );
}
