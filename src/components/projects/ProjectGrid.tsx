import { useState, type CSSProperties } from 'react';
import { categories, datesLabel, originLabel, origins, projects, statusLabels } from '../../data/projects';
import { projectsIntro } from '../../data/pitch';
import { skills } from '../../data/skills';
import { stackList } from '../../data/tools';
import { useView } from '../../context/ViewContext';
import { withTransition } from '../../utils/motion';
import { ProjectIcon } from './ProjectIcon';
import { ProjectModal } from './ProjectModal';

/** Projets montrés d'abord, après les projets phares. Les autres s'ouvrent à la demande ou par un filtre. */
const SHORTLIST = ['smartmaterio', 'labo-soc-wazuh', 'pentest-dvwa-metasploitable', 'analyse-risques'];
const transitionName = (id: string) => ({ '--projet': `projet-${id}` }) as CSSProperties;

export function ProjectGrid() {
  const { view, update } = useView();
  const [expanded, setExpanded] = useState(false);

  // Le filtre par cadre n'apparaît qu'une fois au moins un projet classé : pas de bouton qui mène à une liste vide.
  const hasOrigins = projects.some((p) => p.origin);
  const skill = skills.find((s) => s.id === view.skill);
  const visible = projects.filter((p) =>
    (!view.category || p.category === view.category)
    && (!view.origin || p.origin === view.origin)
    && (!skill || skill.projectIds.includes(p.id)));
  const flagships = visible.filter((p) => p.isFlagship);
  const rest = visible.filter((p) => !p.isFlagship);
  const filtered = Boolean(view.category || view.origin || skill);
  const showAll = expanded || filtered;
  const others = showAll ? rest : rest.filter((p) => SHORTLIST.includes(p.id)).sort((a, b) => SHORTLIST.indexOf(a.id) - SHORTLIST.indexOf(b.id));
  const selected = projects.find((p) => p.id === view.projectId);

  return (
    <section id="projets" aria-labelledby="projets-titre" className="wrap py-14">
      <h2 id="projets-titre" className="text-3xl sm:text-4xl">Projets</h2>
      <p className="mt-3 max-w-prose text-mist">{projectsIntro}</p>
      <div role="group" aria-label="Filtrer les projets" className="mt-6 flex flex-wrap gap-2">
        {[{ id: null, label: 'Tous' }, ...categories].map((c) => (
          <button key={c.label} type="button" aria-pressed={view.category === c.id} onClick={() => withTransition(() => update({ category: c.id }))} className={`btn ${view.category === c.id ? 'btn-main' : ''}`}>{c.label}</button>
        ))}
      </div>
      {hasOrigins && showAll && (
        <div role="group" aria-label="Filtrer par cadre du projet" className="mt-2 flex flex-wrap gap-2">
          {[{ id: null, label: 'Tous les cadres' }, ...origins].map((o) => (
            <button key={o.label} type="button" aria-pressed={view.origin === o.id} onClick={() => withTransition(() => update({ origin: o.id }))} className={`btn ${view.origin === o.id ? 'btn-main' : ''}`}>{o.label}</button>
          ))}
        </div>
      )}
      {skill && (
        <p className="mt-4 flex flex-wrap items-center gap-3">
          <span>Compétence : <strong className="text-brass">{skill.label}</strong></span>
          <button type="button" onClick={() => withTransition(() => update({ skill: null }))} className="btn min-h-9 px-3 py-1 text-sm">Retirer ce filtre</button>
        </p>
      )}
      <p role="status" className="sr-only">{visible.length} {visible.length > 1 ? 'projets affichés' : 'projet affiché'}</p>
      {visible.length === 0 && <p className="mt-8 text-mist">Aucun projet ne correspond à ces filtres.</p>}

      {flagships.length > 0 && (
        <ul className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {flagships.map((p) => (
            <li key={p.id} data-projet style={transitionName(p.id)}>
              <button type="button" onClick={() => update({ projectId: p.id })} className="group flex h-full w-full flex-col card text-left transition-colors hover:border-brass">
                <span className="flex items-center gap-4"><ProjectIcon projectId={p.id} large /><span className="min-w-0 text-2xl font-bold">{p.title}</span></span>
                <span className="mt-4 text-lg">{p.subtitle}</span>
                <span className="mt-3 text-sm text-brass">{[originLabel(p), p.status && statusLabels[p.status]].filter(Boolean).join(' · ')}</span>
                {datesLabel(p.dates) && <span className="mt-1 text-sm text-mist">{datesLabel(p.dates)}</span>}
                <span className="mt-auto flex flex-wrap gap-2 pt-5">{stackList(p.stack).map((t) => <span key={t} className="tag">{t}</span>)}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
      {others.length > 0 && (
        <ul className="mt-5 grid gap-5 md:grid-cols-2">
          {others.map((p) => (
            <li key={p.id} data-projet style={transitionName(p.id)}>
              <button type="button" onClick={() => update({ projectId: p.id })} className="group flex h-full w-full card gap-4 text-left transition-colors hover:border-brass">
                <ProjectIcon projectId={p.id} />
                <span className="min-w-0">
                  <span className="block text-lg leading-snug font-bold">{p.title}</span>
                  <span className="mt-1 block text-sm text-brass">{[originLabel(p), p.status && statusLabels[p.status]].filter(Boolean).join(' · ')}</span>
                  <span className="mt-2 block text-mist">{p.subtitle}</span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
      {!filtered && (
        <button type="button" aria-expanded={expanded} onClick={() => withTransition(() => setExpanded(!expanded))} className="btn mt-6">{expanded ? 'Réduire la liste' : `Voir les ${rest.length - others.length} autres projets`}</button>
      )}
      {selected && <ProjectModal key={selected.id} project={selected} onClose={() => update({ projectId: null })} />}
    </section>
  );
}
