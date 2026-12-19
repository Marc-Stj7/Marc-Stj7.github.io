---
name: engineering-prompt
description: Rédige, relit ou améliore un prompt destiné à Claude Code pour le portfolio (nouveau composant, fiche projet, script, correction, audit). À utiliser quand l'utilisateur demande « écris-moi un prompt », « améliore ce prompt », « prompt engineering », ou veut découper une étape du sprint en tâches.
---

# Engineering prompt

Transforme une intention en un prompt court, vérifiable et sans invention.

## Méthode

1. **Lire la source.** Ouvre la section concernée de `docs/` (index : `docs/README.md`). Le prompt cite le fichier et la section au lieu de recopier leur contenu.
2. **Délimiter un lot.** Un prompt produit un résultat que l'on peut vérifier en une fois. Si deux parties se vérifient séparément, écris deux prompts.
3. **Lister les faits manquants.** Compare la demande à `docs/05-contenu.md` (fichier local, non publié), section « Informations à fournir ». Un fait absent devient une question ou un texte marqué `À compléter`. Il ne devient jamais une valeur plausible.
4. **Écrire le prompt** avec le modèle ci-dessous.
5. **Relire** avec la grille de contrôle.

## Modèle

```text
Objectif : <résultat visible, en une phrase>
Contexte : lis <docs/fichier.md, section X> et <fichiers existants à respecter>
À faire : <fichiers à créer ou modifier, comportement attendu>
Limites : <ce qu'il ne faut pas toucher ; pas de nouvelle dépendance sans accord>
Données : <faits fournis> ; tout le reste est marqué « À compléter »
Vérification : <commande à lancer ou comportement à observer>
Compte rendu : <résultat des vérifications, points restés ouverts>
```

Retire une ligne si elle n'apporte rien.

## Grille de contrôle

- Le résultat attendu peut-il être jugé bon ou mauvais sans débat ?
- Chaque limite a-t-elle une raison ? Donne-la si elle n'est pas évidente.
- Le prompt contient-il un secret (code recruteur, téléphone, mot de passe) ? Si oui, retire-le.
- La vérification teste-t-elle le comportement, et pas seulement la compilation ?
- Reste-t-il un adjectif vague (« propre », « moderne », « parfait ») ? Remplace-le par un critère.

## Exemple

Avant :

> Fais-moi un beau terminal interactif avec cypki.

Après :

```text
Objectif : le visiteur exécute les commandes du portfolio dans un terminal simulé.
Contexte : lis docs/02-daf.md (section Terminal) et src/types/index.ts.
À faire : crée src/components/terminal/Terminal.tsx et commands.ts. Commandes : help, whoami, pipeline, opsec, clear.
Limites : logique des commandes dans commands.ts, sans React, pour pouvoir la tester seule. Ne crée pas encore unlock.
Données : les sorties de cypki ne sont pas connues ; affiche « À compléter ».
Vérification : npm run build, puis au clavier seul : help, commande inconnue, historique avec flèche haut, clear.
Compte rendu : résultat de chaque vérification.
```

## Livraison

Donne le prompt final dans un seul bloc à copier, puis la liste des faits manquants. N'exécute le prompt que si l'utilisateur le demande.
