import { Bot, Code, Send, ShieldCheck, Users, Workflow } from 'lucide-react';
import { useView } from '../../context/ViewContext';
import { offers } from '../../data/pitch';
import { profile } from '../../data/profile';
import { projects } from '../../data/projects';

const ICONS = [Code, ShieldCheck, Workflow];
const linkedin = profile.links.find((l) => l.label === 'LinkedIn');

/** Conclusion de la page : ce que l'auteur apporte, avec une preuve pour chaque point, puis comment le joindre. */
export function WorkTogether() {
  const { update } = useView();
  return (
    <section id="contact" aria-labelledby="contact-titre" className="wrap py-14">
      <h2 id="contact-titre" className="text-3xl sm:text-4xl">Travaillons ensemble</h2>
      {profile.principle && <p className="mt-3 text-xl text-brass">{profile.principle}</p>}
      <ul className="mt-8 grid gap-4 md:grid-cols-3">
        {offers.map((o, i) => {
          const Icon = ICONS[i] ?? Code;
          return (
            <li key={o.title} className="card flex flex-col">
              <h3 className="flex items-center gap-3 text-xl"><Icon aria-hidden="true" size={24} className="shrink-0 text-azure" />{o.title}</h3>
              <p className="mt-3 mb-4">{o.text}</p>
              <button type="button" onClick={() => update({ projectId: o.projectId })} className="mt-auto self-start text-left text-sm text-brass underline underline-offset-4">Voir la preuve : {projects.find((p) => p.id === o.projectId)?.title}</button>
            </li>
          );
        })}
      </ul>
      <div className="mt-4 grid gap-4 md:grid-cols-2">
        <p className="card flex gap-3 text-mist"><Bot aria-hidden="true" size={24} className="shrink-0 text-azure" />{profile.aiApproach}</p>
        <p className="card flex gap-3 text-mist"><Users aria-hidden="true" size={24} className="shrink-0 text-azure" />{profile.openness}</p>
      </div>
      <div className="card mt-4 flex flex-wrap items-center justify-between gap-4 border-brass">
        <p className="text-xl"><strong>Un stage, un poste ou une mission ?</strong> Parlons de votre besoin.</p>
        {linkedin && <a href={linkedin.url} rel="noreferrer" className="btn btn-main"><Send aria-hidden="true" size={18} className="mr-2" />Me contacter sur LinkedIn</a>}
      </div>
      <p className="mt-6 text-mist italic">{profile.motto}</p>
    </section>
  );
}
