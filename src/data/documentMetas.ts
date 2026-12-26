import type { DocumentMeta } from '../types';

// Liste explicite des documents publiés, sans chargeur : elle sert au site (documents.ts) et au catalogue
// JSON produit au build. Ne jamais y ajouter docs/05-contenu.md (réponses d'entretien, fichier local).
export const documentMetas: DocumentMeta[] = [
  { id: 'cdc', file: '01-cdc.md', kind: 'cdc', title: 'Cahier des charges', summary: 'Objectif, publics, périmètre des deux versions, exigences et critères d’acceptation.', projectId: 'theportfolio' },
  { id: 'daf', file: '02-daf.md', kind: 'daf', title: 'Dossier d’architecture fonctionnelle', summary: 'Cas d’utilisation, parcours, règles de gestion et administration.', projectId: 'theportfolio' },
  { id: 'dat', file: '03-dat.md', kind: 'dat', title: 'Dossier d’architecture technique', summary: 'Deux versions, un catalogue : frontend, API Fastify, PostgreSQL, sécurité et déploiement.', projectId: 'theportfolio' },
  { id: 'wireframes', file: '04-wireframes.md', kind: 'wireframes', title: 'Wireframes et direction visuelle', summary: 'Maquettes en texte du site, des formulaires, de l’administration et du mobile.', projectId: 'theportfolio' },
  { id: 'securite', file: '06-securite.md', kind: 'security', title: 'Sécurité et gestion des secrets', summary: 'Chiffrement du coffre recruteur, politique « aucun secret dans Git » et contrôles avant publication.', projectId: 'theportfolio' },
  { id: 'recette', file: '09-tests-recette.md', kind: 'tests', title: 'Plan de tests et cahier de recette', summary: 'Tests automatisés, contrôles statiques et vérification des exigences.', projectId: 'theportfolio' },
  { id: 'formats', file: '12-formats-donnees.md', kind: 'data', title: 'Formats de description des données', summary: 'Comment décrire un projet, un outil ou une compétence, et le contrat du catalogue.', projectId: 'theportfolio' },
  { id: 'modele-donnees', file: '13-modele-donnees.md', kind: 'data', title: 'Modèle de données (MCD, MLD, MPD)', summary: 'Entités, cardinalités, dictionnaire de données et schéma PostgreSQL.', projectId: 'theportfolio' },
  { id: 'uml', file: '14-uml.md', kind: 'uml', title: 'Diagrammes UML', summary: 'Cas d’utilisation, classes, séquences, états, composants et déploiement.', projectId: 'theportfolio' },
  { id: 'hebergement', file: '15-hebergement-gratuit.md', kind: 'hosting', title: 'Stratégie d’hébergement gratuit', summary: 'Comparatif des offres gratuites, choix retenu, limites et plan de mise en ligne.', projectId: 'theportfolio' },
  { id: 'identite', file: 'identity.md', kind: 'identity', title: 'Identité du projet et marque personnelle', summary: 'Positionnement, ton, messages clés et règles de présentation.', projectId: 'theportfolio' },
  { id: 'ui-ux', file: 'ui.ux.md', kind: 'ux', title: 'Charte UX et UI', summary: 'Principes d’expérience, composants, états, accessibilité et responsive.', projectId: 'theportfolio' },
];
