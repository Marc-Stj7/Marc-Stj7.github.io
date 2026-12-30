import { BadgeCheck, GraduationCap, MapPin } from 'lucide-react';
import { tagline } from '../../data/pitch';
import { profile } from '../../data/profile';
import { Terminal } from '../terminal/Terminal';
import { SecurityOrbit } from './SecurityOrbit';

const linkedin = profile.links.find((l) => l.label === 'LinkedIn');
const certificate = profile.links.find((l) => l.label.startsWith('Vérifier la certification'));

export function Hero({ primary }: { primary?: { label: string; url: string } }) {
  return (
    <section aria-labelledby="titre" className="wrap py-10 lg:py-14">
      <div className="grid items-start gap-10 lg:grid-cols-[7fr_5fr] lg:gap-14">
        <div className="min-w-0">
          <h1 id="titre" className="text-[clamp(2rem,5vw,3.5rem)] tracking-tight">{profile.role}</h1>
          <p className="mt-4 text-xl text-mist sm:text-2xl">{tagline}</p>
          <p className="mt-6 text-xl"><span className="font-bold">{profile.name}</span>, {profile.status.toLowerCase()}</p>
          <p className="mt-2 text-xl font-bold text-brass">{profile.seeking}</p>
          <ul className="mt-6 space-y-2">
            {profile.education.map((e) => {
              const certified = e.startsWith('Certification');
              const Icon = certified ? BadgeCheck : GraduationCap;
              return (
                <li key={e} className="flex gap-3">
                  <Icon aria-hidden="true" size={20} className={`mt-1 shrink-0 ${certified ? 'text-valid' : 'text-azure'}`} />
                  <span>{e}{certified && certificate && <> <a href={certificate.url} rel="noreferrer" aria-label={certificate.label} className="whitespace-nowrap text-brass underline underline-offset-4">Vérifier</a></>}</span>
                </li>
              );
            })}
            <li className="flex gap-3"><MapPin aria-hidden="true" size={20} className="mt-1 shrink-0 text-azure" />{profile.location}</li>
          </ul>
          <ul aria-label="Domaines" className="mt-6 flex flex-wrap gap-2">
            {profile.domains.map((d) => <li key={d} className="tag text-base text-paper">{d}</li>)}
          </ul>
          <div className="mt-8 flex flex-wrap gap-3">
            {primary && <a href={primary.url} className="btn btn-main">{primary.label}</a>}
            {linkedin && <a href={linkedin.url} rel="noreferrer" className="btn">Me contacter sur LinkedIn</a>}
          </div>
        </div>
        <div className="min-w-0">
          <SecurityOrbit />
          <Terminal />
        </div>
      </div>
    </section>
  );
}
