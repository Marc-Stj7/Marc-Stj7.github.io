# theportfolio

Portfolio d'un étudiant en dernière année du cycle ingénieur, Software & DevSecOps : backend Java, PKI, sécurité opérationnelle, gouvernance, Linux et Docker.

Site en React 19, TypeScript et Tailwind CSS, publié sur GitHub Pages. Un coffre recruteur se déchiffre dans le navigateur (PBKDF2, AES-256-GCM).

Deux versions, un même code :

| Version | Contenu | Hébergement |
|---|---|---|
| Statique | Tout le site, sans serveur | GitHub Pages |
| Complète (en cours : l'API est testée, les écrans restent à faire) | Le même site, plus contact, demandes de code recruteur, statistiques anonymes et administration (API Fastify et PostgreSQL, dossier `server/`) | GitHub Pages, Render et Neon, offres gratuites |

## Lancer

Prérequis : Node.js `>=22` (version utilisée en CI et Docker : **Node 26**).

```bash
npm ci
npm run dev
```

Contrôles : `npm run lint`, `npm test`, `npm run build`. Le build produit aussi l'inventaire des composants, `dist/sbom.json` (CycloneDX).

Avec Docker : `docker compose -f infra/docker-compose.yml up --build`, puis http://localhost:8080.

## Lancer la version complète

```bash
cd server
npm ci
npm test             # tests en mémoire ; TEST_DATABASE_URL=… pour une base PostgreSQL jetable
npm run dev          # API sur http://localhost:3000, stockage en mémoire sans DATABASE_URL
```

Puis, à la racine : `VITE_API_URL=http://localhost:3000 npm run dev`. Base PostgreSQL, migrations, import du catalogue et mise en ligne : [docs/15-hebergement-gratuit.md](docs/15-hebergement-gratuit.md). Version complète sous Docker : `infra/docker-compose.full.yml` (à vérifier avant usage).

## Mettre à jour le coffre recruteur

Préparer un fichier JSON **hors du dépôt** :

```json
{ "phone": "", "email": "", "availability": "", "links": [{ "label": "", "url": "https://" }] }
```

Puis `node scripts/encrypt-vault.mjs <chemin-du-fichier>`. Le script demande les codes en saisie masquée. Voir [docs/06-securite.md](docs/06-securite.md).

## Documentation

- Sommaire complet : [docs/README.md](docs/README.md)
- Architecture des deux versions : [docs/03-dat.md](docs/03-dat.md) · Modèle de données : [docs/13-modele-donnees.md](docs/13-modele-donnees.md) · UML : [docs/14-uml.md](docs/14-uml.md)
- Hébergement gratuit : [docs/15-hebergement-gratuit.md](docs/15-hebergement-gratuit.md) · Identité : [docs/identity.md](docs/identity.md) · Charte UX et UI : [docs/ui.ux.md](docs/ui.ux.md)
- Tests et cahier de recette : [docs/09-tests-recette.md](docs/09-tests-recette.md)
- Déploiement et exploitation : [docs/10-deploiement.md](docs/10-deploiement.md)
- Pipeline CI/CD : [docs/11-cicd.md](docs/11-cicd.md)
- Décisions d'architecture : [docs/adr/README.md](docs/adr/README.md)
- Gabarit de contenu local : [docs/05-contenu.example.md](docs/05-contenu.example.md)
- Contribution : [CONTRIBUTING.md](CONTRIBUTING.md) · Journal : [CHANGELOG.md](CHANGELOG.md)
