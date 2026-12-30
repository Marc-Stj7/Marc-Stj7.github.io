import { Fragment, type ReactNode } from 'react';
import { classifyLink, type Block, type Inline, type ListNode } from '../../utils/markdown';
import { documentByFile } from '../../data/documents';
import { MermaidDiagram } from '../projects/MermaidDiagram';

interface Props { blocks: Block[]; projectId: string; onOpenDoc: (id: string) => void }

function Inlines({ nodes, projectId, onOpenDoc }: { nodes: Inline[]; projectId: string; onOpenDoc: (id: string) => void }): ReactNode {
  return nodes.map((n, i) => {
    switch (n.t) {
      case 'text': return <Fragment key={i}>{n.v}</Fragment>;
      case 'code': return <code key={i} className="rounded bg-deep px-1.5 py-0.5 font-mono text-[0.9em] break-words">{n.v}</code>;
      case 'strong': return <strong key={i}><Inlines nodes={n.c} projectId={projectId} onOpenDoc={onOpenDoc} /></strong>;
      case 'em': return <em key={i}><Inlines nodes={n.c} projectId={projectId} onOpenDoc={onOpenDoc} /></em>;
      case 'link': {
        const target = classifyLink(n.href);
        const label = <Inlines nodes={n.c} projectId={projectId} onOpenDoc={onOpenDoc} />;
        if (target.type === 'external') return <a key={i} href={target.url} target="_blank" rel="noopener noreferrer" className="text-brass underline underline-offset-4">{label}</a>;
        const doc = target.type === 'doc' ? documentByFile(target.file, projectId) : undefined;
        if (doc) return <button key={i} type="button" onClick={() => onOpenDoc(doc.id)} className="inline text-left text-brass underline underline-offset-4">{label}</button>;
        return <span key={i}>{label}</span>;
      }
    }
  });
}

function List({ items, ordered, projectId, onOpenDoc }: { items: ListNode[]; ordered: boolean; projectId: string; onOpenDoc: (id: string) => void }) {
  const Tag = ordered ? 'ol' : 'ul';
  return (
    <Tag className={`${ordered ? 'list-decimal' : 'list-disc'} space-y-1.5 pl-6 marker:text-mist`}>
      {items.map((item, i) => (
        <li key={i}>
          <Inlines nodes={item.c} projectId={projectId} onOpenDoc={onOpenDoc} />
          {item.children.length > 0 && <div className="mt-1.5"><List items={item.children} ordered={item.children[0]?.ordered ?? false} projectId={projectId} onOpenDoc={onOpenDoc} /></div>}
        </li>
      ))}
    </Tag>
  );
}

const HEADING_STYLE: Record<number, string> = {
  2: 'mt-12 border-t border-line pt-8 text-2xl sm:text-3xl',
  3: 'mt-8 text-xl sm:text-2xl',
  4: 'mt-6 text-lg',
};

/** Rend l'arbre Markdown en éléments React : aucun HTML brut n'est jamais injecté. */
export function MarkdownView({ blocks, projectId, onOpenDoc }: Props) {
  return (
    <div className="space-y-4 leading-relaxed [&>*:first-child]:mt-0">
      {blocks.map((b, i) => {
        switch (b.t) {
          case 'heading': {
            if (b.level === 1) return null; // le titre du document est déjà celui de la fenêtre
            const Tag = (`h${b.level + 1}`) as 'h3' | 'h4' | 'h5';
            return <Tag key={i} id={`doc-${b.id}`} className={`scroll-mt-4 ${HEADING_STYLE[b.level] ?? ''}`}><Inlines nodes={b.c} projectId={projectId} onOpenDoc={onOpenDoc} /></Tag>;
          }
          case 'p': return <p key={i} className="max-w-[70ch]"><Inlines nodes={b.c} projectId={projectId} onOpenDoc={onOpenDoc} /></p>;
          case 'quote': return <blockquote key={i} className="max-w-[70ch] border-l-4 border-brass bg-deep/60 whitespace-pre-line py-2 pl-4 text-mist"><Inlines nodes={b.c} projectId={projectId} onOpenDoc={onOpenDoc} /></blockquote>;
          case 'hr': return <hr key={i} className="border-line" />;
          case 'list': return <List key={i} items={b.items} ordered={b.ordered} projectId={projectId} onOpenDoc={onOpenDoc} />;
          case 'code':
            return b.lang === 'mermaid'
              ? <MermaidDiagram key={i} source={b.v} label="Diagramme du document" />
              : <pre key={i} tabIndex={0} aria-label="Bloc de code" className="overflow-x-auto rounded bg-deep p-4 font-mono text-sm leading-snug"><code>{b.v}</code></pre>;
          case 'table':
            return (
              <div key={i} role="region" aria-label={`Tableau ${blocks.slice(0, i).filter((x) => x.t === 'table').length + 1}, défilement horizontal possible`} tabIndex={0} className="overflow-x-auto rounded border border-line">
                <table className="w-full min-w-max border-collapse text-left text-[0.95rem]">
                  <thead className="bg-deep"><tr>{b.head.map((c, j) => <th key={j} scope="col" className="border-b border-line px-3 py-2 align-bottom"><Inlines nodes={c} projectId={projectId} onOpenDoc={onOpenDoc} /></th>)}</tr></thead>
                  <tbody>{b.rows.map((r, j) => <tr key={j} className="border-t border-line first:border-t-0">{r.map((c, k) => <td key={k} className="px-3 py-2 align-top"><Inlines nodes={c} projectId={projectId} onOpenDoc={onOpenDoc} /></td>)}</tr>)}</tbody>
                </table>
              </div>
            );
        }
      })}
    </div>
  );
}
