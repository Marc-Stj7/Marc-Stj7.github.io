# 04. Wireframes

Version 2.0 du 21/12/2026. Les écrans marqués **(version complète)** n'apparaissent que si l'API est configurée. Les règles de composants, d'états et d'accessibilité sont dans [ui.ux.md](ui.ux.md).

## Page, écran large

```text
+--------------------------------------------------------------------------------+
| ~/theportfolio   Pipeline  Projets  Compétences  Documents  Labo  [Accès rec.] |
|                                                    (complète : Contact)        |
+--------------------------------------------------------------------------------+
| Coffre ouvert : Tél. | E-mail | Disponibilités | Dossiers        [Verrouiller] |
| (bandeau affiché seulement après déverrouillage)                               |
+--------------------------------------------------------------------------------+
| Étudiant en Software et DevSecOps    | user@devsecops:~$ help                  |
| Engineering                          | whoami  mindset  cypki  pipeline  opsec |
| Backend, PKI, SOC, gouvernance       |                                         |
|                                      | user@devsecops:~$ cypki --help          |
| Apprendre, désapprendre et           | [simulation] …                          |
| réapprendre en continu.              |                                         |
| Principe : Sans normes, c'est la     | user@devsecops:~$ _                     |
| dérive.                              |                                         |
| [Explorer les projets]               |                                         |
| [Lire le manifeste IA]               |                                         |
+--------------------------------------------------------------------------------+
| Pipeline d'ingénierie                                                          |
| 1 Conception  >  2 Données  >  3 Réalisation  >  4 Sécurité                    |
+--------------------------------------------------------------------------------+
| Projets  [Tous] [R&D et PKI] [Sécurité op.] [Systèmes et CLI] [IA] [Fondations]|
|          Cadre : [Tous] [Académiques] [Diplôme] [Personnels]                   |
| +-----------------------+ +-----------------------+ +------------------------+ |
| | cypki (phare)         | | Orchestrateur PKI     | | Quizy (phare)          | |
| | Diplôme · MVP terminé | | (phare)               | | MVP terminé            | |
| +-----------------------+ +-----------------------+ +------------------------+ |
| +-----------------------+ +-----------------------+ +------------------------+ |
| | Laboratoire SOC       | | Tests d’intrusion     | | Analyse de risques     | |
| | Wazuh, pfSense…       | | DVWA, Metasploitable  | | EBIOS RM · Académique  | |
| +-----------------------+ +-----------------------+ +------------------------+ |
| +-----------------------+ +-----------------------+ +------------------------+ |
| | SmartMaterio          | | EcoPoint              | | Automatisation système | |
| | Académique · S3 · MVP | | MVP terminé           | | en Bash, Python, …     | |
| +-----------------------+ +-----------------------+ +------------------------+ |
| … 17 cartes au total, chacune avec un nom précis                               |
+--------------------------------------------------------------------------------+
| Compétences (par domaine)        | Langues | Centres d'intérêt                 |
| [Backend Java] [PKI] [SOC] [Gouvernance et risques] …                          |
+--------------------------------------------------------------------------------+
| Documents : projets par catégorie, [Visualiser] ou raison de l'absence         |
+--------------------------------------------------------------------------------+
| Labo R&D et veille                    | Retours d'expérience (masqué si vide)  |
+--------------------------------------------------------------------------------+
| Contact (version complète) — voir plus bas                                     |
+--------------------------------------------------------------------------------+
| GitHub   LinkedIn       Déployé avec GitHub Actions   SBOM   /infra            |
+--------------------------------------------------------------------------------+
```

Les noms de cartes viennent de `src/data/projects.ts` ; la maquette n'en montre qu'une partie.

## Fiche projet

```text
+--------------------------------------------------------------+
| Orchestrateur PKI                                  [Fermer]  |
| Java, Spring Boot                                            |
| Avancement : …   Cadre : …   Rôle de l'IA : …                |
| (chaque valeur affichée seulement si elle est confirmée)     |
+--------------------------------------------------------------+
| Problème                                                     |
| Architecture        [diagramme Mermaid]                      |
| Décisions           choix, puis raison                       |
| Extrait de code     fichier, 15 à 20 lignes        [Copier]  |
| Compétences démontrées   [PKI et X.509] [Backend Java]       |
| Preuves             livrables disponibles                    |
| Documents           [Visualiser] … ou raison de l'absence    |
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
|                                              |
| Pas de code ? [Demander un code]             |
| (version complète : ouvre l'onglet Demande)  |
+----------------------------------------------+
```

## Contact (version complète)

### Onglet « Écrire un message »

```text
+--------------------------------------------------------------+
| Contact                                                      |
| [Écrire un message]  [Demander un code recruteur]            |
+--------------------------------------------------------------+
| Je réponds par e-mail. Votre message est conservé le temps   |
| de le traiter ; votre adresse IP n'est jamais enregistrée.   |
|                                                              |
| Nom *            [______________________]                    |
| E-mail *         [______________________]                    |
| Organisation     [______________________]   (facultatif)     |
| Sujet *          [______________________]                    |
| Message *        [______________________]                    |
|                  [______________________]   0 / 5000         |
| (champ piège invisible, hors tabulation)                     |
|                                                              |
| [Envoyer]                                                    |
+--------------------------------------------------------------+
```

### Onglet « Demander un code recruteur »

```text
+--------------------------------------------------------------+
| Le code ouvre mes coordonnées complètes. Je l'envoie par     |
| e-mail après vérification ; il n'est jamais stocké ici.      |
|                                                              |
| Nom *            [______________________]                    |
| E-mail *         [______________________]                    |
| Organisation *   [______________________]                    |
| Poste            [______________________]   (facultatif)     |
| Message          [______________________]   (facultatif)     |
|                                                              |
| [Envoyer la demande]                                         |
+--------------------------------------------------------------+
```

### États d'envoi

```text
Envoi en cours                         Serveur qui se réveille (après 5 s)
+-----------------------------------+  +-----------------------------------+
| [Envoi…] (bouton inactif)         |  | (i) Le serveur se réveille, cela  |
|                                   |  | peut prendre jusqu'à une minute.  |
+-----------------------------------+  | [Envoi…]                          |
                                       +-----------------------------------+
Succès                                 Échec (un message par cause)
+-----------------------------------+  +-----------------------------------+
| (v) Message reçu. Je vous réponds |  | (!) Trop d'envois en peu de temps.|
| par e-mail.                       |  | Réessayez dans dix minutes.       |
| [Écrire un autre message]         |  | [Réessayer]  Liens : GitHub, …    |
+-----------------------------------+  +-----------------------------------+
```

Chaque état a une couleur, une icône et un texte. Le message d'état est annoncé aux lecteurs d'écran (`role="status"` ou `role="alert"` pour une erreur).

## Administration (version complète, phase 3)

### Connexion

```text
+----------------------------------------------+
| Administration                               |
| Jeton (saisie masquée)                       |
| [______________________________]             |
| Le jeton reste en mémoire et disparaît au    |
| rechargement de la page.                     |
| [Se connecter]                               |
+----------------------------------------------+
```

### Tableau de bord

```text
+--------------------------------------------------------------------------------+
| Admin  [Messages 3] [Demandes 1] [Projets] [Export] [Stats] [Journal] [Quit.]  |
+--------------------------------------------------------------------------------+
| Messages        Statut : [new v]                                               |
| +----------------------------------------------------------------------------+ |
| | 21/12 10:02  Awa D.   Banque exemple   Stage DevSecOps          [Ouvrir]   | |
| | 20/12 18:40  …                                                  [Ouvrir]   | |
| +----------------------------------------------------------------------------+ |
| Message ouvert : sujet, texte, e-mail (copier)                                 |
| [Marquer lu] [Traité] [Archiver] [Spam]   (seules les transitions permises)    |
+--------------------------------------------------------------------------------+
```

### Projets

```text
+--------------------------------------------------------------------------------+
| Projets                                                     [Nouveau projet]   |
| cypki                 Publié      MVP terminé        [Modifier] [Dépublier]    |
| mini-cyber-range      Brouillon   En conception      [Modifier] [Publier]      |
|                                                                                |
| Modifier : formulaire des champs du projet (12-formats-donnees.md)             |
| Erreurs : liste des problèmes renvoyés par l'API, au-dessus du formulaire      |
| [Enregistrer en brouillon] [Enregistrer et publier] [Supprimer…]               |
+--------------------------------------------------------------------------------+
```

### Export, statistiques et journal

```text
+---------------------------+ +-------------------------+ +---------------------------+
| Export                    | | Statistiques (30 j)     | | Journal                   |
| [Exporter le catalogue]   | | page_view   accueil  42 | | 21/12 10:05 contact.read  |
| 17 projets                | | project_open cypki   9  | | 21/12 09:58 export.create |
| SHA-256 : 3f2a…           | | document_open dat    4  | | …                         |
| [Télécharger le JSON]     | |                         | |                           |
+---------------------------+ +-------------------------+ +---------------------------+
```

Les chiffres de cette maquette sont des exemples de mise en page, pas des mesures.

## Mobile, 360 px

```text
+----------------------------+
| ~/theportfolio      [Menu] |
+----------------------------+
| Étudiant en Software et    |
| DevSecOps Engineering      |
| Sans normes, c'est la      |
| dérive.                    |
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
| [Quizy                  ]  |
| [Orchestrateur PKI      ]  |
+----------------------------+
| Contact (complète)         |
| [Message] [Code recruteur] |
| Nom *                      |
| [______________________]   |
| …                          |
| [Envoyer]  (pleine largeur)|
+----------------------------+
```

Sur mobile, des boutons lancent les commandes courantes sans clavier. Les champs de formulaire occupent toute la largeur, avec des zones tactiles de 44 px au moins.

Écart avec le site actuel : au lieu d'un bouton « Menu » et d'une liste déroulante de filtres, les liens de navigation et les boutons de filtre passent à la ligne. Le résultat reste sans défilement horizontal à 360 px (E1) ; le menu replié reste une option.

## Direction visuelle

Implémentée dans [src/index.css](../src/index.css). Règles d'usage : [ui.ux.md](ui.ux.md).

- Thème sombre de type terminal, demandé dans le cahier des charges.
- Un seul élément fort : le terminal. Le reste est sobre.
- **Polices** (auto-hébergées dans `public/fonts/`, licence OFL) : `National Park` (400, 700) pour le texte courant et les titres ; `Red Hat Mono` (400) réservée au terminal et au code.
- **Focus et mouvement** : contour `:focus-visible` de 3 px en `brass` (`#e3b758`, décalage 3 px) ; `scroll-behavior: auto` si `prefers-reduced-motion: reduce`.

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
