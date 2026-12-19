import { interests } from '../../data/interests';
import { languages } from '../../data/languages';
import { projects } from '../../data/projects';
import { skillDomainLabels, skills } from '../../data/skills';
import { useView } from '../../context/ViewContext';
import type { SkillDomain } from '../../types';
import { scrollToProjects } from '../../utils/scroll';

export function SkillsSection() {
  const { view, update } = useView();
  const domains = (Object.keys(skillDomainLabels) as SkillDomain[]).filter((d) => skills.some((s) => s.domain === d));

  return (
    <section id="competences" aria-labelledby="competences-titre" className="wrap py-16">
      <h2 id="competences-titre" className="text-3xl sm:text-4xl">Compétences</h2>
      <p className="mt-3 max-w-prose text-mist">Chaque compétence renvoie aux projets qui la prouvent. Choisissez-en une pour filtrer la liste des projets, ou ouvrez directement un projet.</p>
      <div className="mt-8 grid gap-x-10 gap-y-10 md:grid-cols-2 lg:grid-cols-3">
        {domains.map((domain) => (
          <div key={domain}>
            <h3 className="border-b border-line pb-2 text-xl">{skillDomainLabels[domain]}</h3>
            <ul className="mt-4 space-y-5">
              {skills.filter((s) => s.domain === domain).map((s) => {
                const active = view.skill === s.id;
                return (
                  <li key={s.id}>
                    <button type="button" aria-pressed={active} onClick={() => { update({ skill: active ? null : s.id, projectId: null }); if (!active) scrollToProjects(); }} className={`text-left font-bold underline-offset-4 hover:underline ${active ? 'text-brass underline' : ''}`}>{s.label}</button>
                    <ul className="mt-2 flex flex-wrap gap-2" aria-label={`Projets pour : ${s.label}`}>
                      {s.projectIds.map((id) => (
                        <li key={id}><button type="button" onClick={() => update({ projectId: id })} className="min-h-9 rounded border border-line px-2.5 text-sm text-mist transition-colors hover:border-brass hover:text-paper">{projects.find((p) => p.id === id)?.title ?? id}</button></li>
                      ))}
                    </ul>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
        {languages.length > 0 && (
          <div>
            <h3 className="border-b border-line pb-2 text-xl">Langues</h3>
            <ul className="mt-4 space-y-2">
              {languages.map((l) => <li key={l.id}><span className="font-bold">{l.label}</span>{l.level && <span className="text-mist"> : {l.level}</span>}</li>)}
            </ul>
          </div>
        )}
        {interests.length > 0 && (
          <div>
            <h3 className="border-b border-line pb-2 text-xl">Centres d’intérêt</h3>
            <ul className="mt-4 space-y-2">
              {interests.map((i) => <li key={i.id} className="font-bold">{i.label}</li>)}
            </ul>
          </div>
        )}
      </div>
    </section>
  );
}
