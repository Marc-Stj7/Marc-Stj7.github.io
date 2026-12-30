import type { Skill, SkillDomain } from '../types';

export const skillDomainLabels: Record<SkillDomain, string> = {
  backend: 'Backend',
  security: 'Sécurité',
  devops: 'DevOps',
  systems: 'Systèmes',
  frontend: 'Frontend',
  governance: 'Gouvernance et risques',
  method: 'Méthode',
};

// Une compétence n'existe ici que si un projet de projects.ts la prouve. Pas de niveau inventé.
export const skills: Skill[] = [
  { id: 'java-spring-boot', label: 'Backend Java et Spring Boot', domain: 'backend', projectIds: ['smartmaterio'] },
  { id: 'node-fastify', label: 'Backend Node.js et Fastify', domain: 'backend', projectIds: ['theportfolio'] },
  { id: 'pki-x509', label: 'PKI et certificats X.509', domain: 'security', projectIds: ['cypki', 'orchestrateur-pki'] },
  { id: 'sql-databases', label: 'Bases de données SQL', domain: 'backend', projectIds: ['gestion-scolaire', 'smartmaterio', 'theportfolio'] },
  { id: 'java-mvc-dao', label: 'Architecture MVC et DAO en Java', domain: 'backend', projectIds: ['gestion-scolaire'] },
  { id: 'cli-apps', label: 'Applications en ligne de commande', domain: 'systems', projectIds: ['cypki', 'orchestrateur-pki', 'gestion-scolaire', 'quizy'] },
  { id: 'linux-scripting', label: 'Scripts d’administration et d’installation', domain: 'systems', projectIds: ['scripts-sysadmin'] },
  { id: 'virtualisation', label: 'Virtualisation VMware et VirtualBox', domain: 'systems', projectIds: ['infra-virtualisation', 'labo-soc-wazuh'] },
  { id: 'soc-monitoring', label: 'Supervision de sécurité (Wazuh, pfSense, Sysmon)', domain: 'security', projectIds: ['labo-soc-wazuh'] },
  { id: 'pentest-lab', label: 'Tests d’intrusion en laboratoire', domain: 'security', projectIds: ['pentest-dvwa-metasploitable'] },
  { id: 'risk-governance', label: 'Analyse de risques et threat modeling (ISO 27005 et 27001, étudiées en BTS)', domain: 'governance', projectIds: ['analyse-risques'] },
  { id: 'docker', label: 'Conteneurisation Docker', domain: 'devops', projectIds: ['quizy'] },
  { id: 'devsecops-pipeline', label: 'Chaîne CI/CD DevSecOps : SAST, SCA, secrets, DAST, SBOM', domain: 'devops', projectIds: ['quizy'] },
  { id: 'angular', label: 'Développement Angular', domain: 'frontend', projectIds: ['smartmaterio', 'discovery-of-css'] },
  { id: 'react-typescript', label: 'React et TypeScript', domain: 'frontend', projectIds: ['theportfolio'] },
  { id: 'android', label: 'Développement Android en Java', domain: 'frontend', projectIds: ['ecopoint'] },
  { id: 'web-security', label: 'Sécurité web : CSP et chiffrement dans le navigateur', domain: 'security', projectIds: ['theportfolio'] },
  { id: 'ci-cd', label: 'Intégration continue avec GitHub Actions', domain: 'devops', projectIds: ['theportfolio', 'quizy'] },
  { id: 'docs-as-code', label: 'Documentation d’architecture (CDC, DAF, DAT)', domain: 'method', projectIds: ['cypki', 'theportfolio', 'notes-personnelles', 'quizy'] },
];

export const skillsOf = (projectId: string): Skill[] => skills.filter((s) => s.projectIds.includes(projectId));
