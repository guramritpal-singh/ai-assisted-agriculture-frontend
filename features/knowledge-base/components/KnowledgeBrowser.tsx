'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ApiError } from '@/common/api/client';
import type { DocumentOutline, SearchHit, SectionOutline, SectionText } from '@/features/admin/model/types';
import { knowledgeOutline, searchKnowledge, sectionText } from '../api/knowledgeBaseApi';
import { HelpTip } from '@/features/help/components/HelpTip';

/**
 * The knowledge base as the uploaded PDFs were split into it, for experts (/knowledge) and admins (/admin/knowledge).
 * Each upload is a tree of its headings (crop › part › topic); opening a section shows its text as stored. The address
 * keeps the open upload and section (?doc=…&section=…). Search above the tree finds the passages that answer a question.
 * The server answers 404 when the document library is off.
 */
/** A heading in the tree: the sections directly under it, and the headings below it. */
type Node = { name: string; key: string; sections: SectionOutline[]; children: Node[] };

export function KnowledgeBrowser({ basePath }: { basePath: '/knowledge' | '/admin/knowledge' }) {
  const [docs, setDocs] = useState<DocumentOutline[]>();
  const [error, setError] = useState<string>();
  const [notSetUp, setNotSetUp] = useState(false);
  const [crop, setCrop] = useState('');
  const [query, setQuery] = useState('');
  const [openDoc, setOpenDoc] = useState<string>();
  const [selected, setSelected] = useState<string>();
  // A section opened from a search result, shown in a dialog over the page.
  const [popup, setPopup] = useState<string>();
  // The right column shows either the search results or the open section, the one last asked for.
  const [view, setView] = useState<'search' | 'section'>('section');

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    setOpenDoc(params.get('doc') ?? undefined);
    setSelected(params.get('section') ?? undefined);
    knowledgeOutline().then(setDocs).catch((e) => {
      if (e instanceof ApiError && e.status === 404) setNotSetUp(true);
      else setError(e instanceof ApiError ? e.message : String(e));
    });
  }, []);

  const open = useCallback((section: SectionOutline) => {
    setView('section');
    setSelected(section.id);
    setOpenDoc(section.jobId);
    window.history.replaceState(null, '', `${basePath}?doc=${section.jobId}&section=${section.id}`);
  }, [basePath]);

  const crops = useMemo(() => {
    const seen = new Set<string>();
    docs?.forEach((d) => d.sections.forEach((s) => s.crop && seen.add(s.crop)));
    return [...seen];
  }, [docs]);

  const filtering = crop !== '' || query.trim() !== '';
  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    return (docs ?? []).map((d) => ({
      doc: d,
      sections: d.sections.filter((s) => (!crop || s.crop === crop) && (!q || s.path.join(' › ').toLowerCase().includes(q))),
    }));
  }, [docs, crop, query]);

  // Every section in reading order, for Previous and Next.
  const all = useMemo(() => docs?.flatMap((d) => d.sections) ?? [], [docs]);

  if (notSetUp) {
    return (
      <p className="notice">
        The document library is not set up on this server. Set <code>agri.docs.db-url</code> (Postgres with pgvector)
        and an embeddings service, then restart the backend.
      </p>
    );
  }
  if (error) return <p className="error" role="alert">{error}</p>;
  if (!docs) return <p className="muted">Loading…</p>;
  if (docs.every((d) => d.sections.length === 0)) {
    return <p className="muted">No sections yet. Upload a PDF on the Uploads page; its sections show here once it has been split.</p>;
  }

  const openById = (sectionId: string) => {
    if (all.some((s) => s.id === sectionId)) setPopup(sectionId);
  };

  return (
    <div className="kb">
      <aside className="kb-tree card stack" aria-label="Sections">
        <div className="row">
          <select value={crop} onChange={(e) => setCrop(e.target.value)} aria-label="Crop">
            <option value="">All crops</option>
            {crops.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
          <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Find a heading"
                 aria-label="Find a heading" />
          <HelpTip id="admin-knowledge" />
        </div>
        {shown.map(({ doc, sections }) => (doc.sections.length === 0 || (filtering && sections.length === 0)) ? null : (
          <details key={doc.id} className="kb-doc" open={filtering || openDoc === doc.id || docs.length === 1}>
            <summary>
              <strong>{doc.title}</strong>
              <small className="muted"> · {doc.sectionCount} sections · {doc.chunkCount} passages</small>
            </summary>
            <ul className="kb-list">
              {tree(sections).map((n) => (
                <TreeNode key={n.key} node={n} depth={0} expand={filtering} selected={selected} onOpen={open} />
              ))}
            </ul>
          </details>
        ))}
        {filtering && shown.every((s) => s.sections.length === 0) && <p className="muted">No heading matches.</p>}
      </aside>
      {/* Beside the sections: the search, then the text of the open section. */}
      <div className="stack kb-main">
        <SearchPanel crops={crops} onOpen={openById} showResults={view === 'search'} onSearched={() => setView('search')} />
        {view === 'section' && selected && (
          <section className="kb-text"><SectionPane id={selected} all={all} onOpen={open} /></section>
        )}
      </div>
      {popup && <SectionDialog id={popup} all={all} onOpen={(sec) => setPopup(sec.id)} onClose={() => setPopup(undefined)} />}
    </div>
  );
}

/**
 * Asks the knowledge base a question and lists the passages found, best first, with why each was found: by meaning
 * (its place and similarity) and by words (its place). Only uploads ticked "In search" are searched.
 */
function SearchPanel({ crops, onOpen, showResults, onSearched }: {
  crops: string[]; onOpen: (sectionId: string) => void; showResults: boolean; onSearched: () => void;
}) {
  const [question, setQuestion] = useState('');
  const [crop, setCrop] = useState('');
  const [hits, setHits] = useState<SearchHit[]>();
  const [asked, setAsked] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!question.trim()) return;
    setBusy(true);
    setError(undefined);
    try {
      setHits(await searchKnowledge(question.trim(), crop));
      setAsked(question.trim());
      onSearched();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : String(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="card stack kb-search">
      <form className="row" onSubmit={submit}>
        <input type="search" value={question} onChange={(e) => setQuestion(e.target.value)} maxLength={1000}
               placeholder="Ask a question, e.g. Which herbicide controls gulli danda in wheat?" aria-label="Question" />
        <select value={crop} onChange={(e) => setCrop(e.target.value)} aria-label="Crop for search">
          <option value="">Any crop</option>
          {crops.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
        <button className="btn" disabled={busy}>{busy ? 'Searching…' : 'Search'}</button>
        <HelpTip id="admin-kb-search" />
      </form>
      {error && <p className="error" role="alert">{error}</p>}
      {showResults && hits && hits.length === 0 && <p className="muted">Nothing found for “{asked}”.</p>}
      {showResults && hits && hits.length > 0 && (
        <ol className="kb-hits">
          {hits.map((h) => (
            <li key={h.chunkId}>
              <button type="button" className="kb-link kb-hit-path" onClick={() => onOpen(h.sectionId)}>{h.path || 'Introduction'}</button>
              <small className="muted">
                {' '}{h.documentTitle} · {h.pageLabel ? `p. ${h.pageLabel}` : `PDF p. ${h.pageFrom}`}
              </small>
              <p className="kb-hit-text">{excerpt(h)}</p>
              <p className="kb-why muted">
                {h.vectorRank ? <span>meaning #{h.vectorRank} ({h.similarity?.toFixed(2)})</span> : <span>not found by meaning</span>}
                {' · '}
                {h.keywordRank ? <span>words #{h.keywordRank}</span> : <span>no matching words</span>}
              </p>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}

/** The passage without its first line (the path, shown above it), cut to about 400 characters. */
function excerpt(h: SearchHit) {
  const body = h.text.startsWith(h.path) ? h.text.slice(h.path.length).trim() : h.text;
  return body.length > 400 ? body.slice(0, 400).replace(/\s+\S*$/, '') + ' …' : body;
}

/** Builds the heading tree of one upload's sections; a section without headings (before the first) is "Introduction". */
function tree(sections: SectionOutline[]): Node[] {
  const root: Node = { name: '', key: '', sections: [], children: [] };
  for (const s of sections) {
    let node = root;
    for (const name of s.path.length ? s.path : ['Introduction']) {
      let child = node.children.find((c) => c.name === name);
      if (!child) {
        child = { name, key: `${node.key}/${name}`, sections: [], children: [] };
        node.children.push(child);
      }
      node = child;
    }
    node.sections.push(s);
  }
  return root.children;
}

const subtree = (n: Node): SectionOutline[] => [...n.sections, ...n.children.flatMap(subtree)];

function TreeNode({ node, depth, expand, selected, onOpen }: {
  node: Node; depth: number; expand: boolean; selected?: string; onOpen: (s: SectionOutline) => void;
}) {
  const inside = subtree(node);
  const holdsSelected = inside.some((s) => s.id === selected);
  if (node.children.length === 0) {
    return <li><SectionLinks name={node.name} sections={node.sections} selected={selected} onOpen={onOpen} /></li>;
  }
  return (
    <li>
      <details open={expand || depth === 0 || holdsSelected}>
        <summary>{node.name} <small className="muted">{pages(inside)}</small></summary>
        <ul className="kb-list">
          {node.sections.length > 0 && (
            <li><SectionLinks name="Introduction" sections={node.sections} selected={selected} onOpen={onOpen} /></li>
          )}
          {node.children.map((c) => (
            <TreeNode key={c.key} node={c} depth={depth + 1} expand={expand} selected={selected} onOpen={onOpen} />
          ))}
        </ul>
      </details>
    </li>
  );
}

/** A heading's own sections: one link, and "part 2", "part 3"… when a long section was cut in parts. */
function SectionLinks({ name, sections, selected, onOpen }: {
  name: string; sections: SectionOutline[]; selected?: string; onOpen: (s: SectionOutline) => void;
}) {
  return (
    <span className="kb-item">
      <button type="button" className="kb-link" aria-current={sections[0].id === selected || undefined}
              onClick={() => onOpen(sections[0])}>
        {name}
      </button>
      {sections.slice(1).map((s, i) => (
        <button key={s.id} type="button" className="kb-link kb-part" aria-current={s.id === selected || undefined}
                onClick={() => onOpen(s)}>
          part {i + 2}
        </button>
      ))}
      <small className="muted">{pages(sections)}</small>
      {sections.some((s) => !s.embedded) && <span className="chip chip-job-queued">not stored yet</span>}
    </span>
  );
}

/** "p. 12–14" from the page numbers printed in the book, or "PDF p. 3–4" when the pages show none. */
function pages(sections: SectionOutline[]) {
  if (sections.length === 0) return '';
  const first = sections[0];
  const last = sections[sections.length - 1];
  const from = first.pageLabelFrom;
  const to = last.pageLabelTo ?? last.pageLabelFrom;
  if (from) return to && to !== from ? `p. ${from}–${to}` : `p. ${from}`;
  return last.pageTo !== first.pageFrom ? `PDF p. ${first.pageFrom}–${last.pageTo}` : `PDF p. ${first.pageFrom}`;
}

/** A section in a large dialog over the page, scrolling on its own; Escape, the backdrop or Close shuts it. */
function SectionDialog({ id, all, onOpen, onClose }: {
  id: string; all: SectionOutline[]; onOpen: (s: SectionOutline) => void; onClose: () => void;
}) {
  const box = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = box.current;
    if (d && !d.open) d.showModal();
  }, []);
  return (
    <dialog ref={box} className="kb-dialog" onClose={onClose}
            onClick={(e) => { if (e.target === box.current) box.current?.close(); }}>
      <button type="button" className="btn ghost kb-dialog-close" onClick={() => box.current?.close()} aria-label="Close">
        ✕
      </button>
      <SectionPane id={id} all={all} onOpen={onOpen} />
    </dialog>
  );
}

function SectionPane({ id, all, onOpen }: { id: string; all: SectionOutline[]; onOpen: (s: SectionOutline) => void }) {
  const [section, setSection] = useState<SectionText>();
  const [error, setError] = useState<string>();
  const text = useRef<HTMLDivElement>(null);
  // A newly opened section starts at its top.
  useEffect(() => { text.current?.scrollTo({ top: 0 }); }, [section?.id]);

  useEffect(() => {
    let current = true;
    setError(undefined);
    sectionText(id).then((s) => { if (current) setSection(s); })
      .catch((e) => { if (current) setError(e instanceof ApiError ? e.message : String(e)); });
    return () => { current = false; };
  }, [id]);

  const at = all.findIndex((s) => s.id === id);
  const prev = at > 0 && all[at - 1].jobId === all[at].jobId ? all[at - 1] : undefined;
  const next = at >= 0 && at < all.length - 1 && all[at + 1].jobId === all[at].jobId ? all[at + 1] : undefined;

  if (error) return <p className="error" role="alert">{error}</p>;
  if (!section || section.id !== id) return <p className="muted card">Loading…</p>;
  const outline = all[at];
  return (
    <article className="card stack kb-section">
      <p className="eyebrow">{section.documentTitle}</p>
      <h2>{section.path.length ? section.path.join(' › ') : 'Introduction'}</h2>
      <p className="muted kb-meta">
        {outline ? pages([outline]) : ''}
        {section.pageLabelFrom && section.pageLabelFrom !== String(section.pageFrom)
          && ` (PDF page${section.pageTo > section.pageFrom ? `s ${section.pageFrom}–${section.pageTo}` : ` ${section.pageFrom}`})`}
        {' · '}section {section.seq}
        {' · '}{section.embedded ? `${section.chunkCount} passage${section.chunkCount === 1 ? '' : 's'} stored` : 'not stored yet'}
        {section.crop && <> · crop <strong>{section.crop}</strong></>}
      </p>
      <div className="kb-content" ref={text}>{section.content}</div>
      <div className="row between kb-section-nav">
        {prev ? <button type="button" className="btn ghost" onClick={() => onOpen(prev)}>← {last(prev)}</button> : <span />}
        {next && <button type="button" className="btn ghost" onClick={() => onOpen(next)}>{last(next)} →</button>}
      </div>
    </article>
  );
}

const last = (s: SectionOutline) => s.path[s.path.length - 1] ?? 'Introduction';
