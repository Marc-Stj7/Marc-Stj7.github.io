import { ArrowRight, Lock } from 'lucide-react';
import { useView } from '../../context/ViewContext';
import { documentGroups, documentsOf } from '../../data/documents';
import { deliverableLabels, projects } from '../../data/projects';
import { ProjectIcon } from '../projects/ProjectIcon';
import { ProjectDocuments } from './ProjectDocuments';

const readable = projects.filter((p) => documentsOf(p.id).length > 0);
/** Documents rédigés mais non publiés : la carte le dit et mène à la fiche, qui en donne la raison. */
const unpublished = projects.filter((p) => documentsOf(p.id).length === 0 && p.deliverables.length > 0);

const countLabel = (n: number): string => (n > 1 ? `${n} documents` : '1 document');

/** Une carte par projet ; elle ouvre le dossier de ses documents. */
export function DocumentsSection() {
  const { view, update } = useView();
  const folder = readable.find((p) => p.id === view.folderId);
  return (
    <section id="documents" aria-labelledby="documents-titre" className="wrap py-14">
      <h2 id="documents-titre" className="text-3xl sm:text-4xl">Documents</h2>
      <p className="mt-3 max-w-prose text-mist">Choisissez un projet pour ouvrir son dossier. Tout se lit ici, sans téléchargement.</p>
      <ul className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {readable.map((p) => {
          const docs = documentsOf(p.id);
          return (
            <li key={p.id}>
              <button type="button" onClick={() => update({ folderId: p.id })} aria-label={`Ouvrir le dossier ${p.title} (${countLabel(docs.length)})`} className="flex h-full w-full card flex-col text-left transition-colors hover:border-brass">
                <span className="flex items-center gap-4"><ProjectIcon projectId={p.id} /><span className="text-2xl font-bold">{p.title}</span></span>
                <span className="mt-4 mb-5 block">{p.subtitle}</span>
                <span className="mt-auto flex flex-wrap gap-2">
                  {documentGroups.map((g) => ({ label: g.label, n: docs.filter((d) => g.kinds.includes(d.kind)).length })).filter((g) => g.n > 0).map((g) => <span key={g.label} className="tag">{g.label} : {g.n}</span>)}
                </span>
                <span className="mt-5 flex items-center gap-2 border-t border-line pt-4 font-bold text-brass">{docs.length > 1 ? `Lire les ${countLabel(docs.length)}` : 'Lire le document'}<ArrowRight aria-hidden="true" size={18} /></span>
              </button>
            </li>
          );
        })}
      </ul>
      {unpublished.length > 0 && (
        <>
          <h3 className="mt-10 text-xl">Rédigés, mais non publiés</h3>
          <ul className="mt-4 grid gap-4 md:grid-cols-2">
            {unpublished.map((p) => (
              <li key={p.id}>
                <button type="button" onClick={() => update({ projectId: p.id })} aria-label={`Voir la fiche ${p.title}`} className="flex h-full w-full card gap-3 p-4 text-left transition-colors hover:border-brass">
                  <Lock aria-hidden="true" size={20} className="mt-1 shrink-0 text-mist" />
                  <span><span className="block font-bold">{p.title}</span><span className="block text-sm text-mist">{p.deliverables.map((d) => deliverableLabels[d]).join(', ')}</span></span>
                </button>
              </li>
            ))}
          </ul>
        </>
      )}
      {folder && <ProjectDocuments project={folder} />}
    </section>
  );
}
