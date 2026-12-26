import type { EngineerProfile } from '../types';

export const profile: EngineerProfile = {
  name: 'Marcel M. SOTODJI',
  status: 'Dernière année du cycle ingénieur',
  seeking: 'Recherche un stage de fin d’études',
  // Établissement et année : à compléter avant d'afficher plus de détails.
  education: ['BTS Cybersécurité (Sénégal)'],
  role: 'Étudiant en Software et DevSecOps Engineering',
  domains: [
    'Backend Java et Spring Boot',
    'PKI et certificats X.509',
    'Linux et Docker',
    'Gouvernance et risques : EBIOS RM, ISO 27001 et 27002',
    'Tests d’intrusion en laboratoire',
  ],
  location: 'Dakar, Sénégal. Présentiel ou à distance.',
  motto: 'Apprendre, désapprendre et réapprendre en continu.',
  principle: 'Sans normes, c’est la dérive.',
  aiApproach:
    "J’utilise Claude Code pour accélérer le développement et la documentation. J’écris la spécification avant, je relis et j’audite le code après.",
  openness:
    "Je m’adapte aux processus de l’équipe. Les revues de code et les remarques techniques sont bienvenues.",
  corePillars: [
    'Documentation et données : CDC, DAF, DAT, MCD, MLD, MPD',
    'Backend et cryptographie : Java, Spring Boot, PKI, cypki',
    "DevSecOps : Docker, Linux, SBOM, SCA, tests d’infrastructure",
    'Gouvernance et risques : EBIOS RM, ISO 27001 et 27002, OWASP Top 10',
    'Automatisation assistée par IA : Claude Code, Python, Bash',
  ],
  // À compléter : GitHub, LinkedIn, CV. Une liste vide n’affiche aucun lien.
  links: [],
};

export const opsec: string[] = [
  'Aucun secret dans Git.',
  'Codes, clés SSH et mots de passe : conservés hors ligne dans KeePassXC.',
  'Clés racines de PKI : hors ligne.',
  'Coffre recruteur : déchiffré dans le navigateur, AES-256-GCM.',
];
