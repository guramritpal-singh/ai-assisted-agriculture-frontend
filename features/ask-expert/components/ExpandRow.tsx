'use client';

import { useId, type ReactNode } from 'react';
import { useI18n } from '@/common/i18n/i18n';

/**
 * One compact row of a list that opens in place. The list decides which row is open. The whole head takes a click,
 * but the button is the control for keyboard and screen readers (its click bubbles up to the head).
 */
export function ExpandRow({ open, onToggle, photoUrl, openLabel, header, summary, children }: {
  open: boolean; onToggle: () => void; photoUrl: string | null; openLabel: string;
  header: ReactNode; summary: ReactNode; children: ReactNode;
}) {
  const { t } = useI18n();
  const id = useId();
  return (
    <li className="card expand-row">
      <div className="expand-head" onClick={onToggle}>
        {photoUrl && !open && <img className="expand-thumb" src={photoUrl} alt="" loading="lazy" />}
        <div id={`${id}-head`} className="expand-summary">
          {header}
          {!open && summary}
        </div>
        <button type="button" className={open ? 'btn ghost' : 'btn'} aria-expanded={open}
                aria-controls={open ? `${id}-body` : undefined} aria-describedby={`${id}-head`}>
          {open ? t('closeLabel') : openLabel}
        </button>
      </div>
      {open && (
        <div id={`${id}-body`} className="review expand-body">
          {photoUrl && <img src={photoUrl} alt="" />}
          <div className="stack">{children}</div>
        </div>
      )}
    </li>
  );
}
