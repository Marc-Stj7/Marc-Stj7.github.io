export type ProjectCategory = 'pki-security' | 'security-ops' | 'sys-terminal' | 'ai-augmented' | 'foundations';
/** Cadre du projet : cours, projet de diplôme ou initiative personnelle. */
export type ProjectOrigin = 'academic' | 'diploma' | 'personal';
export type AiRole = 'manual' | 'ai-assisted';
/** Avancement : en conception, en cours, MVP terminé, terminé. */
export type ProjectStatus = 'design' | 'in-progress' | 'mvp' | 'done';
export type Deliverable = 'cdc' | 'daf' | 'dat' | 'data-model' | 'sbom' | 'sca' | 'infra-tests';

export type ToolKind = 'language' | 'framework' | 'database' | 'security' | 'infra' | 'ai' | 'concept';
export type SkillDomain = 'backend' | 'security' | 'governance' | 'devops' | 'systems' | 'frontend' | 'method';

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

export type DocumentKind = 'cdc' | 'daf' | 'dat' | 'wireframes' | 'security' | 'tests' | 'data' | 'uml' | 'identity' | 'ux' | 'hosting';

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

/** Métadonnées d'un document, sans son chargeur : la forme qui circule dans le catalogue. */
export type DocumentMeta = Omit<DocumentEntry, 'load'>;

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
  /** Absent tant que l'avancement n'est pas confirmé. */
  status?: ProjectStatus;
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

/** Capture d'écran d'une fiche projet. Fichier : public/captures/<projectId>/<file>. Règles : scripts/captures-core.mjs. */
export interface ProjectScreenshot {
  projectId: string;
  file: string;
  /** Décrit ce que l'image montre, pour les lecteurs d'écran. */
  alt: string;
  /** Dit ce que l'image prouve. */
  caption: string;
  width: number;
  height: number;
  /** Image de test : affichée avec une étiquette, refusée par `npm run captures:check -- --strict`. */
  placeholder?: boolean;
  /** Vraie capture relue : sans clé, jeton, mot de passe, adresse IP ni e-mail réels. */
  reviewed?: boolean;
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
  /** Principe de travail, affiché en conclusion de la page. */
  principle?: string;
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

/**
 * Catalogue complet du site, version 1 : le contrat commun aux deux versions (docs/12-formats-donnees.md).
 * La version statique le produit depuis src/data ; l'API le produit depuis PostgreSQL.
 */
export interface CatalogSnapshot {
  version: 1;
  /** Date de génération, ISO 8601. */
  generatedAt: string;
  profile: EngineerProfile;
  projects: Project[];
  tools: Tool[];
  skills: Skill[];
  documents: DocumentMeta[];
  languages: SpokenLanguage[];
  interests: Interest[];
  interviewRex: InterviewRex[];
}

/** Événements anonymes comptés par la version complète. Aucun identifiant de visiteur. */
export type SiteEventType = 'page_view' | 'project_open' | 'document_open' | 'skill_filter';

export interface SiteEvent {
  type: SiteEventType;
  /** Identifiant de la page, du projet, du document ou du domaine concerné. */
  target: string;
}

/** Champs anti-spam ajoutés par le formulaire : piège invisible et durée de saisie. */
export interface AntiSpam {
  website?: string;
  elapsedMs?: number;
}

export interface ContactForm extends AntiSpam {
  name: string;
  email: string;
  organization?: string;
  subject: string;
  message: string;
}

export interface AccessRequestForm extends AntiSpam {
  name: string;
  email: string;
  organization: string;
  role?: string;
  message?: string;
}
