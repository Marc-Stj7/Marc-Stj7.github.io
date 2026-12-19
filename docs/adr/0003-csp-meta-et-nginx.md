# ADR-0003 — Double portage de la CSP (`<meta>` et Nginx)

- **Statut :** Acceptée
- **Contexte :** GitHub Pages ne permet pas de configurer les en-têtes HTTP de réponse (`Content-Security-Policy`, `X-Frame-Options`, `Strict-Transport-Security`, etc.), contrairement à la vitrine conteneurisée Nginx ([infra/nginx.conf](../../infra/nginx.conf)). Par ailleurs, Mermaid injecte des styles en ligne dans les SVG générés.
- **Décision :**
  - Injecter une balise `<meta http-equiv="Content-Security-Policy">` au build via un plugin Vite dans [vite.config.ts](../../vite.config.ts) pour la version GitHub Pages.
  - Maintenir la même politique (augmentée de `frame-ancestors 'none'`, ignoré dans une balise `<meta>`) dans [infra/nginx.conf](../../infra/nginx.conf) avec les autres en-têtes de sécurité.
  - Autoriser `'unsafe-inline'` uniquement sur `style-src` (jamais sur `script-src`).
- **Alternatives écartées :**
  - *Abandonner la CSP sur GitHub Pages* : affaiblirait la protection XSS côté production principale.
  - *Remplacer GitHub Pages par un hébergeur tiers* : sort de la contrainte d'hébergement gratuit déjà retenue.
- **Conséquences :**
  - Deux endroits doivent rester synchronisés lors de toute évolution de la CSP (un contrôle automatisé est listé comme amélioration dans [09-tests-recette.md](../09-tests-recette.md)).
  - Les en-têtes `frame-ancestors`, `X-Frame-Options`, `Permissions-Policy`, `COOP` et `HSTS` ne s'appliquent qu'à la version Docker/Nginx.
