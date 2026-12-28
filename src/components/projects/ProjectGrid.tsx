import { categories, datesLabel, originLabel, origins, projects, statusLabels } from '../../data/projects';
import { illustrations } from '../../data/illustrations';
import { skills } from '../../data/skills';
import { stackLabels } from '../../data/tools';
import { useView } from '../../context/ViewContext';
import { revealProject, withTransition } from '../../utils/motion';
import { ProjectIcon } from './ProjectIcon';
import { ProjectModal } from './ProjectModal';

export function ProjectGrid() {
  const { view, update } = useView();

  // Le filtre par cadre n'apparaît qu'une fois au moins un projet classé : pas de bouton qui mène à une liste vide.
  const hasOrigins = projects.some((p) => p.origin);
  const skill = skills.find((s) => s.id === view.skill);
  const visible = projects.filter((p) =>
    (!view.category || p.category === view.category)
    && (!view.origin || p.origin === view.origin)
    && (!skill || skill.projectIds.includes(p.id)));
  const flagships = visible.filter((p) => p.isFlagship);
  const others = visible.filter((p) => !p.isFlagship);
  const selected = projects.find((p) => p.id === view.projectId);

  return (
    <section id="projets" aria-labelledby="projets-titre" className="wrap py-16">
      <h2 id="projets-titre" className="text-3xl sm:text-4xl">Projets</h2>
      <div role="group" aria-label="Filtrer les projets" className="mt-6 flex flex-wrap gap-2">
        {[{ id: null, label: 'Tous' }, ...categories].map((c) => (
          <button key={c.label} type="button" aria-pressed={view.category === c.id} onClick={() => withTransition(() => update({ category: c.id }))} className={`btn ${view.category === c.id ? 'btn-main' : ''}`}>{c.label}</button>
        ))}
      </div>
      {hasOrigins && (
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
        <ul className="mt-8 grid gap-5 md:grid-cols-2">
          {flagships.map((p) => (
            <li key={p.id} ref={revealProject} style={{ viewTransitionName: `projet-${p.id}` }}>
              <button type="button" onClick={() => update({ projectId: p.id })} className="group flex h-full w-full flex-col rounded-lg border border-line bg-deep p-6 text-left transition-[border-color,transform] hover:border-brass motion-safe:hover:-translate-y-0.5 sm:p-8">
                <img src={illustrations[p.category]} alt="" width={640} height={240} loading="lazy" decoding="async" className="mb-6 aspect-[8/3] w-full rounded border border-line object-cover" />
                <span className="flex items-center gap-4"><ProjectIcon projectId={p.id} large /><span className="min-w-0 text-2xl font-bold sm:text-3xl">{p.title}</span></span>
                <span className="mt-3 text-lg">{p.subtitle}</span>
                {originLabel(p) && <span className="mt-2 text-brass">{originLabel(p)}</span>}
                {datesLabel(p.dates) && <span className="mt-1 text-mist">{datesLabel(p.dates)}</span>}
                {p.status && <span className="mt-1 text-valid">{statusLabels[p.status]}</span>}
                <span className="mt-6 text-mist">{stackLabels(p.stack)}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
      {others.length > 0 && (
        <ul className="mt-8 divide-y divide-line border-y border-line">
          {others.map((p) => (
            <li key={p.id} ref={revealProject} style={{ viewTransitionName: `projet-${p.id}` }}>
              <button type="button" onClick={() => update({ projectId: p.id })} className="group grid w-full grid-cols-[auto_1fr] gap-x-4 gap-y-1 py-4 text-left transition-colors hover:bg-deep md:grid-cols-[auto_17rem_1fr_13rem] md:gap-x-6 md:px-3">
                <ProjectIcon projectId={p.id} />
                <span><span className="text-lg font-bold">{p.title}</span>{originLabel(p) && <span className="block text-brass">{originLabel(p)}</span>}{datesLabel(p.dates) && <span className="block text-sm text-mist">{datesLabel(p.dates)}</span>}{p.status && <span className="block text-sm text-valid">{statusLabels[p.status]}</span>}</span>
                <span className="col-start-2 md:col-start-auto">{p.subtitle}</span>
                <span className="col-start-2 text-mist md:col-start-auto">{stackLabels(p.stack)}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
      {selected && <ProjectModal key={selected.id} project={selected} onClose={() => update({ projectId: null })} />}
    </section>
  );
}
