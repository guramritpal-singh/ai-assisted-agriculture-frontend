'use client';

import { useCallback, useEffect, useState } from 'react';
import { useI18n } from '@/common/i18n/i18n';
import { disablePush, enablePush, onPushChange, pushState, pushSupport, type PushState, type PushSupport } from '../push';

const DISMISSED = 'push-prompt-dismissed';

function usePush() {
  // Known only in the browser, so nothing is drawn until then.
  const [support, setSupport] = useState<PushSupport>();
  const [state, setState] = useState<PushState>();
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let current = true;
    const read = () => {
      setSupport(pushSupport());
      pushState().then((s) => { if (current) setState(s); }).catch(() => { if (current) setState('off'); });
    };
    read();
    const stop = onPushChange(read);
    // The permission may have been changed in the browser's settings meanwhile.
    document.addEventListener('visibilitychange', read);
    return () => { current = false; stop(); document.removeEventListener('visibilitychange', read); };
  }, []);

  const run = useCallback((action: () => Promise<void>) => {
    setBusy(true);
    setFailed(false);
    action().catch(() => setFailed(true)).finally(() => setBusy(false));
  }, []);

  return {
    support, state, busy, failed,
    turnOn: () => run(enablePush),
    turnOff: () => run(disablePush),
  };
}

/** "Notifications on this device", at the top of the notifications page. */
export function PushControl() {
  const { t } = useI18n();
  const { support, state, busy, failed, turnOn, turnOff } = usePush();
  if (!support || !state || state === 'unavailable') return null;

  return (
    <div className="card notif-push">
      <div className="row between">
        <h2>{t('pushTitle')}</h2>
        {support === 'supported' && state === 'off'
          && <button type="button" className="btn" disabled={busy} onClick={turnOn}>{t('pushTurnOn')}</button>}
        {support === 'supported' && state === 'on' && (
          <span className="notif-push-on">
            <strong>{t('pushOn')}</strong>
            <button type="button" className="link" disabled={busy} onClick={turnOff}>{t('pushTurnOff')}</button>
          </span>
        )}
      </div>
      {support === 'unsupported' && <p className="muted">{t('pushUnsupported')}</p>}
      {support === 'ios-needs-home-screen' && <p className="muted">{t('pushIos')}</p>}
      {support === 'supported' && state === 'denied' && <p className="muted">{t('pushDenied')}</p>}
      {failed && <p className="error" role="alert">{t('pushFailed')}</p>}
    </div>
  );
}

/** One line in the bell's panel while this device could have notifications and does not; can be closed for good. */
export function PushPrompt() {
  const { t } = useI18n();
  const { support, state, busy, failed, turnOn } = usePush();
  const [dismissed, setDismissed] = useState(() => {
    try { return localStorage.getItem(DISMISSED) === '1'; } catch { return false; }
  });
  if (dismissed || support !== 'supported' || state !== 'off') return null;

  const dismiss = () => {
    setDismissed(true);
    try { localStorage.setItem(DISMISSED, '1'); } catch { /* shown again next time */ }
  };
  return (
    <div className="notif-prompt">
      <span role={failed ? 'alert' : undefined}>{t(failed ? 'pushFailed' : 'pushTitle')}</span>
      <button type="button" className="link" disabled={busy} onClick={turnOn}>{t('pushTurnOn')}</button>
      <button type="button" className="notif-prompt-close" aria-label={t('closeLabel')} onClick={dismiss}>×</button>
    </div>
  );
}
