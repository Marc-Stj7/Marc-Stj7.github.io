import type { AiRole, Deliverable, Project, ProjectCategory, ProjectOrigin } from '../types';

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
    stack: ['PKI', 'X.509', 'CLI'],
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
    stack: ['Java', 'Spring Boot', 'SQL', 'Docker'],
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
    stack: ['Java', 'MySQL', 'MVC', 'DAO', 'CLI'],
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
    stack: ['Linux', 'Bash', 'Python'],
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
    stack: ['Fullstack', 'SQL'],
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
    stack: ['Angular', 'TypeScript'],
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
    stack: ['CSS'],
    problem: 'Explorer CSS et l’intégration web moderne.',
    decisions: [],
    deliverables: [],
    securityNotes: [],
  },
  {
    id: 'projets-php',
    title: 'Projets PHP',
    subtitle: 'Les premiers projets web, avant Spring Boot',
    category: 'foundations',
    isFlagship: false,
    stack: ['PHP'],
    problem: "Apprendre les bases du web avant de passer à l’architecture logicielle et à la sécurité.",
    decisions: [],
    deliverables: [],
    securityNotes: [],
  },
];
