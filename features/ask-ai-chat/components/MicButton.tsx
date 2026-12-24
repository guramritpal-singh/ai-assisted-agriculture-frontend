'use client';

import { useI18n } from '@/common/i18n/i18n';
import type { SpeechInput } from './useSpeechInput';

/**
 * Press to speak the question instead of typing it; press again to stop. Hidden where the browser cannot listen.
 * Beside it, the language the farmer will speak: one press switches between Punjabi and English.
 */
export function MicButton({ speech, className, disabled }: { speech: SpeechInput; className: string; disabled?: boolean }) {
  const { t } = useI18n();
  if (!speech.supported) return null;
  const label = speech.listening ? t('micStop') : t('micStart');
  const other = speech.speechLang === 'pa' ? 'en' : 'pa';
  // Each language is written in its own script, so a farmer can find theirs whatever the app is set to.
  const langLabel = t('micLanguage', { lang: LANG_NAMES[speech.speechLang], other: LANG_NAMES[other] });
  return (
    <>
    <button type="button" className="mic-lang" onClick={() => speech.setSpeechLang(other)} disabled={speech.listening}
            aria-label={langLabel} title={langLabel}>
      {LANG_NAMES[speech.speechLang]}
    </button>
    <button type="button" className={`${className} mic-btn${speech.listening ? ' listening' : ''}`}
            onClick={speech.toggle} disabled={disabled && !speech.listening}
            aria-pressed={speech.listening} aria-label={label} title={label}>
      {speech.listening ? (
        <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden fill="currentColor"><rect x="6" y="6" width="12" height="12" rx="2" /></svg>
      ) : (
        <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden fill="none" stroke="currentColor" strokeWidth="2"
             strokeLinecap="round" strokeLinejoin="round">
          <rect x="9" y="3" width="6" height="11" rx="3" /><path d="M5 11a7 7 0 0 0 14 0 M12 18v3" />
        </svg>
      )}
    </button>
    </>
  );
}

const LANG_NAMES = { pa: 'ਪੰਜਾਬੀ', en: 'English' } as const;

/** The line under the box: listening, or why the mic did not work. */
export function MicStatus({ speech, className }: { speech: SpeechInput; className: string }) {
  const { t } = useI18n();
  if (speech.listening) return <p className={className} role="status">{t('micListening')}</p>;
  if (speech.error) return <p className={`${className} mic-error`} role="alert">{t(speech.error === 'denied' ? 'micDenied' : 'micFailed')}</p>;
  return null;
}
