import { ArrowLeft, Code, Database, PencilRuler, ShieldCheck } from 'lucide-react';
import { phases } from '../../data/pipeline';
import { drawShiftLeft } from '../../utils/motion';

const ICONS = [PencilRuler, Database, Code, ShieldCheck];

/** Quatre étapes, et la sécurité présente dans chacune : la flèche part du contrôle et remonte à la conception (shift left). */
export function EngineeringPipeline() {
  return (
    <section id="pipeline" aria-labelledby="pipeline-titre" className="wrap py-14">
      <h2 id="pipeline-titre" className="text-3xl sm:text-4xl">Ma méthode, de la spécification au contrôle</h2>
      <p className="mt-3 max-w-prose text-mist"><strong className="text-paper">Security by design :</strong> la sécurité n’attend pas la dernière étape. Elle commence dès la conception, c’est le « shift left ».</p>
      <div aria-hidden="true" className="mt-8 hidden items-center gap-3 text-sm font-bold text-brass lg:flex">
        <ArrowLeft size={20} className="-mr-4 shrink-0" />
        <span ref={drawShiftLeft} className="h-0.5 flex-1 origin-right bg-linear-to-r from-brass to-azure" />
        <span>Shift left</span>
      </div>
      <ol className="mt-6 grid gap-4 sm:grid-cols-2 lg:mt-4 lg:grid-cols-4">
        {phases.map((phase, i) => {
          const Icon = ICONS[i] ?? ShieldCheck;
          const last = i === phases.length - 1;
          return (
            <li key={phase.title} className={`card flex flex-col ${last ? 'border-brass' : ''}`}>
              <div className="flex items-center gap-3">
                <Icon aria-hidden="true" size={24} className="shrink-0 text-azure" />
                <h3 className="text-xl"><span className="text-brass">{i + 1}.</span> {phase.title}</h3>
              </div>
              <p className="mt-3">{phase.summary}</p>
              <ul aria-label="Livrables et pratiques" className="mt-4 mb-5 flex flex-wrap gap-2">
                {phase.outputs.map((o) => <li key={o} className="tag">{o}</li>)}
              </ul>
              <p className="mt-auto flex gap-2 border-t border-line pt-4 text-sm">
                <ShieldCheck aria-hidden="true" size={18} className="mt-0.5 shrink-0 text-valid" />
                <span><span className="sr-only">Sécurité : </span>{phase.security}</span>
              </p>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
