export interface Phase {
  title: string;
  summary: string;
  outputs: string[];
  /** Ce que la sécurité apporte à cette étape (security by design). */
  security: string;
}

export const phases: Phase[] = [
  { title: 'Conception', summary: 'Rédiger puis relire les documents avant de coder.', outputs: ['CDC', 'DAF', 'DAT', 'Wireframes'], security: 'Threat modeling : chercher les menaces avant d’écrire le code.' },
  { title: 'Données', summary: 'Modéliser avant de créer la moindre table.', outputs: ['MCD', 'MLD', 'MPD'], security: 'Ne garder que les données utiles, et décider qui y accède.' },
  { title: 'Réalisation', summary: 'Écrire à la main les briques critiques, prototyper le reste avec l’IA et auditer le code généré.', outputs: ['Java et Spring Boot', 'CLI', 'Prototypes audités'], security: 'Aucun secret dans Git ; relire et tester à chaque étape.' },
  { title: 'Sécurité', summary: 'Vérifier ce qui a été prévu dès la conception : dépendances, conteneurs et secrets.', outputs: ['Security by design', 'Shift left', 'Threat modeling', 'SBOM', 'SCA', 'Tests de conteneurs'], security: 'Confronter le résultat au modèle de menaces, puis corriger.' },
];
