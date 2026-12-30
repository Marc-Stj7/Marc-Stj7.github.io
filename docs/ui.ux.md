# Charte UX et UI

Version 1.0 du 21/12/2026. Elle décrit **comment le site se comporte et à quoi il ressemble**, pour que chaque nouvel écran (formulaires, administration) reste cohérent avec l'existant. Maquettes : [04-wireframes.md](04-wireframes.md). Ton et messages : [identity.md](identity.md).

## Principes d'expérience

| Principe | Application |
|---|---|
| Comprendre en 10 secondes | Titre, domaines, devise et projets phares visibles sans défiler sur un écran large |
| Prouver en 3 minutes | Fiche projet toujours dans le même ordre : problème, architecture, décisions, code, preuves |
| Statique d'abord | Rien d'affiché n'attend le serveur ; seuls les envois de formulaire l'attendent |
| Honnêteté visible | « Simulation » signalée ; rôle de l'IA et avancement affichés seulement s'ils sont confirmés |
| Clavier et lecteur d'écran d'abord | Tout est utilisable sans souris ; chaque changement d'état est annoncé |
| Un seul élément fort | Le terminal attire l'œil ; le reste est sobre |
| Rien de caché dans le navigateur | Aucun cookie, aucun stockage local de secret ; codes et jetons en mémoire seulement |

## Fondations visuelles

### Couleurs (tokens Tailwind de `src/index.css`)

| Token | Rôle | Règle |
|---|---|---|
| `petrol` | Fond principal (bleu nuit ; le nom du token vient de la première palette) | — |
| `deep` | Surfaces sombres : terminal, code, diagrammes, texte sur bouton principal | — |
| `line` | Bordures | Jamais pour du texte (contraste insuffisant) |
| `paper` | Texte principal | — |
| `mist` | Texte secondaire, aides de champ | — |
| `brass` | Accent : bouton principal, focus, principe de travail | Une action principale par zone |
| `azure` | Icônes de navigation, trait de la barre | Jamais pour une action principale |
| `seal` | Erreur, alerte | Toujours avec une icône et un texte |
| `valid` | Succès, avancement | Toujours avec une icône et un texte |

Contrastes vérifiés (WCAG 2.1, AA au minimum, AAA pour la plupart) : voir le tableau de [04-wireframes.md](04-wireframes.md). Aucune couleur en dur dans les composants : seulement les tokens.

### Typographie

| Usage | Police | Graisse |
|---|---|---|
| Texte courant, titres | National Park | 400, 700 |
| Terminal, code, identifiants | Red Hat Mono | 400 |

Corps de texte à 17 px (`1.0625rem`), interligne 1,6. Titres équilibrés (`text-wrap: balance`). Polices auto-hébergées : aucune requête vers un service tiers.

### Espacements et mise en page

- Conteneur `wrap` : 76 rem au plus, marges latérales de 1,25 rem.
- Zones tactiles de 44 px au moins (`min-h-11`, utilitaire `btn`).
- Projets phares en cartes : 1 colonne, puis 2 à partir de 768 px et 3 à partir de 1024 px ; les autres projets en cartes sur 2 colonnes.
- Rayon de 4 px, bordure de 1 px `line` : un style d'outil, pas de carte arrondie.

### Icônes

`lucide-react`, importées une à une. Une icône accompagne un texte ; seule, elle a un `aria-label`. Icônes d'état : succès `CheckCircle`, erreur `AlertTriangle`, information `Info`, attente `Loader` (animation coupée si `prefers-reduced-motion`).

**Icône de projet** : une par projet (`src/data/projectIcons.ts`), dans une tuile `brass` sur `petrol`, toujours à côté du titre. Pas d'emoji : son dessin change d'un appareil à l'autre.

### Mouvement

Chaque animation montre quelque chose ; elle ne décore pas. Code commun : `src/utils/motion.ts`. Tout est coupé si `prefers-reduced-motion` vaut `reduce`, et rien n'est masqué sans JavaScript.

Apparition au défilement : chaque bloc ou carte monte de 20 px avec un fondu de 500 ms, une seule fois, en cascade de 70 ms entre cartes voisines (`revealSections`). Le titre principal n'attend pas.

| Où | Ce qui bouge | Ce que cela dit |
|---|---|---|
| Bannière | La boucle Dev et Ops se trace une fois | La sécurité relie les deux moitiés |
| Bannière puis barre | Au défilement, la barre glisse par-dessus la bannière, qui s'efface ; tout revient en haut de page | La navigation prend le relais |
| Icônes de la bannière | L'icône se lève, son nom sort au coin haut droit | Le nom de la technologie |
| Nuage de l'accueil | Les cinq principes de sécurité tournent autour, un tour en 30 s ; pause au survol, par un bouton et hors de l'écran | Ce que la sécurité protège |
| Terminal | Les lignes arrivent une à une | La commande répond |
| Pipeline | La flèche « shift left » se trace de droite à gauche | La sécurité remonte du contrôle à la conception |
| Filtres | Les cartes glissent vers leur place | Ce qui reste et ce qui part |
| En-tête | Trait de lecture, lien de la section en cours | Où l'on en est dans la page |

Durées de 180 à 500 ms, uniquement sur `transform` et `opacity` pour rester fluide (exception : le tracé de la boucle, 2 × 700 ms, une seule fois ; et l'orbite de l'accueil, continue mais lente, avec un bouton pause).

## Composants

| Composant | Existant | Règles |
|---|---|---|
| Carte et étiquette | `card`, `tag` | Même carte dans toutes les sections : icône `azure`, titre, texte ; `brass` au survol si elle s'ouvre |
| Bouton | `btn`, `btn-main` | Un seul `btn-main` par zone ; libellé verbe + objet (« Ouvrir le coffre ») ; désactivé pendant un envoi |
| Filtre | Boutons à état `aria-pressed` | L'état actif figure dans l'URL ; « Tous » remet à zéro |
| Carte projet | `ProjectGrid` | Titre précis, sous-titre, catégorie ; cadre, dates et avancement seulement s'ils sont confirmés |
| Fenêtre | `Dialog` (élément `dialog`) | Focus piégé, Échap ferme, focus rendu à l'élément d'origine, fondu de 180 ms coupé si mouvement réduit |
| Terminal | `Terminal` | Sorties annoncées (`aria-live="polite"`) ; boutons de commandes sur mobile |
| Document | `DocumentViewer`, `MarkdownView` | Sommaire, tableaux, code, Mermaid ; liens externes en https seulement |
| Champ de formulaire | À créer (phase 3) | Voir ci-dessous |
| Message d'état | À créer (phase 3) | Voir ci-dessous |

### Formulaires (phase 3)

- Libellé visible au-dessus du champ (jamais un simple texte indicatif) ; `*` pour obligatoire, expliqué en haut du formulaire.
- Types adaptés : `type="email"`, `autocomplete="name"`, `autocomplete="email"`, `autocomplete="organization"`.
- Limites affichées et appliquées (`maxlength`) : nom 100, sujet 150, message 5 000 avec compteur.
- Validation à la sortie du champ puis à l'envoi ; message d'erreur sous le champ, relié par `aria-describedby` ; focus sur le premier champ invalide.
- Champ piège : hors écran, `tabindex="-1"`, `autocomplete="off"`, `aria-hidden="true"`. Heure d'ouverture du formulaire gardée en mémoire pour `elapsedMs`.
- Texte de confidentialité court, avant le bouton : ce qui est conservé, combien de temps, comment la réponse arrive.

### États d'un envoi

| État | Couleur | Icône | Texte | Annonce |
|---|---|---|---|---|
| Envoi | `mist` | `Loader` | « Envoi… » | `role="status"` |
| Réveil du serveur (après 5 s) | `mist` | `Info` | « Le serveur se réveille, cela peut prendre jusqu'à une minute. » | `role="status"` |
| Succès | `valid` | `CheckCircle` | « Message reçu. Je vous réponds par e-mail. » | `role="status"` |
| Champ invalide (400) | `seal` | `AlertTriangle` | `sendFailureLabels.invalid` | `role="alert"` |
| Trop d'envois (429) | `seal` | `AlertTriangle` | `sendFailureLabels['rate-limited']` | `role="alert"` |
| Délai dépassé | `seal` | `AlertTriangle` | `sendFailureLabels.timeout` | `role="alert"` |
| Réseau coupé | `seal` | `AlertTriangle` | `sendFailureLabels.network` | `role="alert"` |
| Erreur serveur | `seal` | `AlertTriangle` | `sendFailureLabels.server` | `role="alert"` |

Les textes d'échec existent déjà dans `src/services/dataProvider.ts` : l'écran les réutilise, il n'en invente pas d'autres. Après un échec, les champs saisis sont conservés.

### États vides et absences

| Situation | Affichage |
|---|---|
| Aucun REX publié | Section et commande `rex` masquées |
| Projet sans document | Raison confirmée (dépôt privé, confidentiel, non rédigé) ou « Aucun document n'a encore été ajouté » |
| Champ non confirmé | Bloc masqué sur le site ; « À compléter » dans les documents |
| Filtre sans résultat | Phrase qui le dit, et bouton « Tous » |
| Version statique | Section Contact réduite aux liens publics, sans formulaire inactif |

## Accessibilité (WCAG 2.1 AA)

| Critère | Mise en œuvre |
|---|---|
| Clavier | Ordre de tabulation logique ; lien d'évitement « Aller au contenu » ; aucun piège hors des fenêtres |
| Focus visible | Contour de 3 px `brass`, décalé de 3 px, sur tout élément actif |
| Contrastes | 4,5:1 au moins pour le texte ; `line` réservé aux bordures |
| Mouvement | `prefers-reduced-motion` : défilement instantané, aucune animation |
| Lecteurs d'écran | Titres hiérarchisés ; `aria-live` pour le terminal ; `role="status"` ou `role="alert"` pour les formulaires |
| Couleur | Jamais seule : couleur + icône + texte |
| Langue | `lang="fr"` ; les identifiants techniques en `translate="no"` |
| Zoom | Lisible à 200 % ; aucun défilement horizontal à 360 px (E1) |

## Responsive

| Largeur | Comportement |
|---|---|
| Moins de 768 px | Une colonne ; bannière réduite au nom et au domaine ; menu replié jusqu'à 1023 px ; boutons de filtre qui passent à la ligne ; boutons de commandes sous le terminal ; champs et boutons pleine largeur |
| 768 à 1023 px | Projets phares sur deux colonnes ; accueil empilé (texte puis terminal) |
| 1024 px et plus | Navigation dépliée ; accueil en deux colonnes (texte, terminal) |

## Administration (phase 3)

- Écran séparé (`#admin`), absent de la navigation publique.
- Jeton saisi masqué, gardé en mémoire, jamais dans l'URL ni le stockage du navigateur ; bouton « Quitter » qui l'efface.
- Seules les transitions permises sont proposées (RG-21, RG-26) ; une action destructrice (supprimer un projet) demande une confirmation qui nomme l'objet.
- Les erreurs de validation de l'API s'affichent en liste au-dessus du formulaire, telles quelles.
- Dates affichées au format français (`21/12/2026 10:02`), en heure de Dakar (UTC).

## Contrôles avant de livrer un écran

1. Parcours complet au clavier, focus toujours visible.
2. Lecture avec un lecteur d'écran (NVDA ou Orca) des états d'envoi.
3. Largeur 360 px sans défilement horizontal.
4. Mode mouvement réduit activé : aucune animation.
5. Tous les textes relus selon [identity.md](identity.md) (vouvoiement, aucun superlatif).
6. `npm run lint`, `npm test`, `npm run build`, puis les tests navigateur.
