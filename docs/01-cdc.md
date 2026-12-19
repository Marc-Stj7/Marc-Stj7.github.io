# 01. Cahier des charges

## Objectif

Permettre à un recruteur de comprendre le profil en quelques secondes, et à un responsable technique d'en vérifier le sérieux en quelques minutes.

## Positionnement

- **Titre :** Étudiant en Software et DevSecOps Engineering, dernière année du cycle ingénieur (backend, PKI, Linux, Docker)
- **Lieu :** Dakar, Sénégal. Présentiel ou à distance.
- **Cœur de métier :** Java, Spring Boot, PKI, X.509, `cypki`, PostgreSQL, MySQL, Linux, Docker.
- **Devise :** « Apprendre, désapprendre et réapprendre en continu. »
- **Usage de l'IA :** déclaré ouvertement, cadré par une spécification avant et une revue de sécurité après.

## Publics

| Public | Besoin | Réponse du site |
|---|---|---|
| Recruteur RH | Savoir vite qui, quoi, où | Accroche, projets phares, accès recruteur |
| CTO, lead technique | Évaluer les choix d'architecture | Fiches projets, diagrammes, extraits de code |
| Équipe sécurité | Vérifier les pratiques | Coffre chiffré, politique de secrets, dossier `infra/` |

## Périmètre

Inclus :

1. Accueil avec terminal interactif
2. Pipeline d'ingénierie en 4 phases
3. Catalogue de projets en 4 catégories, avec filtre et fiche détaillée
4. Labo R&D, veille et retours d'expérience d'entretiens
5. Coffre-fort recruteur chiffré
6. Déploiement sur GitHub Pages et configuration Docker/Nginx

Exclus : serveur backend, base de données, formulaire de contact, code source complet des projets présentés (ils restent dans leurs dépôts).

## Exigences

| Réf. | Exigence | Critère d'acceptation |
|---|---|---|
| E1 | Lisible sur mobile | Aucun défilement horizontal à 360 px |
| E2 | Accessible | Navigation complète au clavier, contrastes WCAG 2.1 AA, `prefers-reduced-motion` respecté |
| E3 | Rapide | Mermaid chargé seulement à l'ouverture d'un diagramme |
| E4 | Aucun lien mort | Un projet sans dépôt public n'affiche pas de lien |
| E5 | Aucun secret dans Git | Contrôle avant commit ; aucun code ni donnée recruteur en clair |
| E6 | Honnête | Simulations signalées, rôle de l'IA indiqué sur chaque projet |
| E7 | Référençable | Titre, description, données structurées et aperçu de partage présents |
| E8 | Typé strictement | `npm run build` passe sans erreur TypeScript |

## Contraintes

- Hébergement gratuit : fichiers statiques uniquement.
- Réalisation visée : sprint de 3 jours avec Claude Code Pro.
- Thème sombre inspiré du terminal Linux.
- Langue du site : français. Une version anglaise reste à décider.
