# 04. Wireframes

## Page, écran large

```text
+--------------------------------------------------------------------------+
| ~/theportfolio        Pipeline   Projets   Lab & REX   [Accès recruteur] |
+--------------------------------------------------------------------------+
| Coffre ouvert : Tél. | E-mail | Disponibilités | Dossiers   [Verrouiller]|
| (bandeau affiché seulement après déverrouillage)                         |
+--------------------------------------------------------------------------+
| Étudiant ingénieur, DevSecOps    | user@devsecops:~$ help                |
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
| Étudiant ingénieur,        |
| Software & DevSecOps       |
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

Implémentée dans [src/index.css](../src/index.css) :

- Thème sombre de type terminal, demandé dans le cahier des charges.
- Un seul élément fort : le terminal. Le reste est sobre.
- **Polices** (auto-hébergées dans `public/fonts/`, licence OFL) : `National Park` (400, 700) pour le texte courant et les titres ; `Red Hat Mono` (400) réservée au terminal et au code.
- **Focus & mouvement** : contour `:focus-visible` de 3 px en `brass` (`#e3b758`, décalage 3 px) ; `scroll-behavior: auto` si `prefers-reduced-motion: reduce`.

### Palette et contrastes WCAG 2.1

| Token | Hex | Usage | Contraste sur `petrol` | Contraste sur `deep` |
|---|---|---|---|---|
| `petrol` | `#10282f` | Fond principal | — | — |
| `deep` | `#0a1b21` | Surfaces sombres (terminal, code, diagrammes) | — | — |
| `line` | `#35545c` | Bordures décoratives uniquement (non textuel) | 1,88:1 | 2,16:1 |
| `paper` | `#e8eeea` | Texte principal | 13,06:1 (AAA) | 14,98:1 (AAA) |
| `mist` | `#a9bfc1` | Texte secondaire | 7,98:1 (AAA) | 9,15:1 (AAA) |
| `brass` | `#e3b758` | Accent, bouton principal, anneau de focus | 8,18:1 (AAA) | 9,38:1 (AAA) |
| `seal` | `#f2958a` | Erreurs / alertes | 6,91:1 (AA) | 7,92:1 (AAA) |
| `valid` | `#86cfab` | Validation / succès | 8,43:1 (AAA) | 9,67:1 (AAA) |

Texte sur bouton principal (`deep` sur `brass`) : **9,38:1** (AAA).
