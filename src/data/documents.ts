import type { DocumentEntry, DocumentKind, DocumentsAbsence, Project } from '../types';
import { documentMetas } from './documentMetas';
import { deliverableLabels } from './projects';

export const documentKindLabels: Record<DocumentKind, string> = {
  cdc: 'Cahier des charges',
  daf: 'Architecture fonctionnelle',
  dat: 'Architecture technique',
  wireframes: 'Wireframes',
  security: 'Sécurité',
  tests: 'Tests et recette',
  data: 'Données',
  uml: 'UML',
  identity: 'Identité',
  ux: 'UX et UI',
  hosting: 'Hébergement',
};

/** Thèmes du dossier d'un projet. Chaque type de document appartient à un seul thème. */
export const documentGroups: { label: string; kinds: DocumentKind[] }[] = [
  { label: 'Conception', kinds: ['cdc', 'daf', 'dat', 'wireframes', 'data', 'uml'] },
  { label: 'Sécurité et tests', kinds: ['security', 'tests'] },
  { label: 'Usage, interface et hébergement', kinds: ['ux', 'identity', 'hosting'] },
];

// Liste explicite : seuls ces fichiers entrent dans le site. Ne jamais utiliser un motif `docs/*.md`,
// qui embarquerait aussi le fichier local docs/05-contenu.md (réponses d'entretien).
// Elle doit rester identique à documentMetas.ts (vérifié par catalog.test.ts).
const sources = import.meta.glob(
  [
    '../../docs/01-cdc.md',
    '../../docs/02-daf.md',
    '../../docs/03-dat.md',
    '../../docs/04-wireframes.md',
    '../../docs/06-securite.md',
    '../../docs/09-tests-recette.md',
    '../../docs/12-formats-donnees.md',
    '../../docs/13-modele-donnees.md',
    '../../docs/14-uml.md',
    '../../docs/15-hebergement-gratuit.md',
    '../../docs/identity.md',
    '../../docs/ui.ux.md',
    '../../docs/projets/cypki/PRESENTATION.md',
    '../../docs/projets/quizy/CAHIER-DES-CHARGES.md',
    '../../docs/projets/quizy/DAT.md',
    '../../docs/projets/quizy/WIREFRAMES.md',
    '../../docs/projets/quizy/FORMATS-IMPORT-EXPORT.md',
    '../../docs/projets/quizy/SECURITY.md',
    '../../docs/projets/quizy/THREAT-MODEL.md',
    '../../docs/projets/quizy/GUIDE-CICD-SECURITE.md',
    '../../docs/projets/quizy/CLI.md',
  ],
  { query: '?raw', import: 'default' },
) as Record<string, () => Promise<string>>;

/** Fichiers réellement embarqués, pour le test de cohérence avec documentMetas.ts. */
export const bundledDocumentFiles = (): string[] => Object.keys(sources).map((k) => k.replace('../../docs/', '')).sort();

export const documents: DocumentEntry[] = documentMetas.map((m) => ({
  ...m,
  load: () => {
    const loader = sources[`../../docs/${m.file}`];
    return loader ? loader() : Promise.reject(new Error(`Document introuvable : ${m.file}`));
  },
}));

export const absenceLabels: Record<DocumentsAbsence, string> = {
  'private-repo': 'Le dépôt de ce projet est privé : ses documents ne peuvent pas être publiés.',
  confidential: 'Les documents de ce projet sont confidentiels et ne sont pas publiés.',
  'not-written': 'Aucun document n’a été rédigé pour ce projet.',
};

/** Les documents lisibles d'un projet, ou la raison claire de leur absence. */
export function documentsStatus(project: Project): { docs: DocumentEntry[]; reason: string | null } {
  const docs = documentsOf(project.id);
  if (docs.length > 0) return { docs, reason: null };
  const base = project.documentsAbsence ? absenceLabels[project.documentsAbsence] : 'Aucun document n’a encore été ajouté à ce portfolio pour ce projet.';
  const delivered = project.deliverables.map((d) => deliverableLabels[d]).join(', ');
  return { docs, reason: delivered ? `${base} Livrables existants : ${delivered}.` : base };
}

export const documentsOf = (projectId: string): DocumentEntry[] => documents.filter((d) => d.projectId === projectId);

/** Résout un lien par nom de fichier, dans les documents du même projet seulement. */
export const documentByFile = (file: string, projectId: string): DocumentEntry | undefined =>
  documents.find((d) => d.projectId === projectId && d.file.split('/').at(-1) === file);
