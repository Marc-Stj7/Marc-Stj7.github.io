# 04. Wireframes

## Page, écran large

```text
+--------------------------------------------------------------------------+
| ~/theportfolio        Pipeline   Projets   Lab & REX   [Accès recruteur] |
+--------------------------------------------------------------------------+
| Coffre ouvert : Tél. | E-mail | Disponibilités | Dossiers   [Verrouiller]|
| (bandeau affiché seulement après déverrouillage)                         |
+--------------------------------------------------------------------------+
| Software & DevSecOps Engineer    | user@devsecops:~$ help                |
| Backend, PKI, Linux, Docker      | whoami  cypki  pipeline  opsec  rex   |
|                                  |                                       |
| Apprendre, désapprendre et       | user@devsecops:~$ cypki --help        |
| réapprendre en continu.          | [simulation] À compléter              |
|                                  |                                       |
| [Explorer les projets]           | user@devsecops:~$ _                   |
| [Lire le manifeste IA]           |                                       |
+--------------------------------------------------------------------------+
| Pipeline d'ingénierie                                                    |
| 1 Conception  >  2 Données  >  3 Réalisation  >  4 Sécurité              |
+--------------------------------------------------------------------------+
| Projets   [Tous] [R&D et PKI] [Systèmes et CLI] [Assisté par IA] [Fond.] |
| +--------------------------------+ +-----------------------------------+ |
| | cypki                 (phare)  | | Orchestrateur PKI         (phare) | |
| +--------------------------------+ +-----------------------------------+ |
| +-----------------+ +------------------+ +-----------------------------+ |
| | Gestion école   | | Scripts SysAdmin | | Notes personnelles          | |
| +-----------------+ +------------------+ +-----------------------------+ |
| +-----------------+ +------------------+ +-----------------------------+ |
| | Projets Angular | | DiscoveryOfCSS   | | Projets PHP                 | |
| +-----------------+ +------------------+ +-----------------------------+ |
+--------------------------------------------------------------------------+
| Labo R&D et veille               | Retours d'expérience                  |
+--------------------------------------------------------------------------+
| GitHub   LinkedIn                Déployé avec GitHub Actions   /infra    |
+--------------------------------------------------------------------------+
```

## Fiche projet

```text
+--------------------------------------------------------------+
| Orchestrateur PKI                                  [Fermer]  |
| Java, Spring Boot        Rôle de l'IA : écrit à la main      |
+--------------------------------------------------------------+
| Problème                                                     |
| Architecture        [diagramme Mermaid]                      |
| Décisions           choix, puis raison                       |
| Extrait de code     fichier, 15 à 20 lignes        [Copier]  |
| Preuves             livrables disponibles                    |
| [Voir le dépôt]     absent si le dépôt n'est pas public      |
+--------------------------------------------------------------+
```

## Accès recruteur

```text
+----------------------------------------------+
| Accès recruteur                    [Fermer]  |
| Code reçu avec la candidature                |
| [______________________________] [Afficher]  |
| Le déchiffrement se fait dans votre          |
| navigateur. Le code n'est pas envoyé.        |
| [Ouvrir le coffre]                           |
+----------------------------------------------+
```

## Mobile, 360 px

```text
+----------------------------+
| ~/theportfolio      [Menu] |
+----------------------------+
| Software & DevSecOps       |
| Engineer                   |
| [Explorer les projets]     |
+----------------------------+
| user@devsecops:~$ _        |
| [help] [whoami] [cypki]    |
+----------------------------+
| 1 Conception               |
| 2 Données                  |
| 3 Réalisation              |
| 4 Sécurité                 |
+----------------------------+
| Filtre [Tous           v]  |
| [cypki                  ]  |
| [Orchestrateur PKI      ]  |
+----------------------------+
```

Sur mobile, des boutons lancent les commandes courantes sans clavier.

## Direction visuelle

- Thème sombre de type terminal, demandé dans le cahier des charges.
- Un seul élément fort : le terminal. Le reste est sobre.
- Police à chasse fixe réservée au terminal et au code.
- La palette et les polices seront choisies avec le skill `frontend-design` au début de la construction.
