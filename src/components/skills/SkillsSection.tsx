import { Code, Database, FileText, Heart, Infinity as InfinityIcon, Languages, Scale, ShieldCheck, SquareTerminal, type LucideIcon } from 'lucide-react';
import { interests } from '../../data/interests';
import { languages } from '../../data/languages';
import { skillDomainLabels, skills } from '../../data/skills';
import { useView } from '../../context/ViewContext';
import type { SkillDomain } from '../../types';
import { scrollToProjects } from '../../utils/scroll';

const DOMAIN_ICONS: Record<SkillDomain, LucideIcon> = {
  backend: Database, security: ShieldCheck, devops: InfinityIcon, systems: SquareTerminal, frontend: Code, governance: Scale, method: FileText,
};

function CardTitle({ icon: Icon, children }: { icon: LucideIcon; children: string }) {
  return <h3 className="flex items-center gap-3 text-xl"><Icon aria-hidden="true" size={24} className="shrink-0 text-azure" />{children}</h3>;
}

export function SkillsSection() {
  const { view, update } = useView();
  const domains = (Object.keys(skillDomainLabels) as SkillDomain[]).filter((d) => skills.some((s) => s.domain === d));

  return (
    <section id="competences" aria-labelledby="competences-titre" className="wrap py-14">
      <h2 id="competences-titre" className="text-3xl sm:text-4xl">Compétences</h2>
      <p className="mt-3 max-w-prose text-mist">Chaque compétence est prouvée par au moins un projet. Choisissez-en une pour les voir.</p>
      <div className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {domains.map((domain) => (
          <div key={domain} className="card">
            <CardTitle icon={DOMAIN_ICONS[domain]}>{skillDomainLabels[domain]}</CardTitle>
            <ul className="mt-3 space-y-2">
              {skills.filter((s) => s.domain === domain).map((s) => {
                const active = view.skill === s.id;
                return (
                  <li key={s.id}>
                    <button type="button" aria-pressed={active} onClick={() => { update({ skill: active ? null : s.id, projectId: null }); if (!active) scrollToProjects(); }} className={`text-left underline-offset-4 hover:text-brass hover:underline ${active ? 'text-brass underline' : ''}`}>{s.label}</button>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
        {languages.length > 0 && (
          <div className="card">
            <CardTitle icon={Languages}>Langues</CardTitle>
            <ul className="mt-3 space-y-2">
              {languages.map((l) => <li key={l.id}><span>{l.label}</span>{l.level && <span className="text-mist"> : {l.level}</span>}</li>)}
            </ul>
          </div>
        )}
        {interests.length > 0 && (
          <div className="card">
            <CardTitle icon={Heart}>Centres d’intérêt</CardTitle>
            <ul className="mt-3 space-y-2">
              {interests.map((i) => <li key={i.id}>{i.label}</li>)}
            </ul>
          </div>
        )}
      </div>
    </section>
  );
}
