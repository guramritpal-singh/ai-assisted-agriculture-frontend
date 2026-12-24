'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useI18n } from '@/common/i18n/i18n';

// The browser's own speech recognition (Chrome, Edge, Android). Firefox has none: there the mic button stays hidden.
type Recognition = {
  lang: string; interimResults: boolean; continuous: boolean; maxAlternatives: number;
  start(): void; stop(): void; abort(): void;
  onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
};

function recognitionClass(): (new () => Recognition) | undefined {
  if (typeof window === 'undefined') return undefined;
  const w = window as unknown as { SpeechRecognition?: new () => Recognition; webkitSpeechRecognition?: new () => Recognition };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition;
}

export type SpeechInput = {
  supported: boolean; listening: boolean; error: 'denied' | 'failed' | null;
  toggle: () => void;
};

/**
 * Speech to text for a question box, in the app's language (Punjabi comes back in Gurmukhi).
 * What is said is added after the text already in the box, so the farmer can read and fix it before sending.
 * It stops by itself after a pause; pressing the button again adds more. Stops at once when the box is disabled.
 */
export function useSpeechInput(value: string, onChange: (value: string) => void, disabled: boolean, max = 1000): SpeechInput {
  const { lang } = useI18n();
  const [supported, setSupported] = useState(false);
  const [listening, setListening] = useState(false);
  const [error, setError] = useState<SpeechInput['error']>(null);
  const rec = useRef<Recognition | null>(null);
  const latest = useRef({ value, onChange });

  useEffect(() => { latest.current = { value, onChange }; });
  useEffect(() => {
    setSupported(!!recognitionClass());
    return () => rec.current?.abort();
  }, []);
  useEffect(() => { if (disabled) rec.current?.abort(); }, [disabled]);

  const toggle = useCallback(() => {
    if (rec.current) { rec.current.stop(); return; }
    const Recognition = recognitionClass();
    if (!Recognition) return;
    const r = new Recognition();
    r.lang = lang === 'pa' ? 'pa-IN' : 'en-IN';
    r.interimResults = true;
    r.continuous = false;
    r.maxAlternatives = 1;
    const before = latest.current.value.trimEnd();
    const prefix = before ? `${before} ` : '';
    r.onresult = (e) => {
      let heard = '';
      for (let i = 0; i < e.results.length; i++) heard += e.results[i][0].transcript;
      latest.current.onChange((prefix + heard.trim()).slice(0, max));
    };
    r.onerror = (e) => {
      if (e.error === 'not-allowed' || e.error === 'service-not-allowed') setError('denied');
      else if (e.error !== 'no-speech' && e.error !== 'aborted') setError('failed');
    };
    r.onend = () => { rec.current = null; setListening(false); };
    setError(null);
    rec.current = r;
    try {
      r.start();
      setListening(true);
    } catch {
      rec.current = null;
      setError('failed');
    }
  }, [lang, max]);

  return { supported, listening, error, toggle };
}
