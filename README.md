# theportfolio

Portfolio d'un étudiant en dernière année du cycle ingénieur, Software & DevSecOps : backend Java, PKI, Linux et Docker.

Site statique en React 19, TypeScript et Tailwind CSS, publié sur GitHub Pages. Un coffre recruteur se déchiffre dans le navigateur (PBKDF2, AES-256-GCM).

## Lancer

Prérequis : Node.js `>=22` (version utilisée en CI et Docker : **Node 26**).

```bash
npm ci
npm run dev
```

Contrôles : `npm run lint`, `npm test`, `npm run build`. Le build produit aussi l'inventaire des composants, `dist/sbom.json` (CycloneDX).

Avec Docker : `docker compose -f infra/docker-compose.yml up --build`, puis http://localhost:8080.

## Mettre à jour le coffre recruteur

Préparer un fichier JSON **hors du dépôt** :

```json
{ "phone": "", "email": "", "availability": "", "links": [{ "label": "", "url": "https://" }] }
```

Puis `node scripts/encrypt-vault.mjs <chemin-du-fichier>`. Le script demande les codes en saisie masquée. Voir [docs/06-securite.md](docs/06-securite.md).

## Documentation

- Sommaire complet : [docs/README.md](docs/README.md)
- Tests et cahier de recette : [docs/09-tests-recette.md](docs/09-tests-recette.md)
- Déploiement et exploitation : [docs/10-deploiement.md](docs/10-deploiement.md)
- Pipeline CI/CD : [docs/11-cicd.md](docs/11-cicd.md)
- Décisions d'architecture : [docs/adr/README.md](docs/adr/README.md)
- Gabarit de contenu local : [docs/05-contenu.example.md](docs/05-contenu.example.md)
- Contribution : [CONTRIBUTING.md](CONTRIBUTING.md) · Journal : [CHANGELOG.md](CHANGELOG.md)
