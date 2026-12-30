import { useEffect, useMemo, useState } from 'react';
import { documentKindLabels } from '../../data/documents';
import type { DocumentEntry } from '../../types';
import { headingsOf, parseMarkdown, type Block } from '../../utils/markdown';
import { Dialog } from '../ui/Dialog';
import { MarkdownView } from './MarkdownView';

type State = { status: 'loading' } | { status: 'failed' } | { status: 'ready'; blocks: Block[] };

interface Props { doc: DocumentEntry; onClose: () => void; onOpenDoc: (id: string) => void }

export default function DocumentViewer({ doc, onClose, onOpenDoc }: Props) {
  const [state, setState] = useState<State>({ status: 'loading' });

  useEffect(() => {
    let active = true;
    doc.load().then(
      (text) => { if (active) setState({ status: 'ready', blocks: parseMarkdown(text) }); },
      () => { if (active) setState({ status: 'failed' }); },
    );
    return () => { active = false; };
  }, [doc]);

  const toc = useMemo(() => (state.status === 'ready' ? headingsOf(state.blocks) : []), [state]);

  return (
    <Dialog title={doc.title} closeLabel="Fermer le document" onClose={onClose} wide>
      <p className="mt-1 text-brass">{documentKindLabels[doc.kind]}</p>
      <p className="mt-1 max-w-prose text-mist">{doc.summary}</p>
      {state.status === 'loading' && <p role="status" className="mt-8 text-mist">Chargement du document…</p>}
      {state.status === 'failed' && <p role="alert" className="mt-8 text-seal">Ce document n’a pas pu être chargé. Rechargez la page.</p>}
      {state.status === 'ready' && (
        <div className="mt-8 grid gap-8 lg:grid-cols-[13rem_minmax(0,1fr)]">
          {toc.length > 0 && (
            <nav aria-label="Sommaire du document" className="lg:sticky lg:top-2 lg:max-h-[75dvh] lg:self-start lg:overflow-y-auto">
              <p className="mb-2 font-bold">Sommaire</p>
              <ul className="space-y-1 border-l border-line">
                {toc.map((h) => (
                  <li key={h.id}>
                    <button type="button" onClick={() => document.getElementById(`doc-${h.id}`)?.scrollIntoView({ block: 'start' })} className={`min-h-9 w-full py-1 pr-2 text-left text-[0.95rem] text-mist hover:text-paper ${h.level === 3 ? 'pl-6' : 'pl-3'}`}>{h.text}</button>
                  </li>
                ))}
              </ul>
            </nav>
          )}
          <div className="min-w-0"><MarkdownView blocks={state.blocks} projectId={doc.projectId} onOpenDoc={onOpenDoc} /></div>
        </div>
      )}
    </Dialog>
  );
}
