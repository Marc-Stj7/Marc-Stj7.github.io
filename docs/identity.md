# Identité du projet et marque personnelle

Version 1.0 du 21/12/2026. Ce document fixe **qui parle, pour dire quoi, et comment**, sur le site, le CV, LinkedIn et GitHub. Il complète le cahier des charges ([01-cdc.md](01-cdc.md)) ; la traduction visuelle est dans [ui.ux.md](ui.ux.md).

## Fiche d'identité du projet

| Élément | Valeur |
|---|---|
| Nom | `theportfolio` (nom du projet et du dépôt) |
| Nature | Portfolio technique, conçu et documenté comme un vrai projet logiciel |
| Marque affichée | MARCODY, avec l'emblème M-C et « Concevoir, sécuriser, innover » ; le vrai nom reste dans la bannière et à l'accueil |
| Auteur | Marcel M. SOTODJI, seul auteur |
| Objectif | Obtenir un stage, un emploi ou une mission freelance, puis servir de vitrine durable |
| Publics | Recruteurs RH, responsables techniques, équipes sécurité, banques et institutions |
| Versions | Statique (GitHub Pages) et complète (API Fastify et PostgreSQL), sur un même catalogue |
| Promesse | Chaque compétence affichée est prouvée par un projet ; chaque fait affiché est vérifiable, un fait inconnu est masqué |
| Langue | Français ; anglais prévu |
| Licence des icônes de technologies | MIT (Devicon, auto-hébergées ; marques de leurs propriétaires) |
| Licence des polices | OFL (National Park, Red Hat Mono, auto-hébergées) |

**Le site est lui-même une preuve** : cahier des charges, architecture, modèle de données, UML, tests, CI, sécurité et hébergement gratuit sont documentés et lisibles dans la rubrique Documents.

### Ce que le projet n'est pas

- Pas un CV en ligne : le CV résume, le site prouve.
- Pas une démonstration en direct de `cypki` : le terminal simule, et le dit.
- Pas une vitrine de tous les projets possibles : seulement ceux qui sont réels, avec un nom précis.

## Marque personnelle

### Titre

> **Étudiant en Software et DevSecOps Engineering**, en dernière année du cycle ingénieur.

Jamais « ingénieur » seul avant l'obtention du diplôme. Formes acceptées : « étudiant ingénieur », « en dernière année du cycle ingénieur ».

### Devise et principe

- **Devise :** « Apprendre, désapprendre et réapprendre en continu. »
- **Principe de travail :** « La sécurité se conçoit avant la première ligne de code. »
- **Accroche de l'accueil :** « Je conçois des logiciels fiables, sécurisés dès la conception. »

La devise dit **comment** j'apprends ; le principe dit **ce qui me guide**. L'accroche ouvre la page ; le principe et la devise la concluent, avec ce que je peux apporter et une preuve pour chaque point.

### Fil rouge

**La sécurité dès la conception.** Il relie des profils qui, sans lui, sembleraient dispersés :

| Profil | Rôle dans le fil rouge | Preuves sur le site |
|---|---|---|
| Développement (backend, full-stack) | L'outil | cypki, Orchestrateur PKI, SmartMaterio, EcoPoint, Quizy |
| Gouvernance et risques | La boussole | Analyse de risques et threat modeling (ISO 27005 et 27001, étudiées en BTS), dossier sécurité de Quizy |
| Sécurité opérationnelle et pentest | Les preuves de terrain | Laboratoire SOC avec Wazuh, pfSense et Sysmon ; tests d'intrusion sur DVWA et Metasploitable |
| DevSecOps | La méthode | Chaînes CI/CD de Quizy et de theportfolio, SBOM, analyse des dépendances |
| Data et IA | L'exploration, présentée comme telle | Développement assisté par IA, encadré et déclaré |

### Valeurs

| Valeur | Ce qu'elle veut dire concrètement |
|---|---|
| Rigueur | Documenter avant de coder ; une décision a toujours une raison écrite |
| Honnêteté | Aucun chiffre, lien ou entretien inventé ; simulations et rôle de l'IA signalés |
| Sécurité dès la conception | Aucun secret dans Git ; données minimisées ; contrôles automatiques |
| Transmission | Guides, procédures, cheatsheets ; expliquer le pourquoi |
| Curiosité | Apprendre, désapprendre, réapprendre : la devise |

## Messages clés

### En 10 secondes (accroche du site, en-tête du CV)

> Étudiant en Software et DevSecOps Engineering. Je conçois des logiciels sûrs, documentés et vérifiés.

### En 30 secondes (début d'entretien, résumé LinkedIn)

> Je suis en dernière année du cycle ingénieur, après un BTS Cybersécurité. Mon fil rouge, c'est la sécurité dès la conception : je développe en Java et Spring Boot, j'ai monté un laboratoire SOC avec Wazuh, je pratique le pentest en laboratoire et j'ai mené une analyse de risques avec threat modeling. Je cherche un stage, un emploi ou une mission où la rigueur compte.

### En 2 minutes (présentation en entretien)

1. **Qui :** parcours BTS Cybersécurité puis cycle ingénieur ; la devise.
2. **Ce qui me guide :** « La sécurité se conçoit avant la première ligne de code », illustré par l'analyse de risques (ISO 27005).
3. **Une preuve technique :** cypki (projet de BTS, PKI, Java) ou Quizy (CI/CD sécurisée, dossier de sécurité).
4. **Une preuve de terrain :** le laboratoire SOC ou les tests d'intrusion en laboratoire.
5. **Ma méthode :** spécifier, modéliser, construire, sécuriser, documenter ; l'IA encadrée et déclarée.
6. **Ce que je cherche :** stage, emploi ou mission, le type d'organisation, ce que j'apporte.

## Ton et voix

| Règle | Exemple |
|---|---|
| Le site vouvoie le visiteur : le public est professionnel | « Vérifiez qu'il est complet. » |
| L'auteur parle à la première personne | « Je réponds par e-mail. » |
| Phrases courtes, verbes d'action, aucun jargon gratuit | « Le déchiffrement se fait dans votre navigateur. » |
| Factuel plutôt que superlatif | « MVP terminé » plutôt que « expert reconnu » |
| Un fait inconnu reste inconnu | Le champ ou le bloc est masqué |
| Les termes techniques restent exacts | « empreinte SHA-256 salée », pas « adresse cryptée » |

Mots à éviter : « expert », « passionné » sans preuve, « maîtrise parfaite », « ingénieur » (avant le diplôme), « en direct » pour `cypki`.

## Règles de présentation

1. Même titre, même devise et même principe sur le site, le CV, LinkedIn et GitHub.
2. Les projets phares sont toujours présentés dans le même ordre : cypki, Orchestrateur PKI, Quizy.
3. Un projet a un nom précis ; jamais « Projets Angular » ou « Scripts ».
4. Le rôle de l'IA est déclaré sur chaque projet où il est connu.
5. Aucun tiers nommé (enseignant, intervenant, entreprise d'un entretien) sans son accord.
6. Aucune donnée personnelle non publique sur le site : téléphone et e-mail sont dans le coffre recruteur.
7. Le code privé (cypki) se montre par des documents, des diagrammes et une démonstration en entretien, jamais par une copie du dépôt. Seul l'extrait autorisé par l'auteur est publié dans la fiche.

## Cohérence des canaux

| Canal | Titre | Lien vers | À vérifier avant chaque candidature |
|---|---|---|---|
| Site | Titre complet, devise, principe | GitHub, LinkedIn | Contenu publié, liens valides |
| CV | Titre complet | Site, GitHub | Mêmes projets phares, même ordre |
| LinkedIn | Titre complet dans le titre du profil | Site | Résumé = message de 30 secondes |
| GitHub | Description du profil | Site | Dépôts épinglés : Quizy, theportfolio ; README à jour |
| Lettre de motivation | Titre complet | Site | Une preuve adaptée à l'organisation visée |

## Glossaire français et anglais

Pour la future version anglaise, les termes suivants sont fixés :

| Français | English |
|---|---|
| Étudiant en Software et DevSecOps Engineering | Software and DevSecOps Engineering student |
| Dernière année du cycle ingénieur | Final year of the engineering degree |
| Ouvert aux opportunités : stage, emploi ou mission freelance | Open to opportunities: internship, job or freelance work |
| Apprendre, désapprendre et réapprendre en continu | Learn, unlearn and relearn, continuously |
| La sécurité se conçoit avant la première ligne de code | Security is designed before the first line of code |
| Projet phare | Featured project |
| MVP terminé | MVP completed |
| En conception | In design |
| Coffre recruteur | Recruiter vault |
| À compléter | To be completed |
