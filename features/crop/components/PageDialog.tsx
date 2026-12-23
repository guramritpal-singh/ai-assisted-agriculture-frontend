'use client';

import { type ReactNode, useEffect, useRef } from 'react';
import { useI18n } from '@/common/i18n/i18n';

/**
 * A form over the page, opened from a button. Escape or ✕ shuts it; the backdrop does not, so nothing typed is lost.
 * `onClose` runs once it has shut, however that happened.
 */
export function PageDialog({ title, onClose, children, wide = false }: {
  title: string; onClose: () => void; children: ReactNode;
  /** A larger box, for reading rather than filling in. */
  wide?: boolean;
}) {
  const { t } = useI18n();
  const box = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = box.current;
    if (d && !d.open) d.showModal();
  }, []);
  return (
    <dialog ref={box} className={wide ? 'ask-dialog wide' : 'ask-dialog'} aria-label={title}
            onClose={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <button type="button" className="btn ghost ask-dialog-close" onClick={() => box.current?.close()}
              aria-label={t('closeLabel')}>✕</button>
      {children}
    </dialog>
  );
}
