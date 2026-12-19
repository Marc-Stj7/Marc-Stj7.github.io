import type { DocumentEntry, DocumentKind } from '../types';

export const documentKindLabels: Record<DocumentKind, string> = {
  cdc: 'Cahier des charges',
  daf: 'Architecture fonctionnelle',
  dat: 'Architecture technique',
  wireframes: 'Wireframes',
  security: 'Sécurité',
  tests: 'Tests et recette',
  data: 'Données',
};

// Liste explicite : seuls ces fichiers entrent dans le site. Ne jamais utiliser un motif `docs/*.md`,
// qui embarquerait aussi le fichier local docs/05-contenu.md (réponses d'entretien).
const sources = import.meta.glob(
  [
    '../../docs/01-cdc.md',
    '../../docs/02-daf.md',
    '../../docs/03-dat.md',
    '../../docs/04-wireframes.md',
    '../../docs/06-securite.md',
    '../../docs/09-tests-recette.md',
    '../../docs/12-formats-donnees.md',
  ],
  { query: '?raw', import: 'default' },
) as Record<string, () => Promise<string>>;

type Meta = Omit<DocumentEntry, 'load'>;

const metas: Meta[] = [
  { id: 'cdc', file: '01-cdc.md', kind: 'cdc', title: 'Cahier des charges', summary: 'Objectif, publics, périmètre et exigences E1 à E8 du site.', projectId: 'theportfolio' },
  { id: 'daf', file: '02-daf.md', kind: 'daf', title: 'Dossier d’architecture fonctionnelle', summary: 'Parcours, terminal, projets, coffre recruteur et pied de page.', projectId: 'theportfolio' },
  { id: 'dat', file: '03-dat.md', kind: 'dat', title: 'Dossier d’architecture technique', summary: 'Technologies, arborescence, contrats de données, déploiement et tests.', projectId: 'theportfolio' },
  { id: 'wireframes', file: '04-wireframes.md', kind: 'wireframes', title: 'Wireframes et direction visuelle', summary: 'Maquettes en texte, palette, polices et contrastes.', projectId: 'theportfolio' },
  { id: 'securite', file: '06-securite.md', kind: 'security', title: 'Sécurité et gestion des secrets', summary: 'Chiffrement du coffre recruteur, politique « aucun secret dans Git » et contrôles avant publication.', projectId: 'theportfolio' },
  { id: 'recette', file: '09-tests-recette.md', kind: 'tests', title: 'Plan de tests et cahier de recette', summary: 'Tests automatisés, contrôles statiques et vérification des exigences.', projectId: 'theportfolio' },
  { id: 'formats', file: '12-formats-donnees.md', kind: 'data', title: 'Formats de description des données', summary: 'Comment décrire un projet, un outil ou une compétence.', projectId: 'theportfolio' },
];

export const documents: DocumentEntry[] = metas.map((m) => ({
  ...m,
  load: () => {
    const loader = sources[`../../docs/${m.file}`];
    return loader ? loader() : Promise.reject(new Error(`Document introuvable : ${m.file}`));
  },
}));

export const documentsOf = (projectId: string): DocumentEntry[] => documents.filter((d) => d.projectId === projectId);

export const documentByFile = (file: string): DocumentEntry | undefined => documents.find((d) => d.file === file);
