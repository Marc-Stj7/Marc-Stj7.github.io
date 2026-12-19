import { useEffect, useState } from 'react';
import { categories, originLabel, origins, projects } from '../../data/projects';
import { stackLabels } from '../../data/tools';
import { readView, writeView, type ProjectView } from '../../utils/projectUrl';
import { ProjectModal } from './ProjectModal';

export function ProjectGrid() {
  const [view, setView] = useState<ProjectView>(() => readView(window.location.search));

  useEffect(() => {
    const sync = () => setView(readView(window.location.search));
    window.addEventListener('popstate', sync);
    return () => window.removeEventListener('popstate', sync);
  }, []);

  function update(change: Partial<ProjectView>) {
    const next = { ...view, ...change };
    const { pathname, search, hash } = window.location;
    window.history.replaceState(null, '', pathname + writeView(search, next) + hash);
    setView(next);
  }

  // Le filtre par cadre n'apparaît qu'une fois au moins un projet classé : pas de bouton qui mène à une liste vide.
  const hasOrigins = projects.some((p) => p.origin);
  const visible = projects.filter((p) => (!view.category || p.category === view.category) && (!view.origin || p.origin === view.origin));
  const flagships = visible.filter((p) => p.isFlagship);
  const others = visible.filter((p) => !p.isFlagship);
  const selected = projects.find((p) => p.id === view.projectId);

  return (
    <section id="projets" aria-labelledby="projets-titre" className="wrap py-16">
      <h2 id="projets-titre" className="text-3xl sm:text-4xl">Projets</h2>
      <div role="group" aria-label="Filtrer les projets" className="mt-6 flex flex-wrap gap-2">
        {[{ id: null, label: 'Tous' }, ...categories].map((c) => (
          <button key={c.label} type="button" aria-pressed={view.category === c.id} onClick={() => update({ category: c.id })} className={`btn ${view.category === c.id ? 'btn-main' : ''}`}>{c.label}</button>
        ))}
      </div>
      {hasOrigins && (
        <div role="group" aria-label="Filtrer par cadre du projet" className="mt-2 flex flex-wrap gap-2">
          {[{ id: null, label: 'Tous les cadres' }, ...origins].map((o) => (
            <button key={o.label} type="button" aria-pressed={view.origin === o.id} onClick={() => update({ origin: o.id })} className={`btn ${view.origin === o.id ? 'btn-main' : ''}`}>{o.label}</button>
          ))}
        </div>
      )}
      <p role="status" className="sr-only">{visible.length} {visible.length > 1 ? 'projets affichés' : 'projet affiché'}</p>
      {visible.length === 0 && <p className="mt-8 text-mist">Aucun projet ne correspond à ces filtres.</p>}

      {flagships.length > 0 && (
        <ul className="mt-8 grid gap-5 md:grid-cols-2">
          {flagships.map((p) => (
            <li key={p.id}>
              <button type="button" onClick={() => update({ projectId: p.id })} className="flex h-full w-full flex-col rounded-lg border border-line bg-deep p-6 text-left hover:border-brass sm:p-8">
                <span className="text-2xl font-bold sm:text-3xl">{p.title}</span>
                <span className="mt-3 text-lg">{p.subtitle}</span>
                {originLabel(p) && <span className="mt-2 text-brass">{originLabel(p)}</span>}
                <span className="mt-6 text-mist">{stackLabels(p.stack)}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
      {others.length > 0 && (
        <ul className="mt-8 divide-y divide-line border-y border-line">
          {others.map((p) => (
            <li key={p.id}>
              <button type="button" onClick={() => update({ projectId: p.id })} className="grid w-full gap-x-6 py-4 text-left hover:bg-deep md:grid-cols-[18rem_1fr_auto] md:px-3">
                <span><span className="text-lg font-bold">{p.title}</span>{originLabel(p) && <span className="block text-brass">{originLabel(p)}</span>}</span>
                <span>{p.subtitle}</span>
                <span className="text-mist">{stackLabels(p.stack)}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
      {selected && <ProjectModal key={selected.id} project={selected} onClose={() => update({ projectId: null })} />}
    </section>
  );
}
