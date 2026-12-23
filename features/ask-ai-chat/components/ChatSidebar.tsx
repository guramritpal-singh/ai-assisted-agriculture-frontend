'use client';

import { useI18n, type Key } from '@/common/i18n/i18n';
import type { ChatConversation } from '../model/types';

/** Which heading a chat goes under, by how many calendar days ago it was last used. */
function age(iso: string): Key {
  const midnight = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  const days = Math.round((midnight(new Date()) - midnight(new Date(iso))) / 86_400_000);
  if (days <= 0) return 'askToday';
  if (days === 1) return 'askYesterday';
  return days <= 7 ? 'askWeek' : 'askOlder';
}

const GROUPS: Key[] = ['askToday', 'askYesterday', 'askWeek', 'askOlder'];

/** The chats kept on the server, newest first. On a phone it is a drawer over the chat. */
export function ChatSidebar({ chats, failed, current, drawer, onNew, onOpen, onDelete, onClose }: {
  chats?: ChatConversation[]; failed: boolean; current?: string; drawer: boolean;
  onNew: () => void; onOpen: (id: string) => void; onDelete: (id: string) => void; onClose: () => void;
}) {
  const { t } = useI18n();
  return (
    <>
      {drawer && <div className="ask-backdrop" onClick={onClose} aria-hidden />}
      <aside className={drawer ? 'ask-side open' : 'ask-side'} aria-label={t('chatHistory')}>
        <button type="button" className="ask-new" onClick={onNew}>+ {t('chatNew')}</button>
        <div className="ask-list">
          {failed && <p className="chat-error">{t('chatUnavailable')}</p>}
          {chats?.length === 0 && <p className="muted ask-none">{t('chatNoChats')}</p>}
          {GROUPS.map((group) => {
            const rows = chats?.filter((c) => age(c.updatedAt) === group) ?? [];
            if (rows.length === 0) return null;
            return (
              <div key={group}>
                <h2>{t(group)}</h2>
                <ul>
                  {rows.map((c) => (
                    <li key={c.id} className={c.id === current ? 'on' : undefined}>
                      <button type="button" className="ask-open" title={c.title} onClick={() => onOpen(c.id)}
                              aria-current={c.id === current ? 'true' : undefined}>
                        {c.title}
                      </button>
                      <button type="button" className="ask-delete" onClick={() => onDelete(c.id)}
                              title={t('chatDelete')} aria-label={`${t('chatDelete')}: ${c.title}`}>×</button>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      </aside>
    </>
  );
}
