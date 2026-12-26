# ADR-0008 — Fastify et TypeScript pour l'API

- **Statut :** Acceptée (21/12/2026).
- **Contexte :** L'API est petite (une quinzaine de routes), hébergée gratuitement avec mise en veille, donc souvent démarrée à froid. Le backend Java et Spring Boot est la spécialité affichée, mais le site est déjà en TypeScript.
- **Décision :**
  - Fastify 5 en TypeScript strict (NodeNext), avec `@fastify/cors`, `@fastify/rate-limit` et le pilote `pg`. Aucun ORM.
  - Validation des entrées par JSON Schema (Ajv intégré), `additionalProperties: false` partout.
  - Architecture en couches : routes, domaine, ports (interfaces), dépôts mémoire et PostgreSQL. Les mêmes tests tournent sur les deux dépôts.
  - Les types du catalogue sont recopiés de `src/types/index.ts` ; le format JSON commun garantit la compatibilité.
- **Alternatives écartées :**
  - *Spring Boot* : cohérent avec le profil, mais démarrage à froid plus long et mémoire plus élevée sur une instance gratuite ; deux langages pour un même catalogue.
  - *Express* : validation et limites de débit à assembler soi-même ; Fastify les intègre.
  - *Fonctions serverless* : connexions PostgreSQL plus délicates, limites d'exécution des offres gratuites.
- **Conséquences :**
  - Démarrage rapide et faible empreinte mémoire, adaptés à l'offre gratuite.
  - Le backend Java reste démontré par cypki, l'Orchestrateur PKI et SmartMaterio.
  - Quatre dépendances de production seulement, auditées en CI (`npm audit`).
