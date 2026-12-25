'use client';

import { useState } from 'react';
import { ApiError } from '@/common/api/client';
import { copyEdition, listEditions } from '@/features/admin/api/adminApi';
import type { EditionSummary } from '@/features/admin/model/types';
import { cap, type EditionTools, StatusBadge } from './EditionReview';
import { editionName } from '@/features/crop-cycle-editions/model/editionName';

const message = (e: unknown) => (e instanceof ApiError ? e.message : String(e));

/** The crop's draft, if it has one: one that can be edited first, then one Claude is writing, then a failed one. */
const draftOf = (editions: EditionSummary[], cropCode: string) => {
  const rank = (e: EditionSummary) => (e.draftingState === 'failed' ? 2 : e.draftingState === 'running' ? 1 : 0);
  return editions.filter((e) => e.cropCode === cropCode && e.status === 'draft').sort((a, b) => rank(a) - rank(b))[0];
};

/** Copies the live edition under today's date as its season, numbered if the crop already has that one. */
async function startUpdate(live: EditionSummary) {
  const today = `Updated ${new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}`;
  for (let n = 1; ; n++) {
    try {
      return await copyEdition({ cropCode: live.cropCode, season: n === 1 ? today : `${today} (${n})`, title: live.title ?? '' });
    } catch (e) {
      const taken = e instanceof ApiError && e.status === 409 && e.message.includes('already has an edition');
      if (!taken || n === 5) throw e;
    }
  }
}

const day = (iso: string) => new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
const STATUS = { live: 'Live', draft: 'Draft', retired: 'Retired' };

/**
 * One tile per crop that has a live edition. Update makes a draft copy of the live edition and opens it; a crop that
 * already has a draft shows Continue update and opens that one instead, so there is never a second. History lists the
 * crop's other versions, with the live one, to open.
 */
export function CropTiles({ editions, loadError, refresh, open }: EditionTools) {
  const [busy, setBusy] = useState<string>();
  const [error, setError] = useState<string>();
  const [expanded, setExpanded] = useState<string>();
  const update = async (live: EditionSummary) => {
    setBusy(live.cropCode);
    setError(undefined);
    try {
      // Someone else may have started one since the page loaded.
      const draft = draftOf(await listEditions(), live.cropCode);
      const id = draft ? draft.id : (await startUpdate(live)).edition.id;
      refresh();
      open(id);
    } catch (e) {
      setError(message(e));
    } finally {
      setBusy(undefined);
    }
  };
  const live = editions?.filter((e) => e.status === 'live').sort((a, b) => a.cropCode.localeCompare(b.cropCode));

  if (!live) return loadError ? <p className="error" role="alert">{loadError}</p> : <p className="muted">Loading…</p>;
  return (
    <section className="stack">
      {(error ?? loadError) && <p className="error" role="alert">{error ?? loadError}</p>}
      <div className="crop-tiles">
        {live.map((e) => {
          const draft = draftOf(editions!, e.cropCode);
          const versions = [e, ...editions!.filter((v) => v.cropCode === e.cropCode && v.id !== e.id && v.id !== draft?.id)];
          const name = cap(e.cropCode);
          const shown = expanded === e.cropCode;
          return (
            <div key={e.id} className="card crop-tile">
              <strong className="crop-tile-name">{name}</strong>
              <small className="muted">
                {e.liveSince && <span className="block">Live since {day(e.liveSince)}</span>}
                {e.cropRecords} {e.cropRecords === 1 ? "farmer's crop record" : "farmers' crop records"}
              </small>
              {draft && (
                <span>
                  {draft.draftingState === 'running' || draft.draftingState === 'failed'
                    ? <StatusBadge edition={draft} />
                    : <span className="badge badge-due">Update in progress</span>}
                </span>
              )}
              {versions.length > 0 && (
                <>
                  <button type="button" className="link small crop-tile-history" aria-expanded={shown}
                          aria-label={`History of ${name}, ${versions.length} versions`}
                          onClick={() => setExpanded(shown ? undefined : e.cropCode)}>
                    History ({versions.length}) <span aria-hidden>{shown ? '▴' : '▾'}</span>
                  </button>
                  {shown && (
                    <ul className="crop-tile-versions">
                      {versions.map((v) => (
                        <li key={v.id}>
                          <button type="button" onClick={() => open(v.id)}>
                            <span>{editionName(v.season) || v.title}</span>
                            <small className="muted">{STATUS[v.status]} · {day(v.liveSince ?? v.createdAt)}</small>
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </>
              )}
              <button type="button" className="btn crop-tile-update" disabled={!!busy}
                      aria-label={`${draft ? 'Continue update of' : 'Update'} ${name}`}
                      onClick={() => (draft ? open(draft.id) : update(e))}>
                {busy === e.cropCode ? 'Copying…' : draft ? 'Continue update' : 'Update'}
              </button>
            </div>
          );
        })}
      </div>
    </section>
  );
}
