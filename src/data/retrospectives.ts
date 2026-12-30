/** Retour d'expérience sur un projet : ce que j'y ai appris, ce que je corrigerais, la suite prévue. */
export interface ProjectRetrospective {
  projectId: string;
  context: string;
  /** Vide si le projet n'a pas d'erreur à raconter. */
  findings: { problem: string; fix: string }[];
  /** Absent tant qu'aucune suite n'est décidée. */
  next?: string;
}

// Hors du catalogue v1, comme les captures : l'API n'en sait rien. Uniquement des constats confirmés par l'auteur ou lus dans le code.
export const retrospectives: ProjectRetrospective[] = [
  {
    projectId: 'analyse-risques',
    context: 'Une étude faite dans le cours de management de la sécurité des SI, avec ISO 27005 comme référentiel, selon le modèle d’analyse de risques de l’enseignant. ISO 27001 a aussi été un sujet de travail au BTS. C’est une formation par la pratique, pas une certification. J’y ai appris comment procéder et pourquoi cette analyse compte. Je la relie maintenant au criblage des menaces avec STRIDE et au threat modeling, dans une démarche DevSecOps : chercher les risques dès la conception.',
    findings: [],
    next: 'Apprendre ISO 27002, que je n’ai pas encore étudiée.',
  },
  {
    projectId: 'cypki',
    context: 'cypki s’appuie sur une base solide : les exercices de PKI faits en classe, les examens sur la cryptographie, les signatures et l’émission de certificats, puis l’Orchestrateur PKI, mon projet personnel. Ce travail a été un atout fondamental pour le réaliser. Ma plus grande leçon : des tests verts ne prouvent pas que le produit fonctionne, il faut aussi essayer la commande que l’utilisateur va taper.',
    findings: [
      { problem: 'Des tests verts, mais un build rouge : le shell ouvrait le terminal du système et perturbait l’outil de test', fix: 'Injecter le terminal : réel en production, en mémoire pendant les tests.' },
      { problem: 'Un JAR qui démarre, mais refuse de chiffrer : l’assemblage supprimait la signature de Bouncy Castle', fix: 'Charger d’abord les JAR d’origine.' },
      { problem: 'Un certificat révoqué absent de la liste publiée : le nom de la CA était comparé dans deux ordres différents', fix: 'Comparer le contenu des noms, puis vérifier le résultat avec OpenSSL.' },
    ],
    next: 'Intégration continue et protection des clés renforcée, puis une API REST et un répondeur OCSP. cypki convient aujourd’hui à l’apprentissage et aux démonstrations, pas encore à une PKI de production.',
  },
  {
    projectId: 'orchestrateur-pki',
    context: 'Un projet personnel, précurseur de cypki, qui évolue avec lui. Pour le préparer, j’ai repris les exercices de PKI faits en classe et les sujets d’examen sur la cryptographie, les signatures et l’émission de certificats. Il m’a permis de poser mes idées et m’a guidé vers la bibliothèque Bouncy Castle.',
    findings: [
      { problem: 'La première version, terminée en février 2026, a été perdue après une erreur de manipulation', fix: 'Je l’ai reconstruite en décembre 2026 avec l’aide de l’IA. Cette fiche décrit la version reconstruite.' },
    ],
  },
  {
    projectId: 'gestion-scolaire',
    context: 'Mon premier projet de ce type, conçu et prototypé seul. Il m’a appris les relations entre les tables et leurs subtilités. Un LLM m’a aidé à comprendre et à intégrer les couleurs dans le terminal. En le relisant avec du recul, j’y ai trouvé des erreurs :',
    findings: [
      { problem: 'Le mot de passe de la base est écrit dans le code', fix: 'Le changer, puis le lire dans une variable d’environnement.' },
      { problem: 'La base n’a pas de clés étrangères', fix: 'Les ajouter avec InnoDB : aujourd’hui, supprimer un candidat peut laisser ses notes en base.' },
    ],
    next: 'Corriger ces erreurs, puis publier le projet sur Git et le conteneuriser avec Docker.',
  },
];

export const retrospectiveOf = (projectId: string): ProjectRetrospective | undefined => retrospectives.find((r) => r.projectId === projectId);
