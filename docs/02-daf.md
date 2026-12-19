# 02. Dossier d'architecture fonctionnelle

## Navigation

Barre fixe : Pipeline, Projets, Lab & REX, Accès recruteur. Un lien d'évitement mène au contenu principal.

## Accueil

À gauche : titre, domaines, devise, boutons « Explorer les projets » et « Lire le manifeste IA ». À droite : le terminal.

## Terminal

| Commande | Effet |
|---|---|
| `help` | Liste les commandes |
| `whoami` | Affiche le profil et la devise |
| `mindset` | Affiche la posture d'apprentissage et l'usage de l'IA |
| `cypki --help`, `cypki status`, `cypki verify` | Affiche une démonstration de `cypki`, signalée comme simulation |
| `pipeline` | Affiche les 4 phases de travail |
| `opsec` | Explique la gestion des secrets |
| `rex` | Résume les retours d'expérience |
| `unlock <code>` | Ouvre le coffre recruteur |
| `clear` | Vide l'écran |

Règles :

- Une commande inconnue propose `help`.
- Flèche haut et flèche bas parcourent l'historique.
- Le code saisi après `unlock` est masqué à l'écran et absent de l'historique.
- Les sorties sont annoncées aux lecteurs d'écran (`aria-live="polite"`).
- Le terminal ne donne accès à aucune information introuvable ailleurs sur la page, hors coffre.

## Pipeline d'ingénierie

La numérotation est justifiée : c'est une séquence.

1. **Conception.** CDC, DAF, DAT et wireframes en Markdown, rédigés puis relus.
2. **Données.** MCD, puis MLD, puis MPD, avant toute création de table.
3. **Réalisation.** Briques critiques écrites à la main ; prototypes assistés par IA, avec audit du code généré.
4. **Sécurité.** SBOM, analyse des dépendances (SCA), tests d'infrastructure des conteneurs, secrets gérés dans KeePassXC.

## Compétences, langues et documents

- **Compétences** : regroupées par domaine. Chaque compétence est un bouton qui filtre la liste des projets (`?competence=`) et affiche les projets qui la prouvent, ouvrables directement. Une compétence sans projet n'existe pas.
- **Langues** : liste courte, niveau affiché seulement s'il est confirmé.
- **Documents** : cartographie de tous les projets, par catégorie. Un clic sur un projet révèle ses documents lisibles (bouton « Visualiser », Markdown rendu dans une fenêtre avec sommaire, tableaux et diagrammes, sans téléchargement, `?doc=`) ou la raison claire de leur absence : dépôt privé, documents confidentiels, rien de rédigé, ou « aucun document ajouté pour l'instant ». Chaque document appartient à un seul projet. La fiche du projet affiche le même bloc.
- **Centres d'intérêt** : liste courte, avec les compétences et les langues.
- Les fiches projet renvoient vers leurs compétences, et les compétences vers leurs projets.

## Projets

Filtres : Tous, R&D et PKI, Systèmes et CLI, Assisté par IA, Fondations. Le filtre actif figure dans l'URL.

Chaque fiche suit le même ordre :

1. Problème métier ou de sécurité
2. Diagramme d'architecture Mermaid
3. Décisions techniques et leur raison
4. Extrait de code de 15 à 20 lignes
5. Preuves de sécurité et livrables disponibles

La fiche s'ouvre dans une fenêtre modale : focus piégé, fermeture avec Échap, retour du focus sur la carte. Si un diagramme échoue, son code source s'affiche.

## Labo, veille et retours d'expérience

- **R&D :** évolution de `cypki`.
- **Veille :** chaîne d'approvisionnement logicielle (SBOM, SCA), durcissement Docker et Linux, cryptographie, orchestration d'agents IA.
- **REX d'entretiens :** contexte, analyse personnelle, action corrective. Aucun nom d'entreprise ni de personne, et aucun détail permettant de les reconnaître.

Tant qu'aucun REX réel n'est fourni, la section est masquée et `rex` indique qu'aucun retour n'est publié.

## Coffre recruteur

Trois entrées : lien `#access=<code>`, commande `unlock`, bouton « Accès recruteur ».

| État | Affichage |
|---|---|
| Verrouillé | Bouton dans la barre de navigation |
| Déchiffrement | « Déchiffrement… », bouton inactif |
| Ouvert | Bandeau avec téléphone, e-mail, disponibilités, liens, et bouton « Verrouiller » |
| Échec | « Code non reconnu. Vérifiez qu'il est complet ou demandez-en un nouveau. » |

Le fonctionnement cryptographique est décrit dans [06-securite.md](06-securite.md).

## Pied de page

Liens GitHub et LinkedIn, technologies du site, renvoi vers `infra/`.
