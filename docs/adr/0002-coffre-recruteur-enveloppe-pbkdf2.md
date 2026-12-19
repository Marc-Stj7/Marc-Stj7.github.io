# ADR-0002 — Coffre recruteur par chiffrement d'enveloppe

- **Statut :** Acceptée
- **Contexte :** Le site est statique et public, mais doit permettre à plusieurs recruteurs disposant chacun d'un code distinct d'accéder aux coordonnées de contact sans les exposer en clair dans le dépôt ni aux robots d'indexation.
- **Décision :**
  - Générer une clé de données aléatoire (256 bits) qui chiffre les coordonnées une fois en AES-256-GCM.
  - Chiffrer une copie de cette clé pour chaque code recruteur via PBKDF2-HMAC-SHA-256 (600 000 itérations, sel de 16 octets, IV de 12 octets).
  - Transmettre le lien magique par fragment `#access=<code>` (jamais `?access=<code>`), effacé aussitôt via `history.replaceState`.
  - Conserver tout en mémoire uniquement (ni `localStorage`, ni cookie, ni log).
- **Alternatives écartées :**
  - *Un seul bloc chiffré par mot de passe* : ne permet qu'un code unique pour tous les recruteurs.
  - *Paramètre de requête `?access=`* : envoyé au serveur et journalisé dans les logs HTTP.
  - *Dépendance crypto externe* : inutile, la Web Crypto API est native dans Node et les navigateurs.
- **Conséquences :**
  - Protection anti-scraping et révocation logique possible à la régénération (hors historique Git déjà publié).
  - Les blocs chiffrés restent publics et exposés au cassage hors ligne : chaque code doit donc être aléatoire (au moins 22 caractères, 128 bits d'entropie).
