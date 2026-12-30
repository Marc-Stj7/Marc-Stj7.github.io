// Contrat du catalogue partagé par les deux versions du site (voir docs/03-dat.md, « Contrat du snapshot »).
// Les types reprennent ceux du frontend (src/types/index.ts) : un snapshot produit par l'un se lit par l'autre.

export const CATALOG_VERSION = 1;

export const PROJECT_CATEGORIES = ['pki-security', 'security-ops', 'sys-terminal', 'ai-augmented', 'foundations'] as const;
export const PROJECT_ORIGINS = ['academic', 'diploma', 'personal'] as const;
export const PROJECT_STATUSES = ['design', 'in-progress', 'mvp', 'done'] as const;
export const AI_ROLES = ['manual', 'ai-assisted'] as const;
export const DELIVERABLES = ['cdc', 'daf', 'dat', 'data-model', 'sbom', 'sca', 'infra-tests'] as const;
export const TOOL_KINDS = ['language', 'framework', 'database', 'security', 'infra', 'ai', 'concept'] as const;
export const SKILL_DOMAINS = ['backend', 'security', 'governance', 'devops', 'systems', 'frontend', 'method'] as const;
export const DOCUMENT_KINDS = ['cdc', 'daf', 'dat', 'wireframes', 'security', 'tests', 'data', 'uml', 'identity', 'ux', 'hosting'] as const;
export const DOCUMENTS_ABSENCES = ['private-repo', 'confidential', 'not-written'] as const;

export type ProjectCategory = (typeof PROJECT_CATEGORIES)[number];
export type ProjectOrigin = (typeof PROJECT_ORIGINS)[number];
export type ProjectStatus = (typeof PROJECT_STATUSES)[number];
export type AiRole = (typeof AI_ROLES)[number];
export type Deliverable = (typeof DELIVERABLES)[number];
export type ToolKind = (typeof TOOL_KINDS)[number];
export type SkillDomain = (typeof SKILL_DOMAINS)[number];
export type DocumentKind = (typeof DOCUMENT_KINDS)[number];
export type DocumentsAbsence = (typeof DOCUMENTS_ABSENCES)[number];

export interface Link { label: string; url: string }

export interface Profile {
  name: string;
  status: string;
  seeking: string;
  education: string[];
  role: string;
  domains: string[];
  location: string;
  motto: string;
  principle?: string;
  aiApproach: string;
  openness: string;
  corePillars: string[];
  links: Link[];
}

export interface ProjectDates { start?: string; mvpEnd?: string; end?: string }

export interface Project {
  id: string;
  title: string;
  subtitle: string;
  category: ProjectCategory;
  isFlagship: boolean;
  origin?: ProjectOrigin;
  semester?: string;
  dates?: ProjectDates;
  status?: ProjectStatus;
  aiRole?: AiRole;
  stack: string[];
  problem: string;
  decisions: { choice: string; reason: string }[];
  mermaidDiagram?: string;
  codeSnippet?: { language: string; filename: string; code: string };
  deliverables: Deliverable[];
  securityNotes: string[];
  repoUrl?: string;
  documentsAbsence?: DocumentsAbsence;
}

export interface Tool { id: string; label: string; kind: ToolKind; description?: string }
export interface Skill { id: string; label: string; domain: SkillDomain; projectIds: string[] }
export interface DocumentMeta { id: string; file: string; kind: DocumentKind; title: string; summary: string; projectId: string }
export interface SpokenLanguage { id: string; label: string; level?: string }
export interface Interest { id: string; label: string }
export interface InterviewRex { id: string; targetRole: string; keyTopics: string[]; selfAnalysis: string; actionTaken: string }

export interface CatalogSnapshot {
  version: typeof CATALOG_VERSION;
  generatedAt: string;
  profile: Profile;
  projects: Project[];
  tools: Tool[];
  skills: Skill[];
  documents: DocumentMeta[];
  languages: SpokenLanguage[];
  interests: Interest[];
  interviewRex: InterviewRex[];
}

export const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/;
export const MONTH = /^\d{4}-(0[1-9]|1[0-2])$/;

export class SnapshotError extends Error {
  constructor(readonly problems: string[]) {
    super(`Données invalides : ${problems.slice(0, 5).join(' ; ')}${problems.length > 5 ? ' ; …' : ''}`);
    this.name = 'SnapshotError';
  }
}

type Rec = Record<string, unknown>;
const isRec = (v: unknown): v is Rec => typeof v === 'object' && v !== null && !Array.isArray(v);
const isStr = (v: unknown, max = 5000): v is string => typeof v === 'string' && v.length <= max;
const isStrArr = (v: unknown): v is string[] => Array.isArray(v) && v.every((x) => isStr(x));
const oneOf = <T extends string>(list: readonly T[], v: unknown): v is T => typeof v === 'string' && (list as readonly string[]).includes(v);

/** Vérifie un snapshot champ par champ, puis l'intégrité des références (outils, compétences, documents). */
export function validateSnapshot(value: unknown): CatalogSnapshot {
  const problems: string[] = [];
  const need = (ok: boolean, message: string) => { if (!ok) problems.push(message); };

  if (!isRec(value)) throw new SnapshotError(['la racine doit être un objet']);
  need(value.version === CATALOG_VERSION, `version attendue : ${CATALOG_VERSION}`);
  need(isStr(value.generatedAt) && !Number.isNaN(Date.parse(value.generatedAt)), 'generatedAt doit être une date ISO 8601');

  const profile = value.profile;
  if (!isRec(profile)) problems.push('profile manquant');
  else {
    for (const key of ['name', 'status', 'seeking', 'role', 'location', 'motto', 'aiApproach', 'openness'] as const) need(isStr(profile[key]), `profile.${key} doit être un texte`);
    for (const key of ['education', 'domains', 'corePillars'] as const) need(isStrArr(profile[key]), `profile.${key} doit être une liste de textes`);
    need(profile.principle === undefined || isStr(profile.principle), 'profile.principle doit être un texte');
    need(Array.isArray(profile.links) && profile.links.every((l) => isRec(l) && isStr(l.label) && isStr(l.url) && l.url.startsWith('https://')), 'profile.links : libellé et URL https requis');
  }

  const list = (key: string): Rec[] => {
    const v = value[key];
    if (!Array.isArray(v) || !v.every(isRec)) { problems.push(`${key} doit être une liste d'objets`); return []; }
    return v;
  };
  const tools = list('tools');
  const projects = list('projects');
  const skills = list('skills');
  const documents = list('documents');
  const languages = list('languages');
  const interests = list('interests');
  const rex = list('interviewRex');

  const uniqueSlugs = (items: Rec[], key: string) => {
    const ids = items.map((i) => i.id);
    for (const id of ids) need(typeof id === 'string' && SLUG.test(id), `${key} : identifiant « ${String(id)} » invalide`);
    need(new Set(ids).size === ids.length, `${key} : identifiants en double`);
    return new Set(ids.filter((id): id is string => typeof id === 'string'));
  };
  const toolIds = uniqueSlugs(tools, 'tools');
  const projectIds = uniqueSlugs(projects, 'projects');
  uniqueSlugs(skills, 'skills');
  uniqueSlugs(documents, 'documents');
  uniqueSlugs(interests, 'interests');

  for (const t of tools) {
    need(isStr(t.label, 100), `outil ${String(t.id)} : libellé requis`);
    need(oneOf(TOOL_KINDS, t.kind), `outil ${String(t.id)} : type inconnu`);
  }
  for (const p of projects) problems.push(...projectProblems(p, toolIds));
  for (const s of skills) {
    need(isStr(s.label, 200), `compétence ${String(s.id)} : libellé requis`);
    need(oneOf(SKILL_DOMAINS, s.domain), `compétence ${String(s.id)} : domaine inconnu`);
    need(isStrArr(s.projectIds) && s.projectIds.length > 0 && s.projectIds.every((p) => projectIds.has(p)), `compétence ${String(s.id)} : au moins un projet existant requis`);
  }
  for (const d of documents) {
    need(oneOf(DOCUMENT_KINDS, d.kind), `document ${String(d.id)} : type inconnu`);
    need(isStr(d.title) && isStr(d.summary) && isStr(d.file), `document ${String(d.id)} : titre, résumé et fichier requis`);
    need(typeof d.projectId === 'string' && projectIds.has(d.projectId), `document ${String(d.id)} : projet inconnu`);
  }
  for (const l of languages) need(isStr(l.id, 10) && isStr(l.label, 50) && (l.level === undefined || isStr(l.level, 50)), 'langue invalide');
  for (const i of interests) need(isStr(i.label, 100), `centre d'intérêt ${String(i.id)} : libellé requis`);
  for (const r of rex) need(isStr(r.targetRole) && isStrArr(r.keyTopics) && isStr(r.selfAnalysis) && isStr(r.actionTaken), `REX ${String(r.id)} incomplet`);

  if (problems.length > 0) throw new SnapshotError(problems);
  return value as unknown as CatalogSnapshot;
}

/** Problèmes d'un projet, vide s'il est valide. `toolIds` : outils déclarés (RG-07). */
function projectProblems(p: Rec, toolIds: ReadonlySet<string>): string[] {
  const problems: string[] = [];
  const need = (ok: boolean, message: string) => { if (!ok) problems.push(message); };
  const id = String(p.id);
  need(typeof p.id === 'string' && SLUG.test(p.id), `projet : identifiant « ${id} » invalide`);
  for (const key of ['title', 'subtitle', 'problem'] as const) need(isStr(p[key]) && p[key].length > 0, `projet ${id} : ${key} requis`);
  need(oneOf(PROJECT_CATEGORIES, p.category), `projet ${id} : catégorie inconnue`);
  need(typeof p.isFlagship === 'boolean', `projet ${id} : isFlagship doit être un booléen`);
  need(p.origin === undefined || oneOf(PROJECT_ORIGINS, p.origin), `projet ${id} : cadre inconnu`);
  need(p.status === undefined || oneOf(PROJECT_STATUSES, p.status), `projet ${id} : avancement inconnu`);
  need(p.aiRole === undefined || oneOf(AI_ROLES, p.aiRole), `projet ${id} : rôle de l'IA inconnu`);
  need(p.semester === undefined || (isStr(p.semester, 10) && (p.origin === 'academic' || p.origin === 'diploma')), `projet ${id} : semestre réservé à un projet académique ou de diplôme`);
  need(isStrArr(p.stack) && p.stack.every((t) => toolIds.has(t)) && new Set(p.stack).size === p.stack.length, `projet ${id} : la pile cite un outil inconnu ou en double`);
  need(Array.isArray(p.deliverables) && p.deliverables.every((d) => oneOf(DELIVERABLES, d)) && new Set(p.deliverables).size === p.deliverables.length, `projet ${id} : livrable inconnu ou en double`);
  need(isStrArr(p.securityNotes), `projet ${id} : securityNotes doit être une liste de textes`);
  need(Array.isArray(p.decisions) && p.decisions.every((d) => isRec(d) && isStr(d.choice) && isStr(d.reason)), `projet ${id} : décisions invalides`);
  need(p.repoUrl === undefined || (isStr(p.repoUrl) && p.repoUrl.startsWith('https://')), `projet ${id} : dépôt en https uniquement`);
  need(p.documentsAbsence === undefined || oneOf(DOCUMENTS_ABSENCES, p.documentsAbsence), `projet ${id} : raison d'absence inconnue`);
  if (p.dates !== undefined) {
    const d = isRec(p.dates) ? p.dates : {};
    const given = [d.start, d.mvpEnd, d.end].filter((x) => x !== undefined);
    need(given.every((x) => isStr(x) && MONTH.test(x)), `projet ${id} : dates au format AAAA-MM`);
    need([...given].map(String).sort().join() === given.map(String).join(), `projet ${id} : dates dans le désordre`);
  }
  if (p.codeSnippet !== undefined) {
    const c = p.codeSnippet;
    need(isRec(c) && isStr(c.language) && isStr(c.filename) && isStr(c.code), `projet ${id} : extrait de code incomplet`);
  }
  return problems;
}

/** Valide un projet seul (administration). */
export function validateProject(value: unknown, toolIds: ReadonlySet<string>): Project {
  if (!isRec(value)) throw new SnapshotError(['le projet doit être un objet']);
  const problems = projectProblems(value, toolIds);
  if (problems.length > 0) throw new SnapshotError(problems);
  return value as unknown as Project;
}

/**
 * Restreint un snapshot aux projets publiés (RG-05) : les compétences, documents et outils
 * qui ne citent plus aucun projet publié disparaissent aussi, comme l'exige le frontend.
 */
export function restrictToProjects(snapshot: CatalogSnapshot, keep: ReadonlySet<string>): CatalogSnapshot {
  const projects = snapshot.projects.filter((p) => keep.has(p.id));
  const used = new Set(projects.flatMap((p) => p.stack));
  const skills = snapshot.skills
    .map((s) => ({ ...s, projectIds: s.projectIds.filter((id) => keep.has(id)) }))
    .filter((s) => s.projectIds.length > 0);
  return {
    ...snapshot,
    projects,
    skills,
    tools: snapshot.tools.filter((t) => used.has(t.id)),
    documents: snapshot.documents.filter((d) => keep.has(d.projectId)),
  };
}
