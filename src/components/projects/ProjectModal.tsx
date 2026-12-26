import { FileText } from 'lucide-react';
import type { ReactNode } from 'react';
import { useView } from '../../context/ViewContext';
import { documentsStatus } from '../../data/documents';
import { illustrations } from '../../data/illustrations';
import { scrollToProjects } from '../../utils/scroll';
import { aiRoleLabels, datesLabel, deliverableLabels, originLabel, statusLabels } from '../../data/projects';
import { screenshotsOf } from '../../data/screenshots';
import { skillsOf } from '../../data/skills';
import { stackLabels } from '../../data/tools';
import type { Project } from '../../types';
import { Dialog } from '../ui/Dialog';
import { MermaidDiagram } from './MermaidDiagram';

const TODO = <p className="text-mist">À compléter</p>;

function Block({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mt-7">
      <h3 className="mb-2 text-lg">{title}</h3>
      {children}
    </section>
  );
}

export function ProjectModal({ project, onClose }: { project: Project; onClose: () => void }) {
  const { update } = useView();
  const skillList = skillsOf(project.id);
  const { docs, reason } = documentsStatus(project);
  const captures = screenshotsOf(project.id);
  const proofs = [...project.deliverables.map((d) => deliverableLabels[d]), ...project.securityNotes];

  return (
    <Dialog title={project.title} closeLabel="Fermer la fiche" onClose={onClose}>
        <img src={illustrations[project.category]} alt="" width={640} height={240} decoding="async" className="mt-4 aspect-[8/3] w-full rounded border border-line object-cover" />
        <p className="mt-4 text-lg">{project.subtitle}</p>
        <dl className="mt-4 grid gap-x-6 gap-y-1 sm:grid-cols-[auto_1fr]">
          <dt className="text-mist">Technologies</dt><dd>{stackLabels(project.stack)}</dd>
          <dt className="text-mist">Cadre</dt><dd>{originLabel(project) ?? 'À compléter'}</dd>
          <dt className="text-mist">Dates</dt><dd>{datesLabel(project.dates) ?? 'À compléter'}</dd>
          <dt className="text-mist">Avancement</dt><dd>{project.status ? statusLabels[project.status] : 'À compléter'}</dd>
          <dt className="text-mist">Rôle de l’IA</dt><dd>{project.aiRole ? aiRoleLabels[project.aiRole] : 'À compléter'}</dd>
        </dl>
        {skillList.length > 0 && (
          <Block title="Compétences démontrées">
            <ul className="flex flex-wrap gap-2">
              {skillList.map((s) => (
                <li key={s.id}><button type="button" onClick={() => { update({ skill: s.id, projectId: null }); scrollToProjects(); }} className="min-h-9 rounded border border-line px-3 text-sm transition-colors hover:border-brass">{s.label}</button></li>
              ))}
            </ul>
            <p className="mt-2 text-sm text-mist">Choisir une compétence affiche tous les projets qui la prouvent.</p>
          </Block>
        )}
        {captures.length > 0 && (
          <Block title="Captures">
            <ul className="grid gap-4 sm:grid-cols-2">
              {captures.map((c) => (
                <li key={c.file}>
                  <figure>
                    <a href={c.src} target="_blank" rel="noopener" aria-label={`Ouvrir en grand : ${c.caption}`} className="relative block overflow-hidden rounded border border-line transition-colors hover:border-brass">
                      <img src={c.src} alt={c.alt} width={c.width} height={c.height} loading="lazy" decoding="async" className="h-auto w-full" />
                      {c.placeholder && <span className="absolute right-2 top-2 rounded bg-brass px-2 py-0.5 text-xs font-bold text-deep">Image de test</span>}
                    </a>
                    <figcaption className="mt-2 text-sm text-mist">{c.caption}</figcaption>
                  </figure>
                </li>
              ))}
            </ul>
          </Block>
        )}
        <Block title="Problème"><p className="max-w-prose">{project.problem}</p></Block>
        <Block title="Architecture">
          {project.mermaidDiagram ? <MermaidDiagram source={project.mermaidDiagram} label={`Architecture : ${project.title}`} /> : TODO}
        </Block>
        <Block title="Décisions techniques">
          {project.decisions.length ? (
            <dl className="space-y-3">{project.decisions.map((d) => <div key={d.choice}><dt className="font-bold">{d.choice}</dt><dd>{d.reason}</dd></div>)}</dl>
          ) : TODO}
        </Block>
        {project.codeSnippet && (
          <Block title={project.codeSnippet.filename}>
            <pre tabIndex={0} aria-label={`Extrait de ${project.codeSnippet.filename}`} className="overflow-x-auto rounded bg-deep p-4 font-mono text-sm"><code>{project.codeSnippet.code}</code></pre>
          </Block>
        )}
        <Block title="Livrables et sécurité">
          {proofs.length ? <ul className="list-disc space-y-1 pl-5">{proofs.map((p) => <li key={p}>{p}</li>)}</ul> : TODO}
        </Block>
        <Block title="Documents">
          {docs.length === 0 ? <p className="max-w-prose text-mist">{reason}</p> : (
            <ul className="grid gap-2 sm:grid-cols-2">
              {docs.map((d) => (
                <li key={d.id}><button type="button" onClick={() => update({ docId: d.id })} className="btn w-full justify-start text-left"><FileText aria-hidden="true" size={18} className="mr-2 shrink-0" /><span>Visualiser : {d.title}</span></button></li>
              ))}
            </ul>
          )}
        </Block>
        {project.repoUrl && <a href={project.repoUrl} className="btn btn-main mt-8">Voir le dépôt</a>}
    </Dialog>
  );
}
