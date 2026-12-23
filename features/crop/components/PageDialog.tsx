'use client';

import { type ReactNode, useEffect, useRef } from 'react';
import { useI18n } from '@/common/i18n/i18n';

/**
 * A form over the page, opened from a button. Escape or ✕ shuts it; the backdrop does not, so nothing typed is lost.
 * `onClose` runs once it has shut, however that happened.
 */
export function PageDialog({ title, onClose, children, wide = false, header }: {
  title: string; onClose: () => void; children: ReactNode;
  /** A larger box, for reading rather than filling in. */
  wide?: boolean;
  /** Kept in view at the top while only the content below it scrolls. */
  header?: ReactNode;
}) {
  const { t } = useI18n();
  const box = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = box.current;
    if (d && !d.open) d.showModal();
  }, []);
  return (
    <dialog ref={box} className={['ask-dialog', wide && 'wide', header != null && 'split'].filter(Boolean).join(' ')} aria-label={title}
            onClose={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <button type="button" className="btn ghost ask-dialog-close" onClick={() => box.current?.close()}
              aria-label={t('closeLabel')}>✕</button>
      {header == null ? children : (
        <>
          <div className="ask-dialog-head">{header}</div>
          <div className="ask-dialog-body">{children}</div>
        </>
      )}
    </dialog>
  );
}
