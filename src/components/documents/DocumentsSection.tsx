import { FileText } from 'lucide-react';
import { documentKindLabels, documents } from '../../data/documents';
import { projects } from '../../data/projects';
import { useView } from '../../context/ViewContext';

export function DocumentsSection() {
  const { update } = useView();
  if (documents.length === 0) return null;
  return (
    <section id="documents" aria-labelledby="documents-titre" className="wrap py-16">
      <h2 id="documents-titre" className="text-3xl sm:text-4xl">Documents</h2>
      <p className="mt-3 max-w-prose text-mist">Les documents d’ingénierie de ce site se lisent ici, sans téléchargement : cahier des charges, architecture, sécurité et tests.</p>
      <ul className="mt-8 grid gap-4 md:grid-cols-2">
        {documents.map((d) => (
          <li key={d.id} className="flex flex-col rounded-lg border border-line bg-deep p-5 transition-colors hover:border-brass">
            <p className="text-brass">{documentKindLabels[d.kind]}</p>
            <h3 className="mt-1 text-xl">{d.title}</h3>
            <p className="mt-2 max-w-prose text-mist">{d.summary}</p>
            {d.projectId && <p className="mt-2 text-sm text-mist">Projet : {projects.find((p) => p.id === d.projectId)?.title}</p>}
            <button type="button" onClick={() => update({ docId: d.id })} aria-label={`Visualiser : ${d.title}`} className="btn mt-5 self-start"><FileText aria-hidden="true" size={18} className="mr-2" />Visualiser</button>
          </li>
        ))}
      </ul>
    </section>
  );
}
