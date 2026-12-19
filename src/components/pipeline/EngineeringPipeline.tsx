import { phases } from '../../data/pipeline';

export function EngineeringPipeline() {
  return (
    <section id="pipeline" aria-labelledby="pipeline-titre" className="wrap py-16">
      <h2 id="pipeline-titre" className="text-3xl sm:text-4xl">Ma méthode, de la spécification au contrôle</h2>
      <ol className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
        {phases.map((phase, i) => (
          <li key={phase.title} className="border-t-2 border-brass pt-4">
            <h3 className="text-xl"><span className="text-brass">{i + 1}.</span> {phase.title}</h3>
            <p className="mt-2">{phase.summary}</p>
            <p className="mt-3 text-mist">{phase.outputs.join(', ')}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
