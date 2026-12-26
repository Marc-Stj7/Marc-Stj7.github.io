import { profile } from '../../data/profile';

export function Manifesto() {
  return (
    <section id="manifeste" aria-labelledby="manifeste-titre" className="wrap py-16">
      <h2 id="manifeste-titre" className="max-w-3xl text-3xl sm:text-4xl">{profile.motto}</h2>
      {profile.principle && <p className="mt-3 text-xl text-brass">Principe de gouvernance : {profile.principle}</p>}
      <div className="mt-8 grid gap-10 lg:grid-cols-2">
        <div className="max-w-prose space-y-4">
          <p>{profile.aiApproach}</p>
          <p>{profile.openness}</p>
        </div>
        <ul className="divide-y divide-line border-y border-line">
          {profile.corePillars.map((p) => <li key={p} className="py-3">{p}</li>)}
        </ul>
      </div>
    </section>
  );
}
