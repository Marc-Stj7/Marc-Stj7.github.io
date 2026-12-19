export interface Phase {
  title: string;
  summary: string;
  outputs: string[];
}

export const phases: Phase[] = [
  { title: 'Conception', summary: 'Rédiger puis relire les documents avant de coder.', outputs: ['CDC', 'DAF', 'DAT', 'Wireframes'] },
  { title: 'Données', summary: 'Modéliser avant de créer la moindre table.', outputs: ['MCD', 'MLD', 'MPD'] },
  { title: 'Réalisation', summary: 'Écrire à la main les briques critiques, prototyper le reste avec l’IA et auditer le code généré.', outputs: ['Java et Spring Boot', 'CLI', 'Prototypes audités'] },
  { title: 'Sécurité', summary: 'Contrôler les dépendances, les conteneurs et les secrets.', outputs: ['SBOM', 'SCA', 'Tests de conteneurs'] },
];
