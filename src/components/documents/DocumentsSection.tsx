import { ChevronDown, FileText } from 'lucide-react';
import { useState } from 'react';
import { useView } from '../../context/ViewContext';
import { documentKindLabels, documentsStatus } from '../../data/documents';
import { categories, originLabel, projects } from '../../data/projects';
import { ProjectIcon } from '../projects/ProjectIcon';

/** Cartographie des projets : un clic révèle les documents lisibles, ou la raison de leur absence. */
export function DocumentsSection() {
  const { update } = useView();
  const [openId, setOpenId] = useState<string | null>(null);
  const withDocs = projects.filter((p) => documentsStatus(p).docs.length > 0).length;

  return (
    <section id="documents" aria-labelledby="documents-titre" className="wrap py-16">
      <h2 id="documents-titre" className="text-3xl sm:text-4xl">Documents</h2>
      <p className="mt-3 max-w-prose text-mist">Tous les projets réalisés. Choisissez-en un pour voir les documents qui se lisent ici, sans téléchargement, ou la raison pour laquelle il n’y en a pas. Pour le moment, {withDocs} projet{withDocs > 1 ? 's' : ''} sur {projects.length} {withDocs > 1 ? 'ont' : 'a'} des documents lisibles.</p>

      <div className="mt-8 space-y-10">
        {categories.map((c) => {
          const list = projects.filter((p) => p.category === c.id);
          if (list.length === 0) return null;
          return (
            <div key={c.id}>
              <h3 className="border-b border-line pb-2 text-xl">{c.label}</h3>
              <ul className="divide-y divide-line">
                {list.map((p) => {
                  const { docs, reason } = documentsStatus(p);
                  const open = openId === p.id;
                  const panelId = `documents-${p.id}`;
                  return (
                    <li key={p.id}>
                      <button type="button" aria-expanded={open} aria-controls={panelId} onClick={() => setOpenId(open ? null : p.id)} className="group flex min-h-14 w-full items-center gap-4 py-3 text-left transition-colors hover:bg-deep md:px-3">
                        <ProjectIcon projectId={p.id} />
                        <span className="min-w-0 flex-1">
                          <span className="block text-lg font-bold">{p.title}</span>
                          {originLabel(p) && <span className="block text-sm text-brass">{originLabel(p)}</span>}
                        </span>
                        <span className={`shrink-0 text-sm ${docs.length > 0 ? 'text-valid' : 'text-mist'}`}>{docs.length > 0 ? `${docs.length} document${docs.length > 1 ? 's' : ''}` : 'Aucun document'}</span>
                        <ChevronDown aria-hidden="true" size={20} className={`shrink-0 transition-transform motion-reduce:transition-none ${open ? 'rotate-180' : ''}`} />
                      </button>
                      {open && (
                        <div id={panelId} className="pb-5 md:px-3">
                          {docs.length > 0 ? (
                            <ul className="grid gap-3 md:grid-cols-2">
                              {docs.map((d) => (
                                <li key={d.id} className="flex flex-col rounded-lg border border-line bg-deep p-4">
                                  <p className="text-sm text-brass">{documentKindLabels[d.kind]}</p>
                                  <p className="mt-1 text-lg font-bold">{d.title}</p>
                                  <p className="mt-1 text-mist">{d.summary}</p>
                                  <button type="button" onClick={() => update({ docId: d.id })} aria-label={`Visualiser : ${d.title}`} className="btn mt-4 self-start"><FileText aria-hidden="true" size={18} className="mr-2" />Visualiser</button>
                                </li>
                              ))}
                            </ul>
                          ) : (
                            <p className="max-w-prose rounded border border-line bg-deep p-4 text-mist">{reason}</p>
                          )}
                          <button type="button" onClick={() => update({ projectId: p.id })} className="mt-4 text-brass underline underline-offset-4">Ouvrir la fiche du projet</button>
                        </div>
                      )}
                    </li>
                  );
                })}
              </ul>
            </div>
          );
        })}
      </div>
    </section>
  );
}
