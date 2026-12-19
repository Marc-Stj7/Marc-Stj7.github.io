import type { AiRole, Deliverable, Project, ProjectCategory, ProjectDates, ProjectOrigin } from '../types';

export const categories: { id: ProjectCategory; label: string }[] = [
  { id: 'pki-security', label: 'R&D et PKI' },
  { id: 'sys-terminal', label: 'Systèmes et CLI' },
  { id: 'ai-augmented', label: 'Assisté par IA' },
  { id: 'foundations', label: 'Fondations' },
];

export const origins: { id: ProjectOrigin; label: string; badge: string }[] = [
  { id: 'academic', label: 'Académiques', badge: 'Projet académique' },
  { id: 'diploma', label: 'De diplôme', badge: 'Projet de diplôme' },
  { id: 'personal', label: 'Personnels', badge: 'Projet personnel' },
];

/** « Projet académique, S5 », ou null tant que le cadre n'est pas confirmé. */
export function originLabel(p: Pick<Project, 'origin' | 'semester'>): string | null {
  const origin = origins.find((o) => o.id === p.origin);
  if (!origin) return null;
  return p.semester ? `${origin.badge}, ${p.semester}` : origin.badge;
}

export const MONTH = /^\d{4}-(0[1-9]|1[0-2])$/;

/** « 2025-06 » devient « juin 2025 ». */
export function formatMonth(month: string): string {
  const [year, m] = month.split('-').map(Number);
  return new Intl.DateTimeFormat('fr-FR', { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(Date.UTC(year ?? 0, (m ?? 1) - 1, 1)));
}

/** « Début mars 2025, fin du MVP juin 2025 », ou null tant qu'aucune date n'est confirmée. */
export function datesLabel(dates: ProjectDates | undefined): string | null {
  if (!dates) return null;
  const parts = [
    dates.start && `Début ${formatMonth(dates.start)}`,
    dates.mvpEnd && `fin du MVP ${formatMonth(dates.mvpEnd)}`,
    dates.end && `fin ${formatMonth(dates.end)}`,
  ].filter((p): p is string => Boolean(p));
  return parts.length ? parts.join(', ') : null;
}

export const aiRoleLabels: Record<AiRole, string> = {
  manual: 'Écrit à la main',
  'ai-assisted': 'Réalisé avec l’IA, spécifié et audité par moi',
};

export const deliverableLabels: Record<Deliverable, string> = {
  cdc: 'CDC',
  daf: 'DAF',
  dat: 'DAT',
  'data-model': 'MCD, MLD, MPD',
  sbom: 'SBOM',
  sca: 'SCA',
  'infra-tests': 'Tests de conteneurs',
};

// Faits issus de docs/05-contenu.md. Ne rien ajouter sans confirmation.
export const projects: Project[] = [
  {
    id: 'cypki',
    title: 'cypki',
    subtitle: 'Une interface en ligne de commande pour piloter une PKI',
    category: 'pki-security',
    isFlagship: true,
    aiRole: 'manual',
    stack: ['pki', 'x509', 'cli'],
    problem: "Piloter, inspecter et automatiser les opérations d’une infrastructure à clés publiques depuis un terminal.",
    decisions: [],
    deliverables: [],
    securityNotes: [],
  },
  {
    id: 'orchestrateur-pki',
    title: 'Orchestrateur PKI',
    subtitle: 'Un backend Spring Boot pour le cycle de vie des certificats X.509',
    category: 'pki-security',
    isFlagship: true,
    aiRole: 'manual',
    stack: ['java', 'spring-boot', 'sql', 'docker'],
    problem: "Émettre des certificats X.509, vérifier leur validité et leur chaîne de confiance, et contrôler leur révocation.",
    decisions: [],
    mermaidDiagram: `flowchart LR
  Client --> API[API Spring Boot]
  API --> Emission[Émission]
  API --> Validation[Validation X.509]
  Validation --> Chaine[Chaîne de confiance]
  Validation --> Revocation[Révocation CRL et OCSP]
  Emission --> DB[(Base SQL)]
  Validation --> DB`,
    deliverables: [],
    securityNotes: [],
  },
  {
    id: 'gestion-scolaire',
    title: 'Gestion scolaire en terminal',
    subtitle: 'Application Java en écran noir, architecture MVC et accès aux données par DAO sur MySQL',
    category: 'sys-terminal',
    isFlagship: false,
    origin: 'academic',
    stack: ['java', 'mysql', 'mvc', 'dao', 'cli'],
    problem: "Gérer l’administration d’une école depuis un terminal, en interaction directe avec le système d’exploitation.",
    decisions: [],
    deliverables: [],
    securityNotes: [],
  },
  {
    id: 'scripts-sysadmin',
    title: 'Scripts SysAdmin',
    subtitle: 'Sauvegarde SQL, expiration de certificats et audit système',
    category: 'sys-terminal',
    isFlagship: false,
    aiRole: 'ai-assisted',
    stack: ['linux', 'bash', 'python'],
    problem: 'Automatiser les sauvegardes de bases SQL, la surveillance des certificats et les contrôles système.',
    decisions: [],
    deliverables: [],
    securityNotes: [],
  },
  {
    id: 'notes-personnelles',
    title: 'Notes personnelles',
    subtitle: 'Une application fullstack construite à partir de ses documents',
    category: 'ai-augmented',
    isFlagship: false,
    aiRole: 'ai-assisted',
    stack: ['fullstack', 'sql'],
    problem: "Vérifier qu’une spécification complète permet de confier l’implémentation à l’IA en gardant la maîtrise de l’architecture.",
    decisions: [],
    deliverables: ['cdc', 'daf', 'dat', 'data-model'],
    securityNotes: ['Revue de sécurité du code généré.'],
  },
  {
    id: 'projets-angular',
    title: 'Projets Angular',
    subtitle: 'Des explorations frontend à partir de spécifications',
    category: 'ai-augmented',
    isFlagship: false,
    aiRole: 'ai-assisted',
    stack: ['angular', 'typescript'],
    problem: 'Explorer Angular en partant de spécifications techniques.',
    decisions: [],
    deliverables: [],
    securityNotes: [],
  },
  {
    id: 'discovery-of-css',
    origin: 'personal',
    title: 'DiscoveryOfCSS',
    subtitle: 'Une exploration de CSS',
    category: 'ai-augmented',
    isFlagship: false,
    aiRole: 'ai-assisted',
    stack: ['css'],
    problem: 'Explorer CSS et l’intégration web moderne.',
    decisions: [],
    deliverables: [],
    securityNotes: [],
  },
  {
    id: 'theportfolio',
    title: 'theportfolio',
    subtitle: 'Ce site : un terminal interactif et un coffre recruteur chiffré, en site statique',
    category: 'ai-augmented',
    isFlagship: false,
    origin: 'personal',
    aiRole: 'ai-assisted',
    stack: ['react', 'typescript', 'tailwind', 'vite', 'github-actions'],
    problem: "Présenter un profil de façon vérifiable : des projets documentés, des coordonnées protégées contre le scraping et aucun fait inventé.",
    decisions: [
      { choice: 'Site statique React, sans serveur', reason: "Hébergement gratuit sur GitHub Pages et aucune surface d’attaque côté serveur." },
      { choice: 'Coffre recruteur chiffré dans le navigateur', reason: "Un code par recruteur, une clé de données commune, tout en mémoire : rien dans le stockage du navigateur." },
      { choice: 'CSP en balise meta et en en-têtes Nginx', reason: "GitHub Pages n’accepte pas d’en-têtes personnalisés : la même politique est portée aux deux endroits." },
    ],
    deliverables: ['cdc', 'daf', 'dat', 'sbom'],
    securityNotes: ['Audit des dépendances npm et SBOM CycloneDX à chaque build.', 'Actions GitHub épinglées par empreinte de commit.'],
    repoUrl: 'https://github.com/Marc-Stj7/Marc-Stj7.github.io',
  },
  {
    id: 'projets-php',
    title: 'Projets PHP',
    subtitle: 'Les premiers projets web, avant Spring Boot',
    category: 'foundations',
    isFlagship: false,
    stack: ['php'],
    problem: "Apprendre les bases du web avant de passer à l’architecture logicielle et à la sécurité.",
    decisions: [],
    deliverables: [],
    securityNotes: [],
  },
];
