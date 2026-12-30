# 📦 Formats d'import et d'export

> **Version affichée dans ce portfolio :** seules les parties réalisées de Quizy sont présentées ici. Le document complet, avec ce qui est prévu, est dans le [dépôt public](https://github.com/Marc-Stj7/quizy-platform).

---

## 1. Vue d'ensemble

| Fichier | Format | Import web | Import CLI | Export | Usage |
|---------|--------|:----------:|:----------:|:------:|-------|
| Questions | CSV v2 (`;`) | ✅ | ✅ | ✅ | Saisie dans un tableur |
| Questions | JSON v1 | ✅ (converti) | ✅ (converti) | — | Compatibilité |
| Taxonomie | JSON `react-quiz/taxonomy` | ✅ (lecture) | ✅ | ✅ | Structure, glossaire, examens et examens blancs |

## 2. Conventions communes

| Sujet | Règle |
|-------|-------|
| Encodage | UTF-8. Les CSV exportés commencent par un BOM (`﻿`) pour qu'Excel affiche les accents. Le BOM est accepté à l'import. |
| Noms de champs | `snake_case` dans les fichiers, `camelCase` dans le code. La conversion se fait uniquement dans `src/formats/`. |
| Langues | Suffixes `_en` et `_fr`. Au moins une langue complète par question (RG-22). |
| Codes | `^[A-Z0-9][A-Z0-9_-]{1,23}$` (domaine, cours, œuvre, section). |
| Mots-clés | `^[a-z0-9]+(-[a-z0-9]+)*$`, 2 à 40 caractères. |
| Index de réponse | 0 à 3, **toujours dans l'ordre d'origine** des propositions du fichier, jamais dans l'ordre mélangé affiché (ADR-16). |
| Dates | ISO 8601 UTC. Export : `2026-11-29T11:12:45.120Z`. Import : avec ou sans millisecondes. |
| Mise en forme | Texte brut. Seul le code en ligne entre accents graves (`` `nmap -sS` ``) est interprété. Aucun HTML, aucune URL active. |
| Champs inconnus | Ignorés à l'import et **non conservés** (SECURITY.md R8). |
| Limites | 2 Mo et 1 000 questions par fichier (RG-21). |

---

## 3. Questions — JSON v2

### 3.1 Exemple

```json
{
  "format": "react-quiz/questions",
  "schema_version": "2.0",
  "exported_at": "2026-11-29T11:30:00.000Z",
  "title_en": "CEH 312-50 practice bank",
  "title_fr": "Banque d'entraînement CEH 312-50",
  "language_primary": "en",
  "language_secondary": "fr",
  "pass_threshold_percent": 70,
  "taxonomy": {
    "domain_code": "SEC",
    "course_code": "CEH",
    "work_code": "CEH-312-50"
  },
  "questions": [
    {
      "id": "CEH-M03-001",
      "section_code": "M03",
      "difficulty": "moyen",
      "keywords": ["nmap", "syn-scan"],
      "context_en": null,
      "context_fr": null,
      "question_en": "What does the Nmap `-sS` option do?",
      "question_fr": "Que fait l'option Nmap `-sS` ?",
      "options_en": [
        "Half-open SYN scan: the TCP handshake is never completed",
        "Full TCP connect scan",
        "UDP port scan",
        "ICMP ping only, no port scan"
      ],
      "options_fr": [
        "Scan SYN semi-ouvert : la poignée de main TCP n'est jamais terminée",
        "Scan TCP connect complet",
        "Scan des ports UDP",
        "Ping ICMP sans scan de ports"
      ],
      "correct_answer_index": 0,
      "explanation_en": "An open port replies SYN/ACK and Nmap sends RST. Requires root. Full connect scan is `-sT`.",
      "explanation_fr": "Sur un port ouvert, la cible répond SYN/ACK et Nmap envoie RST. Ce scan demande des privilèges root. Le scan connect complet est `-sT`."
    }
  ]
}
```

### 3.2 Champs de l'en-tête

| Champ | Type | Obligatoire | Règle |
|-------|------|:-----------:|-------|
| `format` | chaîne | ✅ | Exactement `react-quiz/questions` |
| `schema_version` | chaîne | ✅ | `2.0` (`1.x` déclenche la conversion, §9) |
| `exported_at` | date | — | Rempli à l'export |
| `title_en`, `title_fr` | chaîne | Au moins un | 1 à 120 caractères |
| `language_primary` | `en` \| `fr` | — | Défaut : `en` si les questions ont l'anglais, sinon `fr` (RG-34) |
| `language_secondary` | `en` \| `fr` \| `null` | — | Différente de la principale |
| `pass_threshold_percent` | entier | — | 0 à 100. Défaut : seuil de l'œuvre, sinon 50 (RG-13) |
| `taxonomy` | objet | Web : — · CLI : ✅ | Codes existants (RG-31). Absent dans le web : quiz rangé dans « Quiz importé ». |
| `questions` | tableau | ✅ | 1 à 1 000 éléments |

### 3.3 Champs d'une question

| Champ | Type | Obligatoire | Règle |
|-------|------|:-----------:|-------|
| `id` | chaîne | ✅ | Unique dans le fichier, `^[A-Za-z0-9_-]{1,40}$` |
| `section_code` | chaîne | — | Section existante de l'œuvre |
| `difficulty` | `facile` \| `moyen` \| `difficile` | ✅ | |
| `keywords` | tableau de chaînes | — | 0 à 10, au format mot-clé, dans le vocabulaire de l'œuvre (RG-33) |
| `context_en`, `context_fr` | chaîne \| `null` | — | ≤ 2 000 caractères (cas pratique) |
| `question_en`, `question_fr` | chaîne | Au moins une langue | 1 à 500 caractères |
| `options_en`, `options_fr` | 4 chaînes | Avec la langue de l'énoncé | 1 à 200 caractères, distinctes, non vides |
| `correct_answer_index` | entier | ✅ | 0 à 3 |
| `explanation_en`, `explanation_fr` | chaîne \| `null` | — | ≤ 1 000 caractères |

Une langue est **complète** si l'énoncé et les 4 propositions sont présents. Une langue partielle (énoncé sans propositions) est une erreur.

## 4. Questions — CSV v2

- Séparateur `;`, guillemets doubles `"` autour des champs qui contiennent `;`, `"` ou un saut de ligne (un `"` interne est doublé).
- Première ligne : en-têtes, dans n'importe quel ordre. Les colonnes absentes sont vides.
- La taxonomie (domaine, cours, œuvre) est donnée **par ligne** : un même fichier peut couvrir plusieurs œuvres.
- La bonne réponse est une **lettre** `A` à `D` (plus lisible dans un tableur), convertie en index 0 à 3.
- Les mots-clés sont séparés par `|`.

| Colonne | Obligatoire |
|---------|:-----------:|
| `id` | ✅ |
| `domain_code`, `course_code`, `work_code` | CLI : ✅ · Web : — |
| `section_code`, `keywords`, `difficulty` | `difficulty` ✅ |
| `question_en`, `option_a_en`, `option_b_en`, `option_c_en`, `option_d_en`, `explanation_en`, `context_en` | Au moins une langue complète |
| `question_fr`, `option_a_fr`, `option_b_fr`, `option_c_fr`, `option_d_fr`, `explanation_fr`, `context_fr` | |
| `correct` | ✅ (`A`, `B`, `C` ou `D`) |

```csv
id;domain_code;course_code;work_code;section_code;difficulty;keywords;question_fr;option_a_fr;option_b_fr;option_c_fr;option_d_fr;correct;explanation_fr
CEH-M04-001;SEC;CEH;CEH-312-50;M04;moyen;snmp|enumeration;Sur quel port et protocole un agent SNMP reçoit-il les requêtes ?;UDP 161;UDP 162;TCP 161;TCP 389;A;"UDP 162 sert aux traps ; chaînes par défaut « public » et « private »."
```

Une cellule qui commence par `=`, `+`, `-` ou `@` est écrite avec une apostrophe devant (SECURITY.md R10), retirée à l'import : un export se relit à l'identique.

Les erreurs CSV indiquent le **numéro de ligne** du fichier (en-tête = ligne 1).

---

## 8. Taxonomie — espace de travail CLI

Fichier `taxonomy.json` à la racine de l'espace de travail (par défaut `public/banks/`).

```json
{
  "format": "react-quiz/taxonomy",
  "schema_version": "2.0",
  "updated_at": "2026-11-29T09:00:00.000Z",
  "domains": [
    { "code": "SEC", "name_en": "Cybersecurity", "name_fr": "Cybersécurité", "keywords": ["malware", "cryptography"] }
  ],
  "courses": [
    { "code": "CEH", "domain_code": "SEC", "name_en": "Certified Ethical Hacker", "name_fr": "Certified Ethical Hacker", "keywords": ["pentest"] }
  ],
  "works": [
    {
      "code": "CEH-312-50", "course_code": "CEH",
      "name_en": "EC-Council CEH exam 312-50", "name_fr": "Examen EC-Council CEH 312-50",
      "language_primary": "en", "pass_threshold_percent": 70,
      "file": "ceh-312-50.questions.json",
      "question_count": 95,
      "keywords": ["nmap", "syn-scan", "sqlmap"],
      "sections": [ { "code": "M03", "name_en": "Scanning Networks", "name_fr": "Scan de réseaux", "order": 3, "question_count": 10 } ]
    }
  ],
  "glossary": [
    { "term": "syn-scan", "label_en": "SYN scan", "label_fr": "Scan SYN",
      "definition_en": "Port scan that only sends the first packet of the TCP handshake.",
      "definition_fr": "Scan de ports qui n'envoie que le premier paquet de la poignée de main TCP." }
  ]
}
```

Le web lit `taxonomy.json` au démarrage, puis le fichier de questions d'une œuvre **seulement quand elle est choisie** (catégorie de l'accueil, examen blanc ou entraînement lancé).

**`question_count`** (œuvre et section, entier de 0 à 1 000, facultatif) donne le nombre de questions de la banque. Le site s'en sert pour afficher les catégories et la couverture des examens sans lire les banques.

- `npm run count:banks` l'écrit pour toutes les œuvres : à lancer après chaque ajout ou retrait de questions.
- `qz validate --all` refuse un nombre différent de celui de la banque.
- S'il manque pour une œuvre ou l'une de ses sections, le site lit la banque de cette œuvre pour compter.

### 8.1 Examens (`exams`)

```json
"exams": [
  {
    "code": "CEH-V13",
    "course_code": "CEH",
    "provider": "EC-Council",
    "official_code": "312-50",
    "version": "v13",
    "name_en": "Certified Ethical Hacker v13 exam",
    "name_fr": "Examen Certified Ethical Hacker v13",
    "languages": ["en"],
    "question_count": 125,
    "duration_minutes": 240,
    "pass_threshold_percent": 70,
    "question_format": "single-choice",
    "allow_back_navigation": true,
    "allow_flagging": true,
    "breaks_allowed": false,
    "source_works": ["CEH-312-50"],
    "note_fr": "Seuil variable selon la forme d'examen ; 70 % retenu pour l'entraînement. Poids du CEH Exam Blueprint v5.0.",
    "note_en": null,
    "blueprint": [
      {
        "group_code": "B2",
        "name_en": "Reconnaissance",
        "name_fr": "Reconnaissance",
        "weight_percent": 17,
        "selectors": [ { "work_code": "CEH-312-50", "section_codes": ["M02", "M03", "M04"], "keywords": [] } ]
      }
    ]
  }
]
```

| Champ | Règle |
|-------|-------|
| `code` | Format des codes ; unique parmi les examens |
| `course_code` | Cours existant |
| `languages` | Langues de l'épreuve réelle (`en`, `fr`) ; la première est la langue imposée en mode strict |
| `question_count`, `duration_minutes` | Entiers ; 1 à 1 000 questions, 1 à 600 minutes |
| `pass_threshold_percent` | 0 à 100 |
| `question_format` | `single-choice` (seul format pris en charge, RG-22) |
| `allow_back_navigation`, `allow_flagging`, `breaks_allowed` | Règles de passage appliquées en mode strict (RG-64) |
| `source_works` | Œuvres existantes |
| `blueprint` | Au moins un groupe ; poids entiers de 1 à 100 dont la **somme vaut 100** (RG-61). Un examen en construction (blueprint vide ou incomplet) est accepté dans l'espace de travail mais inutilisable : `qz validate` refuse de le publier et la page Examens ne le propose pas (UC-31) |
| `blueprint[].selectors` | Œuvre (parmi `source_works`), sections (vide = toutes), mots-clés (vide = tous) |

L'**allure** affichée (« ≈ 1 min 55 par question ») se déduit : `duration_minutes × 60 / question_count`.

### 8.2 Examens blancs (`simu_exams`)

```json
"simu_exams": [
  {
    "code": "CEH-BLANC-60",
    "exam_code": "CEH-V13",
    "name_fr": "Demi-examen par tranches",
    "name_en": "Half exam in batches",
    "mode": "training",
    "question_count": 60,
    "duration_minutes": null,
    "pass_threshold_percent": null,
    "segment_size": 20,
    "max_break_minutes": 10,
    "sampling": "blueprint",
    "prefer_unseen": true,
    "language": null,
    "feedback_mode": "end",
    "presentation_mode": "interactive"
  }
]
```

| Champ | Règle |
|-------|-------|
| `exam_code` | Examen existant |
| `mode` | `strict` ou `training` (RG-64) |
| `question_count` | `null` = celui de l'examen |
| `duration_minutes` | `null` = au prorata de l'examen (RG-62) |
| `pass_threshold_percent` | `null` = celui de l'examen |
| `segment_size` | Doit valoir 0 en mode strict si `breaks_allowed` est faux |
| `sampling` | `blueprint` (RG-63) ou `uniform` |
| `prefer_unseen` | RG-65 |
| `language` | `null` = première langue de l'examen |
| `feedback_mode` | `end` en mode strict ; `end` ou `immediate` en training |
| `presentation_mode` | `interactive` en mode strict ; les deux en training |

---

## 9. Compatibilité avec la version 1

### 9.1 Fichiers v1 reconnus

| Fichier | Forme v1 | Reconnu par |
|---------|----------|-------------|
| Questions JSON | Objet `{ "format": "react-quiz/questions", "version": 1, "title", "passThreshold", "createdAt", "questions": [ … ] }`, **ou** tableau nu de questions | `version === 1` ou tableau ; `schema_version: "1.x"` reste accepté |
| Questions CSV | En-tête `categorie;difficulte;question;option_a;option_b;option_c;option_d;bonne_reponse;explication` | Présence des colonnes `question` et `bonne_reponse` |
| Résultats JSON | `{ "format": "react-quiz/resultats", "version": 1, … }` | Page Scores, « Consulter un résultat exporté » |

Une question v1 : `{ "id"?, "category"?, "difficulty", "question", "options": [4], "correctIndex", "explanation"?, "points" }`. Limites v1 d'origine : 1 Mo, 500 questions, énoncé 300 caractères, proposition 150, explication 500, identifiant 50. Depuis la v2, les limites communes s'appliquent (§2, RG-21, RG-22) ; un identifiant v1 peut garder jusqu'à 50 caractères dans l'application web.

### 9.2 Correspondance des champs

| v1 | v2 |
|----|----|
| `question`, `options`, `explanation` | `question_fr`, `options_fr`, `explanation_fr` (la v1 était en français) |
| `correctIndex` ; CSV `bonne_reponse` (A à D) | `correct_answer_index` ; CSV `correct` |
| `difficulte` (CSV) | `difficulty` |
| `id` absent | `import-001`, `import-002`… dans l'ordre du fichier |
| `category` | Ignoré à la validation v2 ; dans le web, la catégorie d'une banque est le code de son cours en minuscules (`JAVASCRIPT` → `javascript`) |
| `title`, `passThreshold` | `title_fr`, `pass_threshold_percent` |
| `points` | Ignoré : déduit de la difficulté (RG-05) |

- La banque intégrée de la v1 (120 questions) est devenue 4 œuvres v2 : `JAVASCRIPT-BASES`, `REACT-BASES`, `HTML-CSS-BASES` et `CULTURE-BASES` (domaines `DEV` et `GEN`), dans `public/banks/`.
- Le web importe un fichier v1 ou v2 et le convertit en mémoire.
- `qz validate fichier-v1.json` et `qz validate fichier-v1.csv` acceptent les fichiers v1 ; `qz import fichier-v1.json --work CODE` les enregistre en v2.
- Les résultats v1 restent consultables ; les champs v2 absents s'affichent « Non disponible ».

## 10. Messages d'erreur

Chaque erreur indique **où** (question n° ou ligne n°), **quel champ** et **comment corriger** :

| Cas | Message |
|-----|---------|
| Œuvre inconnue (CLI) | `Question 3 (CEH-M03-003) : l'œuvre « CEH-312-50 » n'existe pas. Créez-la : qz work create --course CEH --code CEH-312-50 --name "…"` |
| Langue incomplète | `Question 12 : options_fr contient 3 propositions au lieu de 4.` |
| Mot-clé hors vocabulaire | `Question 7 : le mot-clé « syn_scan » n'est pas au bon format (attendu : syn-scan).` |
| Bonne réponse CSV | `Ligne 9 : la colonne correct vaut « 2 » ; utilisez A, B, C ou D.` |
| Taille | `Le fichier fait 3,1 Mo ; la limite est de 2 Mo.` |
