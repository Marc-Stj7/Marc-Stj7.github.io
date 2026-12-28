/** Retour d'expérience sur un projet : ce que j'y ai appris, ce que je corrigerais, la suite prévue. */
export interface ProjectRetrospective {
  projectId: string;
  context: string;
  findings: { problem: string; fix: string }[];
  /** Absent tant qu'aucune suite n'est décidée. */
  next?: string;
}

// Hors du catalogue v1, comme les captures : l'API n'en sait rien. Uniquement des constats confirmés par l'auteur ou lus dans le code.
export const retrospectives: ProjectRetrospective[] = [
  {
    projectId: 'orchestrateur-pki',
    context: 'Le précurseur de cypki : il m’a permis de poser mes idées et m’a guidé vers la bibliothèque Bouncy Castle.',
    findings: [
      { problem: 'La première version, terminée en février 2026, a été perdue après une erreur de manipulation', fix: 'Je l’ai reconstruite en décembre 2026 avec l’aide de l’IA. Cette fiche décrit la version reconstruite.' },
    ],
  },
  {
    projectId: 'gestion-scolaire',
    context: 'Mon premier projet de ce type, conçu et prototypé seul. Il m’a appris les relations entre les tables et leurs subtilités. L’IA (Claude) m’a aidé à comprendre et à intégrer les couleurs dans le terminal. En le relisant avec du recul, j’y ai trouvé des erreurs :',
    findings: [
      { problem: 'Le mot de passe de la base est écrit dans le code', fix: 'Le changer, puis le lire dans une variable d’environnement.' },
      { problem: 'La base n’a pas de clés étrangères', fix: 'Les ajouter avec InnoDB : aujourd’hui, supprimer un candidat peut laisser ses notes en base.' },
    ],
    next: 'Corriger ces erreurs, puis publier le projet sur Git et le conteneuriser avec Docker.',
  },
];

export const retrospectiveOf = (projectId: string): ProjectRetrospective | undefined => retrospectives.find((r) => r.projectId === projectId);
