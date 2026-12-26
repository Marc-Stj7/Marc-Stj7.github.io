# ADR-0009 — Hébergement gratuit : GitHub Pages, Render et Neon

- **Statut :** Acceptée (21/12/2026).
- **Contexte :** Budget nul, aucune carte bancaire, candidatures dans 6 jours. Comparatif et sources dans [15-hebergement-gratuit.md](../15-hebergement-gratuit.md).
- **Décision :**
  - Site : GitHub Pages (inchangé).
  - API : service web gratuit de Render, construit depuis `server/`.
  - Base : offre gratuite de Neon (PostgreSQL 16, TLS), avec un rôle applicatif sans droits de structure.
- **Alternatives écartées :**
  - *PostgreSQL gratuit de Render* : la base expire après 30 jours.
  - *Oracle Cloud Always Free* : carte bancaire exigée ; gardé pour une future version Docker complète.
  - *Koyeb* : carte ou empreinte bancaire signalée.
- **Conséquences :**
  - Mise en veille de l'API (réveil d'environ une minute) : sans effet sur la lecture grâce à l'ADR-0007 ; préchauffage à l'ouverture du contact.
  - Aucune tâche planifiée gratuite : la purge des empreintes IP (RG-24) tourne dans l'API, au démarrage puis toutes les 6 heures.
  - Les offres gratuites changent : relire les sources avant chaque mise en ligne ; l'image Docker reste prête.
