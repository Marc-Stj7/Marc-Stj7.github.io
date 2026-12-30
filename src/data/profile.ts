import type { EngineerProfile } from '../types';

export const profile: EngineerProfile = {
  name: 'Marcel M. SOTODJI',
  status: 'Dernière année du cycle ingénieur',
  seeking: 'Ouvert aux opportunités : stage, emploi ou mission freelance',
  // BTS : établissement et année à confirmer. Certification vérifiée le 27/12/2026 sur le site de l'ACRC.
  education: [
    'Ingénierie logicielle et DevSecOps (ECPI, Dakar)',
    'BTS Cybersécurité (Sénégal)',
    'Certification AFP-PE Pentester / Ethical Hacker, niveau Foundation (ACRC, 2026)',
  ],
  role: 'Étudiant en Software et DevSecOps Engineering',
  domains: [
    'Backend Java et Spring Boot',
    'PKI et certificats X.509',
    'Linux et Docker',
    'Analyse de risques et threat modeling (ISO 27005 et 27001, étudiées en BTS)',
    'Tests d’intrusion en laboratoire',
  ],
  location: 'Dakar, Sénégal. Présentiel ou à distance.',
  motto: 'Apprendre, désapprendre et réapprendre en continu.',
  principle: 'La sécurité se conçoit avant la première ligne de code.',
  aiApproach:
    "J’utilise des agents IA et des LLM, encadrés par un harnais (règles, tests, contrôles), pour accélérer le développement et la documentation. J’écris la spécification avant, je relis et j’audite le code après.",
  openness:
    "Je m’adapte aux processus de l’équipe. Les revues de code et les remarques techniques sont bienvenues.",
  corePillars: [
    'Documentation et données : CDC, DAF, DAT, MCD, MLD, MPD',
    'Backend et cryptographie : Java, Spring Boot, PKI, cypki',
    "DevSecOps : Docker, Linux, SBOM, SCA, tests d’infrastructure",
    'Analyse de risques et threat modeling : ISO 27005 et 27001 (étudiées en BTS), OWASP Top 10',
    'Automatisation assistée par IA : agents IA, LLM, Python, Bash',
  ],
  // À compléter : CV. Seuls les liens confirmés figurent ici.
  links: [
    { label: 'LinkedIn', url: 'https://www.linkedin.com/in/marcel-m-sotodji-88794a33b' },
    { label: 'GitHub', url: 'https://github.com/Marc-Stj7' },
    { label: 'Vérifier la certification AFP-PE', url: 'https://cyber4africa.org/fr/certifications/verify?code=ACRC-H884-FEFU' },
  ],
};

export const opsec: string[] = [
  'Aucun secret dans Git.',
  'Codes, clés SSH et mots de passe : conservés hors ligne dans KeePassXC.',
  'Clés racines de PKI : hors ligne.',
  'Coffre recruteur : déchiffré dans le navigateur, AES-256-GCM.',
];
