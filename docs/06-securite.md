# 06. Sécurité et gestion des secrets

## Coffre recruteur

### But et limites

Le coffre évite la collecte automatique du téléphone, de l'e-mail et des disponibilités, et réserve ces données aux recruteurs contactés.

Le bloc chiffré est public. N'importe qui peut le copier et tester des codes hors ligne, sans limite d'essais. D'où deux règles :

- un code est tiré au hasard, jamais composé de mots (`DAKAR-SEC-2026` est à proscrire) ;
- le coffre ne contient que des informations dont la fuite serait gênante mais supportable.

### Chiffrement

Une clé de données aléatoire chiffre les informations. Chaque code recruteur chiffre sa propre copie de cette clé.

```mermaid
flowchart LR
  A[Code entreprise A] -->|PBKDF2, sel A| KA[Clé A] -->|AES-GCM| W1[Clé de données, copie A]
  B[Code entreprise B] -->|PBKDF2, sel B| KB[Clé B] -->|AES-GCM| W2[Clé de données, copie B]
  W1 --> D[Clé de données]
  W2 --> D
  D -->|AES-256-GCM| V[Données recruteur]
```

| Paramètre | Valeur |
|---|---|
| Dérivation | PBKDF2-HMAC-SHA-256, 600 000 itérations |
| Chiffrement | AES-256-GCM |
| Clé de données | 256 bits aléatoires, nouvelle à chaque génération |
| Sel | 16 octets aléatoires, un par code |
| IV | 12 octets aléatoires, un par chiffrement |
| Code | 128 bits d'entropie au moins : 22 caractères alphanumériques aléatoires ou plus |

Les entrées publiées ne portent aucun nom d'entreprise. La correspondance entre code et entreprise reste dans KeePassXC. Le nombre d'entrées est visible ; on peut ajouter des entrées factices si ce nombre est sensible.

### Créer ou retirer un accès

1. Générer le code dans KeePassXC et l'enregistrer dans le dossier `Portfolio/Recruteurs`.
2. Lancer `scripts/encrypt-vault.mjs`. Il lit les données dans un fichier JSON placé hors du dépôt et demande les codes en saisie masquée, **jamais en argument** : un argument reste dans l'historique du shell et la liste des processus.
3. Vérifier que `src/data/recruiterVault.ts` ne contient que des valeurs Base64, puis publier.
4. Envoyer le lien `https://<username>.github.io/#access=<code>`.

Retirer un code ne supprime pas les versions déjà publiées : elles restent dans l'historique Git et dans d'éventuelles copies. Si une information ne doit plus être accessible, il faut la changer.

### Côté navigateur

- Le fragment `#access=` est lu, puis effacé de l'URL avec `history.replaceState`.
- Code et données restent en mémoire : ni `localStorage`, ni cookie, ni journal de console.
- Recharger la page ou cliquer sur « Verrouiller » referme le coffre.
- Le lien contient le code : qui le reçoit peut ouvrir le coffre.

Mention affichée : « Déchiffré dans votre navigateur avec Web Crypto (AES-256-GCM). Codes générés et conservés hors ligne dans KeePassXC. »

## Politique « aucun secret dans Git »

| Secret | Emplacement |
|---|---|
| Codes recruteurs | KeePassXC |
| Clés SSH | KeePassXC et son agent SSH |
| Mots de passe de bases de données | KeePassXC, puis variables d'environnement |
| Clés racines de PKI | Hors ligne, jamais sur un poste connecté au dépôt |

À mettre en place :

- `.gitignore` : `.env*`, `*.kdbx`, `*.pem`, `*.key`, `*.p12`, `vault.json`
- analyse des secrets avant chaque commit et dans la CI
- protection des secrets activée sur le dépôt GitHub

Le site ne décrit comme pratiques personnelles que celles réellement en place.

## Contrôles avant publication

- [ ] Aucune donnée recruteur en clair dans le dépôt ni dans `dist/`
- [ ] Un mauvais code échoue ; un bloc altéré échoue
- [ ] SBOM généré et dépendances analysées
- [ ] Actions GitHub épinglées par empreinte de commit
- [ ] Image Docker analysée, exécution non-root vérifiée
- [ ] Aucun REX ne permet d'identifier une entreprise
