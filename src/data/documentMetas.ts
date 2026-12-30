import type { DocumentMeta } from '../types';

// Liste explicite des documents publiés, sans chargeur : elle sert au site (documents.ts) et au catalogue
// JSON produit au build. Ne jamais y ajouter docs/05-contenu.md (réponses d'entretien, fichier local).
export const documentMetas: DocumentMeta[] = [
  // cypki : présentation écrite par l'auteur pour être publiée ; le code et les autres documents restent privés.
  { id: 'cypki-presentation', file: 'projets/cypki/PRESENTATION.md', kind: 'dat', title: 'Présentation technique de cypki', summary: 'Fonctionnalités, démonstration en ligne de commande, architecture, choix de sécurité, tests et défis techniques.', projectId: 'cypki' },
  // Quizy : copies des documents de son dépôt public, limitées à ce qui est réalisé (docs/12-formats-donnees.md dit comment les mettre à jour).
  { id: 'quizy-cdc', file: 'projets/quizy/CAHIER-DES-CHARGES.md', kind: 'cdc', title: 'Cahier des charges de Quizy', summary: 'Exigences livrées, recette, risques du projet et décisions.', projectId: 'quizy' },
  { id: 'quizy-dat', file: 'projets/quizy/DAT.md', kind: 'dat', title: 'Architecture technique de Quizy', summary: 'Structure du code, ligne de commande, pipeline CI/CD et décisions d’architecture.', projectId: 'quizy' },
  { id: 'quizy-wireframes', file: 'projets/quizy/WIREFRAMES.md', kind: 'wireframes', title: 'Wireframes de Quizy', summary: 'Maquettes en texte des écrans, du choix du quiz à l’examen blanc.', projectId: 'quizy' },
  { id: 'quizy-formats', file: 'projets/quizy/FORMATS-IMPORT-EXPORT.md', kind: 'data', title: 'Formats d’import et d’export', summary: 'Questions et taxonomie en JSON et CSV, avec leurs règles de validation.', projectId: 'quizy' },
  { id: 'quizy-pas', file: 'projets/quizy/SECURITY.md', kind: 'security', title: 'Plan d’assurance sécurité', summary: 'La sécurité à chaque étape du cycle de vie, avec l’analyse des risques.', projectId: 'quizy' },
  { id: 'quizy-threat-model', file: 'projets/quizy/THREAT-MODEL.md', kind: 'security', title: 'Modèle de menaces STRIDE', summary: 'Flux de données, frontières de confiance, menaces par élément et mesures.', projectId: 'quizy' },
  { id: 'quizy-cicd', file: 'projets/quizy/GUIDE-CICD-SECURITE.md', kind: 'security', title: 'Sécurisation du pipeline CI/CD', summary: 'SAST, SCA, DAST et secrets : où chaque contrôle s’exécute, quand il bloque et comment lire son rapport.', projectId: 'quizy' },
  { id: 'quizy-cli', file: 'projets/quizy/CLI.md', kind: 'ux', title: 'Référence de la ligne de commande', summary: 'Les commandes de l’outil qz, avec leurs options et des exemples.', projectId: 'quizy' },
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
