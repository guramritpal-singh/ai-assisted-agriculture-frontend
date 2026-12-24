'use client';

import { useEffect, useRef } from 'react';
import { useI18n } from '@/common/i18n/i18n';
import { MicButton, MicStatus } from './MicButton';
import { useSpeechInput } from './useSpeechInput';

/** The Ask AI page's question box: it grows with the text; Enter sends, Shift+Enter starts a new line. */
export function Composer({ value, onChange, onSend, onStop, streaming, disabled, crops, crop, onCrop }: {
  value: string; onChange: (value: string) => void; onSend: () => void; onStop: () => void;
  streaming: boolean; disabled: boolean; crops: string[]; crop: string; onCrop: (crop: string) => void;
}) {
  const { t } = useI18n();
  const box = useRef<HTMLTextAreaElement>(null);
  const speech = useSpeechInput(value, onChange, streaming || disabled);

  // As tall as its text, up to the max-height in the stylesheet, after which it scrolls.
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${el.scrollHeight}px`;
  }, [value]);

  useEffect(() => { box.current?.focus(); }, []);

  return (
    <div className="ask-composer">
      <form className="ask-box" onSubmit={(e) => { e.preventDefault(); onSend(); }}>
        <textarea ref={box} value={value} onChange={(e) => onChange(e.target.value)} rows={1} maxLength={1000}
                  placeholder={speech.listening ? t('micListening') : t('expertChatPlaceholder')} aria-label={t('expertChatPlaceholder')}
                  onKeyDown={(e) => {
                    // Enter that only finishes a word being composed (Punjabi keyboards) does not send.
                    if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); onSend(); }
                  }} />
        <div className="ask-tools">
          {crops.length > 0 && (
            <select value={crop} onChange={(e) => onCrop(e.target.value)} aria-label={t('expertChatCrop')}>
              <option value="">{t('expertChatAnyCrop')}</option>
              {crops.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          )}
          <MicButton speech={speech} className="ask-mic" disabled={streaming || disabled} />
          {/* Keys keep React from turning the stop button into the send button mid-click, which would submit the form. */}
          {streaming ? (
            <button key="stop" type="button" className="ask-send" onClick={onStop} aria-label={t('askStop')} title={t('askStop')}>
              <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden fill="currentColor"><rect x="6" y="6" width="12" height="12" rx="2" /></svg>
            </button>
          ) : (
            <button key="send" type="submit" className="ask-send" disabled={disabled || !value.trim()}
                    aria-label={t('chatSend')} title={t('chatSend')}>
              <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden fill="none" stroke="currentColor" strokeWidth="2.2"
                   strokeLinecap="round" strokeLinejoin="round"><path d="M12 19V5 M6 11l6-6 6 6" /></svg>
            </button>
          )}
        </div>
      </form>
      <MicStatus speech={speech} className="ask-note mic-status" />
      <p className="ask-note">{t('expertChatCheck')}</p>
    </div>
  );
}
