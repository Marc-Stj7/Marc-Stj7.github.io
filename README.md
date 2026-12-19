# theportfolio

Portfolio d'un ingénieur Software & DevSecOps : backend Java, PKI, Linux et Docker.

Site statique en React 19, TypeScript et Tailwind CSS, publié sur GitHub Pages. Un coffre recruteur se déchiffre dans le navigateur (PBKDF2, AES-256-GCM).

## Lancer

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

[docs/README.md](docs/README.md)
