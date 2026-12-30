/** Moitiés de la boucle DevOps : elles se rejoignent au centre, sous le bouclier. */
const DEV = 'M100 44C80 14 62 8 44 8a36 36 0 0 0 0 72c18 0 36-6 56-36';
const OPS = 'M100 44c20-30 38-36 56-36a36 36 0 0 1 0 72c-18 0-36-6-56-36';

/** Icônes Devicon (licence MIT, public/marque/stack/). MySQL et GitHub sont éclaircis pour rester lisibles sur fond sombre. */
const STACK = [
  { file: 'java.svg', name: 'Java' }, { file: 'spring.svg', name: 'Spring Boot' }, { file: 'react.svg', name: 'React' },
  { file: 'mysql.svg', name: 'MySQL' }, { file: 'postgresql.svg', name: 'PostgreSQL' }, { file: 'docker.svg', name: 'Docker' },
  { file: 'linux.webp', name: 'Linux' }, { file: 'git.svg', name: 'Git' }, { file: 'github.svg', name: 'GitHub' },
];

/**
 * Bannière au-dessus de la barre de navigation, dessinée en code : nette à toute taille, le nom reste du vrai texte.
 * Elle garde ses couleurs sombres dans toutes les palettes. Au défilement, la barre glisse par-dessus et la remplace (index.css).
 */
export function Banner() {
  return (
    <div data-banner className="banner overflow-hidden">
      <svg aria-hidden="true" viewBox="0 0 1440 112" preserveAspectRatio="xMidYMid slice" fill="none" strokeWidth="1.5" className="absolute inset-0 size-full">
        {/* Les circuits restent dans les 16 px du haut et du bas : rien ne passe derrière le texte. */}
        <g className="stroke-azure" opacity=".5">
          <path d="M0 5h300l8 8h150M560 0v5l8 8h180M1440 107h-300l-8-8h-150M900 112v-5l-8-8H720" />
          <circle cx="462" cy="13" r="3" /><circle cx="752" cy="13" r="3" /><circle cx="978" cy="99" r="3" /><circle cx="716" cy="99" r="3" />
        </g>
        <g className="stroke-brass" opacity=".6">
          <path d="M0 107h220l8-8h140M1440 5h-220l-8 8h-140" />
          <circle cx="372" cy="99" r="3" /><circle cx="1068" cy="13" r="3" />
        </g>
      </svg>
      <div className="banner-content wrap relative flex min-h-20 items-center justify-between gap-6 py-3 sm:min-h-28">
        <div className="leading-tight">
          <p className="text-[clamp(1.5rem,2.7vw,2.25rem)] font-bold tracking-wide whitespace-nowrap" translate="no">MARCEL M. <span className="text-brass">SOTODJI</span></p>
          <p className="mt-1 text-sm text-mist sm:text-base">Software Engineering &amp; DevSecOps</p>
        </div>
        <ul aria-label="Technologies" className="hidden items-center gap-2 lg:flex xl:gap-3">
          {STACK.map(({ file, name }) => (
            <li key={file} className="stack-icon">
              <img src={`/marque/stack/${file}`} width={32} height={32} alt={name} />
              <span aria-hidden="true" className="stack-name">{name}</span>
            </li>
          ))}
        </ul>
        <svg aria-hidden="true" viewBox="0 0 200 88" fill="none" className="hidden h-20 w-auto shrink-0 sm:block">
          <path d={DEV} pathLength={1} strokeWidth="10" className="loop stroke-azure" />
          <path d={OPS} pathLength={1} strokeWidth="10" className="loop loop-ops stroke-brass" />
          <g textAnchor="middle" fontSize="19" className="fill-paper font-bold"><text x="45" y="51">Dev</text><text x="155" y="51">Ops</text></g>
          <path d="M100 22l19 7v15c0 12-8 19-19 24-11-5-19-12-19-24V29z" strokeWidth="3" className="fill-deep stroke-brass" />
          <path d="M91 44l7 7 12-13" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" className="stroke-paper" />
        </svg>
      </div>
    </div>
  );
}
