// Phrases d'accroche. Chacune doit rester vraie et s'appuyer sur un projet de projects.ts : pas de norme ni de résultat non prouvés.

/** Sous le titre de l'accueil. */
export const tagline = 'Je conçois des logiciels fiables, sécurisés dès la conception.';

/** En tête des projets. */
export const projectsIntro = 'Des exigences transformées en code, en contrôles et en documents. Ouvrez une fiche pour voir comment.';

/** Ce que l'auteur peut apporter, et le projet qui le montre. */
export const offers: { title: string; text: string; projectId: string }[] = [
  { title: 'Développer', text: 'Une API en Java et Spring Boot, son interface web et sa base de données.', projectId: 'smartmaterio' },
  { title: 'Sécuriser', text: 'Chercher les risques tôt : ISO 27005 et 27001 étudiées en cours, threat modeling, tests en laboratoire.', projectId: 'analyse-risques' },
  { title: 'Automatiser', text: 'Des contrôles de sécurité à chaque livraison : code, dépendances, secrets et conteneurs.', projectId: 'quizy' },
];

/** Les cinq principes de sécurité qui tournent autour du nuage, à l'accueil. */
export const securityPrinciples = ['Confidentialité', 'Intégrité', 'Disponibilité', 'Authentification', 'Non-répudiation'] as const;
