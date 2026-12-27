'use client';

import { useI18n, type Key } from '@/common/i18n/i18n';
import type { AiDraft } from '../model/types';

const STAGES: Record<string, Key> = {
  intake: 'aiStageIntake', context: 'aiStageContext', research: 'aiStageResearch', weather: 'aiStageWeather',
  critique: 'aiStageCritique', facts: 'aiStageFacts', safety: 'aiStageSafety', final: 'aiStageFinal',
  send: 'aiStageSend',
};
const STEP_STATUS = {
  done: { key: 'aiStepDone', chip: '' }, failed: { key: 'aiStepFailed', chip: 'chip-overdue' },
  skipped: { key: 'aiStepSkipped', chip: 'chip-skipped' },
} as const;
const KINDS = {
  booklet: 'aiSourceBooklet', web: 'aiSourceWeb', weather: 'aiSourceWeather', records: 'aiSourceRecords',
  catalogue: 'aiSourceCatalogue', bulletin: 'navBulletin',
} as const;

/** A stage's name for the expert; a stage this app does not know shows its code. */
export function useStageName() {
  const { t } = useI18n();
  return (stage: string) => (Object.hasOwn(STAGES, stage) ? t(STAGES[stage]) : stage);
}

/** "How the AI got here": the steps in order, then the sources. The step texts are the server's English. */
export function AiTrail({ draft }: { draft: AiDraft | null | undefined }) {
  const { t } = useI18n();
  const stageName = useStageName();
  const steps = draft?.steps ?? [];
  const sources = draft?.sources ?? [];
  if (!steps.length && !sources.length) return null;

  return (
    <details className="ai-trail">
      <summary>{t('aiTrail')}</summary>
      <ol>
        {steps.map((step, i) => {
          const status = STEP_STATUS[step.status];
          const line = (
            <>
              <strong>{stageName(step.stage)}</strong>
              <span className={`chip ${status?.chip ?? ''}`}>{status ? t(status.key) : step.status}</span>
              {step.summary}
            </>
          );
          return (
            <li key={`${i}-${step.stage}`} className="ai-step">
              {step.detail ? (
                <details>
                  <summary>{line}</summary>
                  {/* Focusable, so that the keyboard can scroll a long one. */}
                  <div className="ai-detail" tabIndex={0}>{step.detail}</div>
                </details>
              ) : <div className="ai-step-line">{line}</div>}
            </li>
          );
        })}
      </ol>
      {sources.length > 0 && (
        <>
          <p className="eyebrow">{t('aiSources')}</p>
          <ul className="ai-sources">
            {sources.map((source, i) => (
              <li key={i}>
                <span className="muted">{KINDS[source.kind] ? t(KINDS[source.kind]) : source.kind}:</span>{' '}
                {/* Only web addresses become links: the address comes from pages the AI read. The bulletin's link is
                    this app's own page, in a new tab so that an answer being typed stays. */}
                {source.kind === 'web' && source.url && /^https?:\/\//i.test(source.url)
                  ? <a href={source.url} target="_blank" rel="noopener noreferrer">{source.title || source.url}</a>
                  : source.kind === 'bulletin'
                    ? <a href="/bulletins" target="_blank" rel="noopener">{source.title || t('blTitle')}</a>
                    : source.title}
                {source.page && ` · ${t('aiPage', { page: source.page })}`}
              </li>
            ))}
          </ul>
        </>
      )}
    </details>
  );
}
