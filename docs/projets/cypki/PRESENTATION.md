# Cypki : une PKI complète en ligne de commande

> **Créer, gérer et vérifier des certificats numériques sans maîtriser OpenSSL.**
> Projet Java 21 · Code source privé · Démonstration sur demande

`Java 21` `Bouncy Castle` `Maven` `Picocli` `JLine` `JUnit 5` `X.509` `PKI`

---

## Fiche projet

| | |
|---|---|
| **Nom** | Cypki |
| **Type** | Application en ligne de commande et shell interactif |
| **Domaine** | Cybersécurité, cryptographie, gestion de certificats |
| **Auteur** | Marcel M. Sotodji |
| **Cadre** | Projet de diplôme |
| **Période** | 2026 |
| **État** | MVP terminé en juillet 2026, en cours de stabilisation |
| **Code source** | Privé |

## Le problème

Une PKI (infrastructure à clés publiques) permet de prouver l'identité d'un serveur, d'une personne ou d'un appareil. La gérer avec OpenSSL demande des commandes longues et de suivre soi-même les fichiers, les clés et la hiérarchie. Une erreur de durée, d'algorithme ou de protection de clé peut avoir de lourdes conséquences.

## La solution

Cypki remplace ces manipulations par des commandes simples, organisées autour d'un arbre de confiance :

```mermaid
flowchart TD
    S["🌱 Seed<br/>Root CA"] --> B1["🌿 Branch<br/>CA serveurs"]
    S --> B2["🌿 Branch<br/>CA utilisateurs"]
    B1 --> L1["🍃 Leaf<br/>api.demo.test"]
    B2 --> L2["🍃 Leaf<br/>alice"]

    classDef racine fill:#d2f4d9,stroke:#1a7f37,color:#033a16
    classDef branche fill:#ddf4ff,stroke:#0969da,color:#0a3069
    classDef feuille fill:#fff1c2,stroke:#bf8700,color:#4d2d00
    class S racine
    class B1,B2 branche
    class L1,L2 feuille
```

## Fonctionnalités

- **Autorités de certification** : racine et intermédiaires, en RSA ou en courbes elliptiques
- **Certificats finaux** : serveur, client, e-mail et signature de code, avec noms alternatifs (SAN)
- **Révocation** : CRL publiées par la racine et les branches
- **Vérification** : signature, dates, révocation et chaîne de confiance complète
- **Documents** : signature, chiffrement, ou les deux en une seule commande
- **Workspaces** : plusieurs PKI séparées sur la même machine, avec mode lecture seule
- **Diagnostic** : `cypki doctor` signale les certificats expirés et renvoie un code utilisable par une CI
- **Cartographie** : vue de la PKI en texte, JSON ou Graphviz
- **Audit** : journal JSON des opérations, en ajout seul
- **Shell interactif** : navigation par contexte, inspirée de Metasploit
- **Deux langues** : messages en français et en anglais

## Démonstration

Sorties réelles de Cypki sur une PKI fictive, raccourcies (chemins et logs retirés).

**Créer la PKI**

```console
$ cypki seed create demo-root --cn "Demo Root CA" --org "Demo Corp" --country SN --days 3650 --password-file r.txt --batch
Root CA 'demo-root' créée | Série : D94BD8EC... | Expire : 2036-12-25

$ cypki branch create --name demo-tls --cn "Demo TLS CA" --parent demo-root --org "Demo Corp" --country SN --days 1825 --path-len 0 --password-file b.txt --parent-password-file r.txt
Branch CA 'demo-tls' créée | Parent : demo-root | Expire : 2031-12-27

$ cypki leaf create --name api.demo.test --branch demo-tls --server-auth --san dns:api.demo.test --days 365 --password-file b.txt
Certificat 'api.demo.test' créé | Branch : demo-tls | Expire : 2027-12-28
```

**Vérifier un certificat, avec Cypki puis avec OpenSSL**

```console
$ cypki leaf verify api.demo.test
Certificat valide (364 jours restants)
     Signature : OK (SHA256WITHRSA)
     Chaîne    : api.demo.test → demo-tls → demo-root

$ openssl verify -CAfile root.crt.pem -untrusted branch.crt.pem leaf.crt.pem
leaf.crt.pem: OK
```

**Signer et chiffrer un document, puis le relire**

```console
$ cypki document sign-encrypt --in contrat.txt --out contrat.enc --sign-key alice --recipient api.demo.test --password-file b.txt
  [+] Signé et chiffré

$ cypki document decrypt-verify --in contrat.enc --out clair.txt --decrypt-key api.demo.test --verify-cert alice --password-file b.txt
  [+] Signature valide (alice — SHA256withECDSA)
  [+] Succès : Déchiffré et vérifié
```

Le fichier obtenu est identique à l'original.

## Architecture

Projet Maven multi-modules. La cryptographie, la logique métier, le stockage et les interfaces sont séparés.

```mermaid
flowchart TD
    CLI["CLI<br/>Picocli"] --> SVC
    SH["Shell interactif<br/>JLine"] --> SVC
    SVC["Services métier"] --> CRY["Cryptographie<br/>Bouncy Castle"]
    SVC --> REP["Stockage fichier"]
    SVC --> AUD["Journal d'audit"]
    SVC --> IO["Formats<br/>PEM, DER, PKCS#12"]

    classDef ui fill:#ddf4ff,stroke:#0969da,color:#0a3069
    classDef coeur fill:#d2f4d9,stroke:#1a7f37,color:#033a16
    classDef infra fill:#fff1c2,stroke:#bf8700,color:#4d2d00
    class CLI,SH ui
    class SVC coeur
    class CRY,REP,AUD,IO infra
```

| Domaine | Technologies |
|---------|--------------|
| Langage et build | Java 21, Maven |
| Cryptographie | Bouncy Castle 1.78.1 |
| Interface | Picocli, JLine |
| Données et logs | Jackson (JSON), Logback |
| Tests | JUnit 5, Mockito, OpenSSL pour l'interopérabilité |

## Choix de sécurité

- Clés privées écrites en PKCS#8, chiffrées en AES-256-CBC
- Documents chiffrés en AES-256-GCM, avec une clé à usage unique protégée par RSA-OAEP
- Taille minimale de clé : RSA 2048 bits ; RSA 4096 par défaut pour la racine
- Vérification de chaîne selon le standard PKIX, avec contrôle de révocation à chaque niveau
- Signature des CRL vérifiée avant usage
- Mots de passe gérés en `char[]`, avec effacement de la mémoire après écriture des clés

## En chiffres

| Mesure (décembre 2026) | Valeur |
|--------|-------:|
| Tests automatisés, sans échec (1 ignoré) | 296 |
| Vérifications de bout en bout avec OpenSSL (Windows) | 55 |
| Lignes de code Java (hors tests) | environ 12 000 |
| Lignes de tests | environ 3 900 |
| Modules contenant du code | 11 |
| Commandes principales | 11 |

## Défis techniques

**Des tests verts, mais un build rouge.** Le shell ouvrait le terminal du système et perturbait l'outil qui pilotait les tests. Solution : injecter le terminal, réel en production et en mémoire pendant les tests.

**Un JAR qui démarre, mais refuse de chiffrer.** Le JDK d'Oracle vérifie la signature des fournisseurs de cryptographie, et l'assemblage en un seul JAR la supprime. Solution : charger d'abord les JAR Bouncy Castle d'origine.

**Un mot de passe modifié en silence.** Le lanceur Windows supprimait les `!` des arguments. Solution : retirer l'option batch en cause et vérifier la commande complète, pas seulement le code Java.

**Une révocation invisible.** Un certificat révoqué n'apparaissait pas dans la liste publiée, car le nom de la CA était comparé dans deux ordres différents. Solution : comparer le contenu des noms, puis vérifier le résultat avec un outil indépendant, OpenSSL.

## Compétences démontrées

- **Sécurité** : PKI, X.509, chaînes de confiance, signature, chiffrement hybride
- **Java** : architecture modulaire, injection de dépendances, conception testable
- **Qualité** : tests unitaires et d'intégration, interopérabilité, analyse de cause racine
- **Outils** : conception de CLI, Maven, scripts Windows et Linux
- **Documentation** : architecture, guides utilisateur et administrateur

## Limites et suite

Cypki convient aujourd'hui à l'apprentissage, aux démonstrations et aux tests, pas encore à une PKI de production. Les prochaines étapes sont l'intégration continue et le renforcement de la protection des clés, puis une API REST et un répondeur OCSP.

## Pourquoi le code est privé

Le code source n'est pas public. Sur demande, je peux proposer :

- une démonstration en direct ;
- une présentation de l'architecture ;
- une revue commentée d'extraits choisis, en partage d'écran.
