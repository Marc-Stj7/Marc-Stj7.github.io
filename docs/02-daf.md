# 02. Dossier d'architecture fonctionnelle

Version 2.0 du 21/12/2026. Les sections marquées **(version complète)** n'existent que lorsque l'API est configurée (`VITE_API_URL`). Au 21/12/2026, l'API et la couche d'accès aux données du site existent et sont testées (phase 2) ; les écrans de contact et d'administration sont spécifiés ici et maquettés, leur code arrive en phase 3. Les diagrammes UML correspondants sont dans [14-uml.md](14-uml.md).

## Acteurs

| Acteur | Description |
|---|---|
| Visiteur | Toute personne qui consulte le site, sans compte |
| Recruteur | Visiteur qui a reçu, ou demande, un code d'accès au coffre |
| Administrateur | Le propriétaire du site, seul détenteur du jeton d'administration |
| Planificateur | Minuterie interne de l'API qui purge les empreintes IP : au démarrage, puis toutes les 6 heures (version complète) |

## Cas d'utilisation

| Réf. | Cas | Acteur | Version |
|---|---|---|---|
| UC-01 | Consulter le profil et utiliser le terminal | Visiteur | Les deux |
| UC-02 | Parcourir et filtrer les projets, ouvrir une fiche | Visiteur | Les deux |
| UC-03 | Filtrer par compétence | Visiteur | Les deux |
| UC-04 | Lire un document | Visiteur | Les deux |
| UC-05 | Ouvrir le coffre recruteur | Recruteur | Les deux |
| UC-06 | Envoyer un message | Visiteur | Complète |
| UC-07 | Demander un code d'accès | Recruteur | Complète |
| UC-08 | Compter une consultation anonyme | Visiteur (implicite) | Complète |
| UC-09 | S'authentifier par jeton | Administrateur | Complète |
| UC-10 | Traiter les messages | Administrateur | Complète |
| UC-11 | Traiter les demandes d'accès | Administrateur | Complète |
| UC-12 | Gérer les projets (brouillon, publication, suppression) | Administrateur | Complète |
| UC-13 | Exporter le catalogue publié | Administrateur | Complète |
| UC-14 | Consulter statistiques et journal d'audit | Administrateur | Complète |
| UC-15 | Purger les empreintes IP | Planificateur | Complète |

### Fiches détaillées

**UC-06, Envoyer un message.** Précondition : version complète. Scénario : le visiteur ouvre le formulaire, saisit nom, e-mail, organisation (facultative), sujet et message, puis envoie. Le site affiche « Envoi… », puis « Message reçu. Je vous réponds par e-mail. ». Variantes : serveur endormi (message d'attente, jusqu'à une minute), champ invalide, trop d'envois, réseau coupé (un message par cas, voir [ui.ux.md](ui.ux.md)). Règles : RG-20, RG-22, RG-23, RG-24, RG-27.

**UC-07, Demander un code d'accès.** Même déroulé, avec l'organisation obligatoire et le poste facultatif. Le code n'est jamais produit par le serveur : l'administrateur le génère hors ligne (`scripts/encrypt-vault.mjs`) puis l'envoie par e-mail. Règles : RG-22 à RG-26.

**UC-10, Traiter les messages.** L'administrateur liste les messages par statut, en lit un, le marque traité après avoir répondu par e-mail, puis l'archive. Un message indésirable passe en `spam`. Règles : RG-21, RG-31.

**UC-12, Gérer les projets.** L'administrateur crée ou modifie un projet (validation complète, liste des problèmes en cas d'erreur), choisit brouillon ou publié, ou le supprime. Un brouillon est invisible du public et absent de l'export. Règles : RG-01 à RG-08, RG-31.

**UC-13, Exporter le catalogue.** L'administrateur lance l'export ; il reçoit le catalogue publié, son empreinte SHA-256 et le nombre de projets. L'export est tracé. Règles : RG-05, RG-29, RG-31.

## Règles de gestion

### Contenu (les deux versions)

| Réf. | Règle |
|---|---|
| RG-01 | Un fait non confirmé ne s'affiche pas : le champ ou le bloc est masqué. Seule exception : les commandes `cypki` du terminal, qui disent que la sortie réelle reste à compléter. |
| RG-02 | Un identifiant est stable : minuscules, chiffres et tirets (`spring-boot`). |
| RG-03 | Un semestre n'existe que pour un projet académique ou de diplôme. |
| RG-04 | Les dates d'un projet sont au format `AAAA-MM`, dans l'ordre début, fin du MVP, fin. |
| RG-05 | Un projet non publié est invisible du public et absent de l'export ; ses compétences, documents et outils aussi, s'ils ne servent qu'à lui. |
| RG-06 | Une compétence est prouvée par au moins un projet. |
| RG-07 | Un outil cité par un projet est déclaré une seule fois ; un outil n'est publié que s'il est utilisé. |
| RG-08 | Un document appartient à un seul projet. |
| RG-09 | Le fichier local `docs/05-contenu.md` (réponses d'entretien) n'est jamais publié, ni dans le site, ni dans le catalogue, ni en base. |
| RG-10 | La démonstration `cypki` du terminal est une simulation, et l'écran le dit. |
| RG-11 | Un titre de projet est un nom précis, jamais « Projets Angular » ou « Scripts ». |
| RG-12 | Le rôle de l'IA et l'avancement d'un projet ne s'affichent que s'ils sont confirmés. |
| RG-13 | Un retour d'expérience d'entretien ne cite aucune entreprise ni personne, ni aucun détail qui permettrait de les reconnaître. |

### Échanges avec les visiteurs (version complète)

| Réf. | Règle |
|---|---|
| RG-20 | Un message comporte nom (1 à 100 caractères), e-mail valide, sujet (1 à 150), message (10 à 5 000) et, en option, l'organisation. Tout autre champ est refusé. |
| RG-21 | Cycle d'un message : `new` → `read` ou `spam` ; `read` → `handled` ou `spam` ; `handled` → `archived`. Toute autre transition est refusée (409). |
| RG-22 | Anti-spam : si le champ piège est rempli ou si le formulaire est envoyé moins de 3 secondes après son ouverture, rien n'est enregistré, et la réponse est la même (202) pour ne rien apprendre au robot. |
| RG-23 | 5 envois de formulaire par 10 minutes et par adresse ; 60 événements par minute ; 60 requêtes d'administration par minute. |
| RG-24 | L'adresse IP n'est jamais stockée, seulement une empreinte SHA-256 salée, effacée après 30 jours. |
| RG-25 | Aucun code recruteur n'est stocké côté serveur ; le statut `code-sent` trace seulement l'envoi. |
| RG-26 | Cycle d'une demande d'accès : `pending` → `accepted` ou `refused` ; `accepted` → `code-sent` ou `refused` ; `code-sent` → `expired`. |
| RG-27 | La réponse à un visiteur se fait par e-mail, hors du site. Le site n'envoie aucun e-mail automatique (phase 4 au plus tôt). |
| RG-28 | Les statistiques sont des compteurs agrégés par jour, type d'événement et cible : aucun cookie, aucun identifiant, aucune adresse. Rien n'est envoyé si le navigateur signale Do Not Track ou Global Privacy Control. |

### Administration (version complète)

| Réf. | Règle |
|---|---|
| RG-29 | L'export ne contient que le contenu publié ; son empreinte SHA-256 et son nombre de projets sont enregistrés. |
| RG-30 | Seule l'empreinte SHA-256 d'un jeton est stockée ; le jeton reste dans KeePassXC. Un jeton a une date d'expiration et peut être révoqué. |
| RG-31 | Chaque modification d'administration est tracée : action, entité, identifiant, date, administrateur. |
| RG-32 | Le jeton ne transite que dans l'en-tête `Authorization` ; il n'est jamais écrit dans une URL, un journal ou le stockage du navigateur. |

## Navigation

Barre fixe : Pipeline, Projets, Compétences, Documents, Labo, Accès recruteur. Un lien d'évitement mène au contenu principal. Version complète : un lien « Contact » s'ajoute.

## Accueil

À gauche : titre, accroche, formation, domaines, boutons « Explorer les projets » et « Me contacter sur LinkedIn ». À droite : le terminal.

## Terminal

| Commande | Effet |
|---|---|
| `help` | Liste les commandes |
| `whoami` | Affiche le profil, la devise et le principe de travail |
| `mindset` | Affiche la posture d'apprentissage, le principe de travail et l'usage de l'IA |
| `cypki --help` | Affiche l'aide réelle de `cypki`, recopiée et signalée comme simulation ; les autres commandes de l'outil sont reconnues, sans sortie |
| `pipeline` | Affiche les 4 phases de travail |
| `opsec` | Explique la gestion des secrets |
| `rex` | Résume les retours d'expérience ; absente tant qu'aucun n'est publié |
| `unlock <code>` | Ouvre le coffre recruteur |
| `clear` | Vide l'écran |

Règles :

- Une commande inconnue propose `help`.
- Flèche haut et flèche bas parcourent l'historique.
- Le code saisi après `unlock` est masqué à l'écran et absent de l'historique.
- Les sorties sont annoncées aux lecteurs d'écran (`aria-live="polite"`).
- Le terminal ne donne accès à aucune information introuvable ailleurs sur la page, hors coffre.

## Pipeline d'ingénierie

La numérotation est justifiée : c'est une séquence. La sécurité n'est pas réservée à la dernière étape (**security by design**) : chaque carte dit ce qu'elle y apporte, et la flèche « shift left » va du contrôle vers la conception.

1. **Conception.** CDC, DAF, DAT et wireframes en Markdown, rédigés puis relus. Sécurité : threat modeling avant d'écrire le code.
2. **Données.** MCD, puis MLD, puis MPD, avant toute création de table ([13-modele-donnees.md](13-modele-donnees.md)). Sécurité : données minimisées, accès décidés.
3. **Réalisation.** Briques critiques écrites à la main ; prototypes assistés par IA, avec audit du code généré. Sécurité : aucun secret dans Git, relecture et tests.
4. **Sécurité.** SBOM, analyse des dépendances (SCA), tests d'infrastructure des conteneurs, secrets gérés dans KeePassXC. Le résultat est confronté au modèle de menaces.

## Projets

Filtres de catégorie : Tous, R&D et PKI, Sécurité opérationnelle, Systèmes et CLI, Assisté par IA, Fondations. Filtre de cadre (académique, diplôme, personnel) dès qu'un projet est classé. Les filtres actifs figurent dans l'URL.

La page montre d'abord les 3 projets phares et 4 autres ; « Voir les autres projets » ou un filtre affiche le reste.

Chaque carte affiche le titre, le sous-titre et, s'ils sont confirmés, le cadre, les dates et l'avancement (En conception, En cours, MVP terminé, Terminé).

Chaque fiche suit le même ordre :

1. Problème métier ou de sécurité
2. Avancement, cadre, dates et rôle de l'IA, s'ils sont confirmés
3. Diagramme d'architecture Mermaid
4. Décisions techniques et leur raison
5. Extrait de code de 15 à 20 lignes
6. Compétences démontrées, preuves de sécurité et livrables disponibles
7. Documents lisibles, ou la raison de leur absence

La fiche s'ouvre dans une fenêtre modale : focus piégé, fermeture avec Échap, retour du focus sur la carte. Si un diagramme échoue, son code source s'affiche.

## Compétences, langues et documents

- **Compétences** : regroupées par domaine (backend, sécurité, gouvernance et risques, DevOps, systèmes, frontend, méthode). Chaque compétence est un bouton qui filtre la liste des projets (`?competence=`) et affiche les projets qui la prouvent. Une compétence sans projet n'existe pas (RG-06).
- **Langues** : liste courte, niveau affiché seulement s'il est confirmé.
- **Documents** : une carte par projet qui a des documents lisibles. Elle ouvre le dossier du projet (paramètre `dossier` de l'adresse), rangé par thème : conception, sécurité et tests, usage. Chaque document se lit sur place (Markdown rendu avec sommaire, tableaux et diagrammes). Les projets dont les documents sont rédigés mais non publiés ont une carte plus petite, qui mène à leur fiche.
- **Centres d'intérêt** : liste courte, avec les compétences et les langues.

## Labo, veille et retours d'expérience

- **R&D :** évolution de `cypki`.
- **Veille :** chaîne d'approvisionnement logicielle (SBOM, SCA), durcissement Docker et Linux, cryptographie, orchestration d'agents IA.
- **REX d'entretiens :** contexte, analyse personnelle, action corrective (RG-13). Tant qu'aucun REX réel n'est fourni, la section et la commande `rex` sont masquées. Règle commune à tout le terminal : une commande sans contenu ou en erreur n'est ni annoncée ni exécutée.

## Coffre recruteur

Trois entrées : lien `#access=<code>`, commande `unlock`, bouton « Accès recruteur ».

| État | Affichage |
|---|---|
| Verrouillé | Bouton dans la barre de navigation |
| Déchiffrement | « Déchiffrement… », bouton inactif |
| Ouvert | Bandeau avec téléphone, e-mail, disponibilités, liens, et bouton « Verrouiller » |
| Échec | « Code non reconnu. Vérifiez qu'il est complet ou demandez-en un nouveau en réponse à ma candidature. » Version complète : lien « Demander un code » |

Le fonctionnement cryptographique est décrit dans [06-securite.md](06-securite.md).

## Contact (version complète)

Deux formulaires dans une même section, ouverts par onglets : « Écrire un message » (UC-06) et « Demander un code recruteur » (UC-07). Le texte d'introduction dit ce qui est conservé, combien de temps, et que la réponse arrive par e-mail. En version statique, la section affiche seulement les liens publics.

Au premier affichage de la section, le site réveille l'API (`/api/health`) pour que l'envoi soit rapide.

## Statistiques (version complète)

Événements comptés : `page_view` (cible : `accueil`), `project_open` (cible : id du projet), `document_open` (cible : id du document), `skill_filter` (cible : id de la compétence). Aucune autre donnée n'est envoyée (RG-28).

## Administration (version complète)

Phase 2 : l'administration se fait par l'API, avec un client HTTP en ligne de commande. Le jeton est lu en saisie masquée et passé par l'entrée standard, jamais en argument :

```bash
read -rs TOKEN
printf 'Authorization: Bearer %s\n' "$TOKEN" | curl -sS -H @- 'https://<api>/api/v1/admin/messages?status=new'
unset TOKEN
```

Phase 3 : écran d'administration dans le site (`#admin`), maquetté dans [04-wireframes.md](04-wireframes.md). Le jeton y reste en mémoire, comme le code du coffre, et disparaît au rechargement (RG-32).

| Écran | Actions |
|---|---|
| Messages | Lister par statut, lire, marquer lu, traité, archivé ou spam |
| Demandes d'accès | Lister, accepter, refuser, marquer « code envoyé », expirer |
| Projets | Lister, créer, modifier, publier ou dépublier, supprimer |
| Export | Lancer l'export, voir l'empreinte, télécharger le JSON |
| Statistiques | Compteurs des 30 derniers jours, par type et cible |
| Journal | 50 dernières actions, plus récentes d'abord |

## Pied de page

Liens GitHub et LinkedIn, technologies du site, SBOM, renvoi vers `infra/`.
