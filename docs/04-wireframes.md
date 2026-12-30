# 04. Wireframes

Version 2.0 du 21/12/2026. Les écrans marqués **(version complète)** n'apparaissent que si l'API est configurée. Les règles de composants, d'états et d'accessibilité sont dans [ui.ux.md](ui.ux.md).

## Page, écran large

```text
+--------------------------------------------------------------------------------+
| MARCEL M. SOTODJI      Java Spring React MySQL PostgreSQL Docker     (Dev∞Ops) |
+--------------------------------------------------------------------------------+
| (MC) MARCODY   Pipeline  Projets  Compétences  Documents  Labo  [Me contacter] |
|                                                    (complète : Contact)        |
+--------------------------------------------------------------------------------+
| Coffre ouvert : Tél. | E-mail | Disponibilités | Dossiers        [Verrouiller] |
| (bandeau affiché seulement après déverrouillage)                               |
+--------------------------------------------------------------------------------+
| Étudiant en Software et DevSecOps    |             Confidentialité             |
| Engineering                          |   Non-répudiation (nuage) Intégrité     |
| Apprendre, désapprendre et           |    Authentification   Disponibilité     |
| réapprendre en continu.              |    (un tour en 30 s)            [II]    |
| Je conçois des logiciels fiables,    | --------------------------------------- |
| sécurisés dès la conception.         | user@devsecops:~$ help                  |
|                                      | whoami  mindset  cypki  pipeline  opsec |
| Backend, PKI, SOC, gouvernance       |                                         |
|                                      | user@devsecops:~$ cypki --help          |
| [Explorer les projets]               | [simulation] …                          |
| [Me contacter sur LinkedIn]          | user@devsecops:~$ _                     |
+--------------------------------------------------------------------------------+
| Pipeline d'ingénierie                                                          |
| <------------------------------------------------------------------ Shift left |
| [1 Conception]   [2 Données]   [3 Réalisation]   [4 Sécurité]                  |
| chaque carte finit par une ligne « sécurité » (security by design)             |
+--------------------------------------------------------------------------------+
| Projets  [Tous] [R&D et PKI] [Sécurité op.] [Systèmes et CLI] [IA] [Fondations]|
|          Cadre : [Tous] [Académiques] [Diplôme] [Personnels]                   |
| +-----------------------+ +-----------------------+ +------------------------+ |
| | cypki (phare)         | | Orchestrateur PKI     | | Quizy (phare)          | |
| | Diplôme · MVP terminé | | (phare) · MVP terminé | | Personnel · MVP        | |
| +-----------------------+ +-----------------------+ +------------------------+ |
| +-----------------------+ +-----------------------+ +------------------------+ |
| | Laboratoire SOC       | | Tests d’intrusion     | | Analyse de risques     | |
| | Wazuh, pfSense…       | | DVWA, Metasploitable  | | ISO 27005 · Académique | |
| +-----------------------+ +-----------------------+ +------------------------+ |
| +-----------------------+ +-----------------------+ +------------------------+ |
| | SmartMaterio          | | EcoPoint              | | Automatisation système | |
| | Académique · S3 · MVP | | MVP terminé           | | en Bash, Python, …     | |
| +-----------------------+ +-----------------------+ +------------------------+ |
| 7 projets d'abord, puis [Voir les 9 autres projets] ; chacun a un nom précis     |
+--------------------------------------------------------------------------------+
| Compétences (par domaine)        | Langues | Centres d'intérêt                 |
| [Backend Java] [PKI] [SOC] [Gouvernance et risques] …                          |
+--------------------------------------------------------------------------------+
| Documents : une carte par projet, puis son dossier ; non publiés à part        |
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
| cypki                                              [Fermer]  |
| Java, Maven, Bouncy Castle, PKI, X.509                       |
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
| 16 projets                | | project_open cypki   9  | | 21/12 09:58 export.create |
| SHA-256 : 3f2a…           | | document_open dat    4  | | …                         |
| [Télécharger le JSON]     | |                         | |                           |
+---------------------------+ +-------------------------+ +---------------------------+
```

Les chiffres de cette maquette sont des exemples de mise en page, pas des mesures.

## Mobile, 360 px

```text
+----------------------------+
| MARCEL M. SOTODJI          |
+----------------------------+
| (MC) MARCODY        [Menu] |
+----------------------------+
| Étudiant en Software et    |
| DevSecOps Engineering      |
| Logiciels fiables,         |
| sécurisés dès la conception|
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
| [Laboratoire SOC        ]  |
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

Écart avec le site actuel : au lieu d'une liste déroulante, les boutons de filtre passent à la ligne. Le résultat reste sans défilement horizontal à 360 px (E1).

## Direction visuelle

Implémentée dans [src/index.css](../src/index.css). Règles d'usage : [ui.ux.md](ui.ux.md).

- Thème sombre de type terminal, demandé dans le cahier des charges.
- Un seul élément fort : le terminal. Le reste est sobre.
- **Polices** (auto-hébergées dans `public/fonts/`, licence OFL) : `National Park` (400, 700) pour le texte courant et les titres ; `Red Hat Mono` (400) réservée au terminal et au code.
- **Focus et mouvement** : contour `:focus-visible` de 3 px en `brass` (`#f6aa23`, décalage 3 px) ; `scroll-behavior: auto` si `prefers-reduced-motion: reduce`.

### Palette et contrastes WCAG 2.1

| Token | Hex | Usage | Contraste sur `petrol` | Contraste sur `deep` |
|---|---|---|---|---|
| `petrol` | `#06152b` | Fond principal | — | — |
| `deep` | `#040d1c` | Surfaces sombres (barre, terminal, code, diagrammes) | — | — |
| `line` | `#2a4668` | Bordures décoratives uniquement (non textuel) | 1,89:1 | 2,01:1 |
| `paper` | `#f4f7fc` | Texte principal | 17,01:1 (AAA) | 18,12:1 (AAA) |
| `mist` | `#aebbd0` | Texte secondaire | 9,41:1 (AAA) | 10,02:1 (AAA) |
| `brass` | `#f6aa23` | Accent, bouton principal, anneau de focus | 9,30:1 (AAA) | 9,91:1 (AAA) |
| `azure` | `#3ea6ff` | Icônes de navigation et trait de la barre | 7,05:1 (AAA) | 7,51:1 (AAA) |
| `seal` | `#f2958a` | Erreurs / alertes | 8,21:1 (AAA) | 8,75:1 (AAA) |
| `valid` | `#86cfab` | Validation / succès | 10,02:1 (AAA) | 10,68:1 (AAA) |

Texte sur bouton principal (`deep` sur `brass`) : **9,91:1** (AAA).

Palette par défaut : B, « MARCODY », relevée sur le logo. Le bouton rond de la barre propose aussi A (pétrole et laiton) et C (claire) ; le choix est gardé dans le navigateur. Un test (`scripts/palettes.test.mjs`) contrôle les contrastes des trois.
