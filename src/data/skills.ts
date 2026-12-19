import type { Skill, SkillDomain } from '../types';

export const skillDomainLabels: Record<SkillDomain, string> = {
  backend: 'Backend',
  security: 'Sécurité',
  devops: 'DevOps',
  systems: 'Systèmes',
  frontend: 'Frontend',
  method: 'Méthode',
};

// Une compétence n'existe ici que si un projet de projects.ts la prouve. Pas de niveau inventé.
export const skills: Skill[] = [
  { id: 'java-spring-boot', label: 'Backend Java et Spring Boot', domain: 'backend', projectIds: ['orchestrateur-pki'] },
  { id: 'pki-x509', label: 'PKI et certificats X.509', domain: 'security', projectIds: ['cypki', 'orchestrateur-pki'] },
  { id: 'sql-databases', label: 'Bases de données SQL', domain: 'backend', projectIds: ['orchestrateur-pki', 'gestion-scolaire', 'notes-personnelles'] },
  { id: 'java-mvc-dao', label: 'Architecture MVC et DAO en Java', domain: 'backend', projectIds: ['gestion-scolaire'] },
  { id: 'cli-apps', label: 'Applications en ligne de commande', domain: 'systems', projectIds: ['cypki', 'gestion-scolaire'] },
  { id: 'linux-scripting', label: 'Scripts d’administration Linux', domain: 'systems', projectIds: ['scripts-sysadmin'] },
  { id: 'docker', label: 'Conteneurisation Docker', domain: 'devops', projectIds: ['orchestrateur-pki'] },
  { id: 'angular', label: 'Angular et TypeScript', domain: 'frontend', projectIds: ['projets-angular'] },
  { id: 'react-typescript', label: 'React et TypeScript', domain: 'frontend', projectIds: ['theportfolio'] },
  { id: 'web-security', label: 'Sécurité web : CSP et chiffrement dans le navigateur', domain: 'security', projectIds: ['theportfolio'] },
  { id: 'ci-cd', label: 'Intégration continue avec GitHub Actions', domain: 'devops', projectIds: ['theportfolio'] },
  { id: 'docs-as-code', label: 'Documentation d’architecture (CDC, DAF, DAT)', domain: 'method', projectIds: ['theportfolio', 'notes-personnelles'] },
];

export const skillsOf = (projectId: string): Skill[] => skills.filter((s) => s.projectIds.includes(projectId));
