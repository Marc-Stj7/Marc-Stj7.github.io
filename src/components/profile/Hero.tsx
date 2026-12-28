import { profile } from '../../data/profile';
import { Terminal } from '../terminal/Terminal';

const linkedin = profile.links.find((l) => l.label === 'LinkedIn');

export function Hero({ primary }: { primary?: { label: string; url: string } }) {
  return (
    <section aria-labelledby="titre" className="wrap py-12 lg:py-16">
      <h1 id="titre" className="text-[clamp(2rem,5vw,3.5rem)] tracking-tight">{profile.role}</h1>
      <div className="mt-8 grid items-start gap-10 lg:grid-cols-[5fr_6fr]">
        <div className="min-w-0">
          <p className="text-xl"><span className="font-bold">{profile.name}</span>, {profile.status.toLowerCase()}</p>
          <p className="mt-2 text-xl font-bold text-brass">{profile.seeking}</p>
          <ul className="mt-2 text-mist">{profile.education.map((e) => <li key={e}>{e}</li>)}</ul>
          <ul className="mt-6 space-y-1 text-xl">
            {profile.domains.map((d) => <li key={d}>{d}</li>)}
          </ul>
          <p className="mt-4 text-mist">{profile.location}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            {primary && <a href={primary.url} className="btn btn-main">{primary.label}</a>}
            {linkedin && <a href={linkedin.url} rel="noreferrer" className="btn">Me contacter sur LinkedIn</a>}
            <a href="#manifeste" className="btn">Lire le manifeste IA</a>
          </div>
        </div>
        <Terminal />
      </div>
    </section>
  );
}
