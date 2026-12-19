import type { Tool, ToolKind } from '../types';

export const toolKindLabels: Record<ToolKind, string> = {
  language: 'Langage',
  framework: 'Framework',
  database: 'Base de données',
  security: 'Sécurité',
  infra: 'Infrastructure',
  ai: 'IA',
  concept: 'Architecture et pratiques',
};

// Ajouter un outil ici une seule fois, puis le citer par son id dans `stack`. Voir docs/12-formats-donnees.md.
export const tools: Tool[] = [
  { id: 'java', label: 'Java', kind: 'language' },
  { id: 'spring-boot', label: 'Spring Boot', kind: 'framework' },
  { id: 'sql', label: 'SQL', kind: 'database' },
  { id: 'mysql', label: 'MySQL', kind: 'database' },
  { id: 'docker', label: 'Docker', kind: 'infra' },
  { id: 'linux', label: 'Linux', kind: 'infra' },
  { id: 'bash', label: 'Bash', kind: 'language' },
  { id: 'python', label: 'Python', kind: 'language' },
  { id: 'typescript', label: 'TypeScript', kind: 'language' },
  { id: 'angular', label: 'Angular', kind: 'framework' },
  { id: 'css', label: 'CSS', kind: 'language' },
  { id: 'react', label: 'React', kind: 'framework' },
  { id: 'tailwind', label: 'Tailwind CSS', kind: 'framework' },
  { id: 'vite', label: 'Vite', kind: 'framework' },
  { id: 'github-actions', label: 'GitHub Actions', kind: 'infra' },
  { id: 'php', label: 'PHP', kind: 'language' },
  { id: 'pki', label: 'PKI', kind: 'security' },
  { id: 'x509', label: 'X.509', kind: 'security' },
  { id: 'cli', label: 'Ligne de commande', kind: 'concept' },
  { id: 'mvc', label: 'MVC', kind: 'concept' },
  { id: 'dao', label: 'DAO', kind: 'concept' },
  // « Fullstack » est trop vague : à remplacer par la vraie pile de l'application de notes.
  { id: 'fullstack', label: 'Fullstack', kind: 'concept' },
];

const byId = new Map(tools.map((t) => [t.id, t]));

export const toolLabel = (id: string): string => byId.get(id)?.label ?? id;

export const stackLabels = (stack: string[]): string => stack.map(toolLabel).join(', ');
