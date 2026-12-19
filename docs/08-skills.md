# 08. Skills du projet

Vérification du 19 décembre 2026.

## Quand les utiliser

| Besoin | Skill | Origine |
|---|---|---|
| Rédiger un prompt | `engineering-prompt` | Écrit pour ce projet |
| Architecture, tests, documentation, revue | `engineering:*` | Déjà présent |
| Direction visuelle | `frontend-design` | Déjà présent |
| Accessibilité, critique, textes d'interface | `design:*` | Déjà présent |
| Audit d'ergonomie du code | `web-design-guidelines` | vercel-labs/agent-skills |
| Performance React | `vercel-react-best-practices` | vercel-labs/agent-skills |
| Textes trop « IA » | `stop-slop` | hardikpandya/stop-slop |
| Référencement Google | `seo-audit` | coreyhaines31/marketingskills |
| Visibilité dans les moteurs IA (GEO) | `ai-seo` | coreyhaines31/marketingskills |
| Bannières et miniatures | `canvas-design` | anthropics/skills |
| Word, Excel, PowerPoint, PDF | `docx`, `xlsx`, `pptx`, `pdf` | Déjà présents |
| Vérification dans un navigateur | `agent-browser`, ou le plugin `playwright` | vercel-labs/agent-browser ; Microsoft |

## Versions copiées dans `.claude/skills/`

| Dépôt | Commit |
|---|---|
| anthropics/skills | `c82f95bc9d46711013adb11f692bcd915f559ce0` |
| vercel-labs/agent-skills | `18e8440f8e9eebe072fe1617bf19af957e942a97` |
| vercel-labs/agent-browser | `bc164e7293773c52daa7444d79984543099a5c2f` |
| hardikpandya/stop-slop | `8da1f030185bdfe8471220585162991eaeb970e9` |
| coreyhaines31/marketingskills | `90606af73c0848bc7d86e011a2e305c83961e0b3` |

Les dossiers `evals` n'ont pas été copiés. Une mise à jour demande une nouvelle lecture.

## Contrôles effectués

| Contrôle | Résultat |
|---|---|
| `SKILL.md` de chaque skill ajouté | Lu en entier |
| Fichiers de référence | Analysés par motifs ; lecture complète pour `web-design-guidelines` seulement |
| Caractères invisibles et commentaires masqués | Aucun |
| Nom, description et liens internes | Conformes pour les 8 skills |
| Empreinte de `web-design-guidelines` | Conforme à l'original |
| Script de `ai-seo` | Lu en grande partie : requêtes HTTP et lecture d'un fichier local. Non exécuté |

## Limites

- **`agent-browser`** ne contient qu'un renvoi vers son CLI, qui n'est pas installé. Sans lui, utiliser `playwright`. Il demande aussi à être préféré aux autres outils de navigation : ici, c'est le projet qui décide.
- **`canvas-design`** affirme que l'utilisateur a déjà demandé une retouche. C'est une consigne de style de son auteur, pas une demande réelle.
- **`stop-slop`** vise l'anglais. En français, garder ses principes et ignorer ses règles absolues sur les adverbes et les tirets.
- **`web-design-guidelines`** impose des majuscules de titre à l'anglaise : ne pas l'appliquer au français.
- **`seo-audit` et `ai-seo`** citent des outils payants, dont ceux de leur auteur ou de partenaires. Aucun n'est nécessaire ici.
- **`vercel-react-best-practices`** couvre aussi Next.js : ignorer les règles `server-*`.
