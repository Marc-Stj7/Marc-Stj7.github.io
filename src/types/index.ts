export type ProjectCategory = 'pki-security' | 'sys-terminal' | 'ai-augmented' | 'foundations';
/** Cadre du projet : cours, projet de diplôme ou initiative personnelle. */
export type ProjectOrigin = 'academic' | 'diploma' | 'personal';
export type AiRole = 'manual' | 'ai-assisted';
export type Deliverable = 'cdc' | 'daf' | 'dat' | 'data-model' | 'sbom' | 'sca' | 'infra-tests';

export type ToolKind = 'language' | 'framework' | 'database' | 'security' | 'infra' | 'ai' | 'concept';
export type SkillDomain = 'backend' | 'security' | 'devops' | 'systems' | 'frontend' | 'method';

/** Une technologie ou un outil, déclaré une seule fois dans src/data/tools.ts. */
export interface Tool {
  /** Identifiant stable en minuscules (`spring-boot`), repris dans `Project.stack`. */
  id: string;
  /** Nom affiché. */
  label: string;
  kind: ToolKind;
  /** Une phrase, uniquement si elle est confirmée. */
  description?: string;
}

/** Une compétence, valable seulement si au moins un projet la prouve. */
export interface Skill {
  id: string;
  label: string;
  domain: SkillDomain;
  /** Projets qui la démontrent (non vide). Pas de niveau chiffré sans preuve. */
  projectIds: string[];
}

/** Pourquoi un projet n'a aucun document lisible ici. Absent : aucun document ajouté pour l'instant. */
export type DocumentsAbsence = 'private-repo' | 'confidential' | 'not-written';

export type DocumentKind = 'cdc' | 'daf' | 'dat' | 'wireframes' | 'security' | 'tests' | 'data';

/** Un document Markdown consultable dans le site, sans téléchargement. */
export interface DocumentEntry {
  id: string;
  title: string;
  kind: DocumentKind;
  /** Une phrase qui dit ce que le document contient. */
  summary: string;
  /** Nom du fichier dans docs/, utilisé pour résoudre les liens relatifs entre documents. */
  file: string;
  /** Projet auquel le document appartient (id de projects.ts). Un document n'appartient qu'à un seul projet. */
  projectId: string;
  /** Charge le texte Markdown à la demande. */
  load: () => Promise<string>;
}

export interface Interest {
  id: string;
  label: string;
}

export interface SpokenLanguage {
  id: string;
  label: string;
  /** Absent tant que le niveau n'est pas confirmé. */
  level?: string;
}

export interface Link {
  label: string;
  url: string;
}

/** Dates au mois près, au format `AAAA-MM`. Chaque date n'est renseignée que si elle est confirmée. */
export interface ProjectDates {
  start?: string;
  /** Fin du MVP : date à laquelle une première version utilisable était terminée. */
  mvpEnd?: string;
  end?: string;
}

export interface Project {
  id: string;
  title: string;
  subtitle: string;
  category: ProjectCategory;
  isFlagship: boolean;
  /** Absent tant que le cadre du projet n'est pas confirmé. */
  origin?: ProjectOrigin;
  /** Semestre, par exemple « S5 ». Uniquement pour un projet académique ou de diplôme, et seulement s'il est confirmé. */
  semester?: string;
  /** Absent tant qu'aucune date n'est confirmée. */
  dates?: ProjectDates;
  /** Absent tant que la part de l'IA n'est pas confirmée. */
  aiRole?: AiRole;
  /** Identifiants d'outils de src/data/tools.ts. */
  stack: string[];
  problem: string;
  decisions: { choice: string; reason: string }[];
  mermaidDiagram?: string;
  codeSnippet?: { language: string; filename: string; code: string };
  /** Uniquement les livrables qui existent et peuvent être montrés. */
  deliverables: Deliverable[];
  securityNotes: string[];
  /** Absent si le dépôt n'est pas public. */
  repoUrl?: string;
  /** Raison, confirmée par moi, de l'absence de documents lisibles. Absent : rien n'a encore été ajouté. */
  documentsAbsence?: DocumentsAbsence;
}

export interface EngineerProfile {
  name: string;
  status: string;
  seeking: string;
  education: string[];
  role: string;
  domains: string[];
  location: string;
  motto: string;
  aiApproach: string;
  openness: string;
  corePillars: string[];
  links: Link[];
}

export interface InterviewRex {
  id: string;
  targetRole: string;
  keyTopics: string[];
  selfAnalysis: string;
  actionTaken: string;
}

/** Valeurs binaires en Base64. Voir docs/06-securite.md. */
export interface EncryptedBlob {
  iv: string;
  ciphertext: string;
}

export interface WrappedKey extends EncryptedBlob {
  salt: string;
}

export interface EncryptedVaultPayload {
  version: 1;
  iterations: number;
  /** Données recruteur, chiffrées par la clé de données. */
  data: EncryptedBlob;
  /** Clé de données, chiffrée une fois par code recruteur. */
  keys: WrappedKey[];
}

export interface RecruiterData {
  phone: string;
  email: string;
  availability: string;
  links: Link[];
}
