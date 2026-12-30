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
  { id: 'maven', label: 'Maven', kind: 'infra' },
  { id: 'openssl', label: 'OpenSSL', kind: 'security' },
  { id: 'picocli', label: 'Picocli', kind: 'framework' },
  { id: 'junit', label: 'JUnit 5', kind: 'framework' },
  { id: 'bouncy-castle', label: 'Bouncy Castle', kind: 'security' },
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
  { id: 'javascript', label: 'JavaScript', kind: 'language' },
  { id: 'html', label: 'HTML', kind: 'language' },
  { id: 'xml', label: 'XML', kind: 'language' },
  { id: 'powershell', label: 'PowerShell', kind: 'language' },
  { id: 'nodejs', label: 'Node.js', kind: 'framework' },
  { id: 'fastify', label: 'Fastify', kind: 'framework' },
  { id: 'android', label: 'Android', kind: 'framework' },
  { id: 'postgresql', label: 'PostgreSQL', kind: 'database' },
  { id: 'sqlite', label: 'SQLite', kind: 'database' },
  { id: 'wazuh', label: 'Wazuh', kind: 'security' },
  { id: 'pfsense', label: 'pfSense', kind: 'security' },
  { id: 'sysmon', label: 'Sysmon', kind: 'security' },
  { id: 'metasploit', label: 'Metasploit', kind: 'security' },
  { id: 'dvwa', label: 'DVWA', kind: 'security' },
  { id: 'metasploitable', label: 'Metasploitable', kind: 'security' },
  { id: 'vmware', label: 'VMware', kind: 'infra' },
  { id: 'virtualbox', label: 'VirtualBox', kind: 'infra' },
  { id: 'threat-modeling', label: 'Threat modeling', kind: 'concept' },
  { id: 'iso-27005', label: 'ISO 27005', kind: 'concept' },
  { id: 'iso-27001', label: 'ISO 27001', kind: 'concept' },
  { id: 'mvc', label: 'MVC', kind: 'concept' },
  { id: 'dao', label: 'DAO', kind: 'concept' },
];

const byId = new Map(tools.map((t) => [t.id, t]));

export const toolLabel = (id: string): string => byId.get(id)?.label ?? id;

export const stackList = (stack: string[]): string[] => stack.map(toolLabel);

export const stackLabels = (stack: string[]): string => stack.map(toolLabel).join(', ');
