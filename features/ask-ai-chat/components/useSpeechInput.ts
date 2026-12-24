'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { type Lang, useI18n } from '@/common/i18n/i18n';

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
  /** The language the farmer will speak: the app's language until they pick one beside the mic. */
  speechLang: Lang; setSpeechLang: (lang: Lang) => void;
};

// The picked speaking language, kept on this device for every question box.
const SPEECH_LANG_KEY = 'speechLang';

function storedSpeechLang(): Lang | null {
  try {
    const v = window.localStorage.getItem(SPEECH_LANG_KEY);
    return v === 'en' || v === 'pa' ? v : null;
  } catch {
    return null;
  }
}

/**
 * Speech to text for a question box, in the language picked beside the mic (Punjabi comes back in Gurmukhi).
 * What is said is added after the text already in the box, so the farmer can read and fix it before sending.
 * It stops by itself after a pause; pressing the button again adds more. Stops at once when the box is disabled.
 */
export function useSpeechInput(value: string, onChange: (value: string) => void, disabled: boolean, max = 1000): SpeechInput {
  const { lang } = useI18n();
  const [supported, setSupported] = useState(false);
  const [listening, setListening] = useState(false);
  const [error, setError] = useState<SpeechInput['error']>(null);
  const [picked, setPicked] = useState<Lang | null>(null);
  const speechLang = picked ?? lang;
  const rec = useRef<Recognition | null>(null);
  const latest = useRef({ value, onChange });

  useEffect(() => { latest.current = { value, onChange }; });
  useEffect(() => {
    setSupported(!!recognitionClass());
    setPicked(storedSpeechLang());
    return () => rec.current?.abort();
  }, []);

  const setSpeechLang = useCallback((next: Lang) => {
    rec.current?.abort();
    setPicked(next);
    try { window.localStorage.setItem(SPEECH_LANG_KEY, next); } catch { /* private mode: kept for this page only */ }
  }, []);
  useEffect(() => { if (disabled) rec.current?.abort(); }, [disabled]);

  const toggle = useCallback(() => {
    if (rec.current) { rec.current.stop(); return; }
    const Recognition = recognitionClass();
    if (!Recognition) return;
    const r = new Recognition();
    r.lang = speechLang === 'pa' ? 'pa-IN' : 'en-IN';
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
  }, [speechLang, max]);

  return { supported, listening, error, toggle, speechLang, setSpeechLang };
}
