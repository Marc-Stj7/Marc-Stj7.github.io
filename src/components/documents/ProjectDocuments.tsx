import { FileText } from 'lucide-react';
import { useView } from '../../context/ViewContext';
import { documentGroups, documentsOf } from '../../data/documents';
import type { Project } from '../../types';
import { Dialog } from '../ui/Dialog';

/** Dossier d'un projet : ses documents rangés par thème, à lire sur place. */
export function ProjectDocuments({ project }: { project: Project }) {
  const { update } = useView();
  const docs = documentsOf(project.id);
  return (
    <Dialog title={`Dossier ${project.title}`} closeLabel="Fermer le dossier" onClose={() => update({ folderId: null })} wide>
      <p className="mt-1 max-w-prose text-mist">{project.subtitle}</p>
      {documentGroups.map((g) => {
        const items = docs.filter((d) => g.kinds.includes(d.kind));
        return items.length > 0 && (
          <section key={g.label} className="mt-7">
            <h3 className="text-xl">{g.label}</h3>
            <ul className="mt-3 grid gap-3 md:grid-cols-2">
              {items.map((d) => (
                <li key={d.id}>
                  <button type="button" onClick={() => update({ docId: d.id })} aria-label={`Visualiser : ${d.title}`} className="flex h-full w-full card gap-3 p-4 text-left transition-colors hover:border-brass">
                    <FileText aria-hidden="true" size={20} className="mt-1 shrink-0 text-azure" />
                    <span><span className="block leading-snug font-bold">{d.title}</span><span className="mt-1 block text-sm text-mist">{d.summary}</span></span>
                  </button>
                </li>
              ))}
            </ul>
          </section>
        );
      })}
      <button type="button" onClick={() => update({ folderId: null, projectId: project.id })} className="btn mt-8">Voir la fiche du projet</button>
    </Dialog>
  );
}
