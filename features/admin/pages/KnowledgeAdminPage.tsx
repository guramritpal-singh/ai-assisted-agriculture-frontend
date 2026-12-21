'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { ApiError } from '@/common/api/client';
import type { DocumentOutline, SectionOutline, SectionText } from '../model/types';
import { knowledgeOutline, sectionText } from '../api/adminApi';
import { AdminGate } from '../components/AdminGate';

/**
 * Admin: the knowledge base as the uploaded PDFs were split into it. Each upload is a tree of its headings
 * (crop › part › topic); opening a section shows its text as stored, so a wrong split is easy to spot. The address
 * keeps the open upload and section (?doc=…&section=…), so a section can be linked to.
 */
export default function KnowledgeAdminPage() {
  return <AdminGate title="Knowledge base" wide><Knowledge /></AdminGate>;
}

/** A heading in the tree: the sections directly under it, and the headings below it. */
type Node = { name: string; key: string; sections: SectionOutline[]; children: Node[] };

function Knowledge() {
  const [docs, setDocs] = useState<DocumentOutline[]>();
  const [error, setError] = useState<string>();
  const [crop, setCrop] = useState('');
  const [query, setQuery] = useState('');
  const [openDoc, setOpenDoc] = useState<string>();
  const [selected, setSelected] = useState<string>();

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    setOpenDoc(params.get('doc') ?? undefined);
    setSelected(params.get('section') ?? undefined);
    knowledgeOutline().then(setDocs).catch((e) => setError(e instanceof ApiError ? e.message : String(e)));
  }, []);

  const open = useCallback((section: SectionOutline) => {
    setSelected(section.id);
    setOpenDoc(section.jobId);
    window.history.replaceState(null, '', `?doc=${section.jobId}&section=${section.id}`);
  }, []);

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

  if (error) return <p className="error" role="alert">{error}</p>;
  if (!docs) return <p className="muted">Loading…</p>;
  if (docs.every((d) => d.sections.length === 0)) {
    return <p className="muted">No sections yet. Upload a PDF on the Uploads page; its sections show here once it has been split.</p>;
  }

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
      <section className="kb-text">
        {selected ? <SectionPane id={selected} all={all} onOpen={open} />
          : <p className="muted card">Open a section on the left to read its text as it was stored.</p>}
      </section>
    </div>
  );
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

function SectionPane({ id, all, onOpen }: { id: string; all: SectionOutline[]; onOpen: (s: SectionOutline) => void }) {
  const [section, setSection] = useState<SectionText>();
  const [error, setError] = useState<string>();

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
    <article className="card stack">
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
      <div className="kb-content">{section.content}</div>
      <div className="row between">
        {prev ? <button type="button" className="btn ghost" onClick={() => onOpen(prev)}>← {last(prev)}</button> : <span />}
        {next && <button type="button" className="btn ghost" onClick={() => onOpen(next)}>{last(next)} →</button>}
      </div>
    </article>
  );
}

const last = (s: SectionOutline) => s.path[s.path.length - 1] ?? 'Introduction';
