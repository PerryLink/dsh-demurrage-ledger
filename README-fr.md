# dsh-demurrage-ledger

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (adapté au mode PTC par défaut de `0.4.1-alpha.1`) · Node `^24.22.3 || >=26.13.1` · Plugin local en lecture seule et hors ligne
<!-- /automd:compat -->

## Présentation

`dsh-demurrage-ledger` est un plugin DeepSeek Harness (DSH) local, hors ligne et en lecture seule destiné aux équipes maritimes, douanières et de règlement logistique. Il lit un registre de surestaries/détention en JSON ou YAML et applique 7 règles pilotées par les données (`DL-001` à `DL-007`) vérifiant les numéros de conteneur et de connaissement, l'ordre des dates, le calcul des jours de dépassement et des montants, les codes devise, l'unicité des conteneurs et les marqueurs résiduels ligne par ligne.

![Carte d'outil dsh-demurrage-ledger](docs/assets/dsh-demurrage-ledger-tool-card-2026-12-13.png)

## Démarrage rapide

### 1. Installer le plugin

```bash
dsh plugin --profile <name> add dsh-demurrage-ledger
```

### Première requête à essayer

> Exécute cette vérification sur l'échantillon inclus et indique-moi combien d'écarts sont détectés ainsi que leur gravité.

*(Échantillon inclus : `samples/quickstart/input/DL-001-unsafe.json`)*

### 2. Vérification rapide hors ligne

```bash
pnpm install && pnpm run build
node samples/quickstart/run.mjs
```

Sortie attendue : `demurrage_ledger: 1 issue(s) — error 0, warn 1, info 0` (`skipped: 1`).

![Capture d'exécution rapide](docs/assets/quickstart.png)

### 3. Appeler dans une session DSH

```text
Lance demurrage_ledger sur samples/quickstart/input/DL-001-unsafe.json.
```

## Fonctionnalités clés

- **7 règles pilotées par les données (`DL-001`–`DL-007`)** : présence conteneur/B/L, cohérence des dates, calcul des jours de retard (`returnAt − startAt − freeDays`), calcul du montant (`overdueDays × rate`), codes devise à 3 lettres (GB/T 12406), unicité des conteneurs et détection de placeholders en remarques.
- **Normalisation bilingue des colonnes** : associe les alias chinois et anglais vers 10 champs canoniques tout en conservant les en-têtes d'origine dans le rapport.
- **Transparence des règles ignorées** : colonnes absentes, règles désactivées ou champs incomplets sont listés dans `skipped[]` avec leur raison.
- **Garde-fous de citations et de gravité** : valide les règles et plafonds de gravité (`derived-from-principle` plafonné à `warn`) au chargement.

## Fonctionnement

![Diagramme de flux dsh-demurrage-ledger](docs/assets/dsh-demurrage-ledger-flow-v5-light.svg)

1. Charge en lecture seule le registre JSON/YAML depuis `file` ou le texte `material`.
2. Normalise les en-têtes vers 10 champs canoniques et consigne les avertissements dans `warnings`.
3. Exécute les règles actives de `rules/demurrage-ledger.yaml`, en séparant `issues[]` et `skipped[]`.
4. Retourne le rapport `markdown`, `reportJson` et le récapitulatif `summary`.

## Commandes, outils et interface

Le plugin enregistre 1 outil en lecture seule (`R0`) dans DeepSeek Harness :

| Outil | Niveau de permission | Rôle principal |
| --- | --- | --- |
| `demurrage_ledger` | `R0` (lecture seule) | Lit un registre JSON/YAML local de surestaries et retourne les écarts ligne par ligne |

Voir [docs/configuration.md](docs/configuration.md) pour tous les paramètres et définitions de règles.

## Configuration

Principales options de configuration :

| Option | Type | Défaut | Description |
| --- | --- | --- | --- |
| `rulesFile` | `string` | `rules/demurrage-ledger.yaml` | Chemin du pack YAML de règles relatif à la racine du plugin |
| `disabledRules` | `string[]` | `[]` | IDs des règles à désactiver (rapportées dans `skipped`) |
| `onlyRules` | `string[]` | `[]` | Liste blanche des règles à exécuter ; vide exécute tout |
| `skipNotes` | `string` | `""` | Note ajoutée à chaque motif dans `skipped` |
| `timeoutMs` | `number` | `120000` | Budget de délai coopératif en millisecondes |

Détails complémentaires dans [docs/configuration.md](docs/configuration.md).

## Sécurité, permissions et limites connues

- **Lecture seule et hors ligne** : lit uniquement les entrées fournies ; aucune écriture disque, aucun accès réseau, aucun appel de modèle externe.
- **Aucun barème transporteur intégré** : franchises et tarifs journaliers dépendent des contrats ; le plugin contrôle uniquement la cohérence arithmétique interne.
- **Tarifs par paliers** : les barèmes progressifs déclenchent `DL-004` ; désactivez `DL-004` ou saisissez un taux moyen en le précisant en remarque.
- **Dates sans fuseau horaire** : les dates sont comparées telles quelles sans conversion de fuseau.

## Compatibilité

- **DeepSeek Harness** : `>=0.4.0-rc.1 <0.5.0-0` (adapté au mode PTC par défaut de `0.4.1-alpha.1`)
- **Node.js** : `^24.22.3 || >=26.13.1` (ESM pur)
- **Référence** : GB/T 12406 (codes devise) et principes d'arithmétique et de traçabilité

## Extensions et usage avancé

- **Pack de règles personnalisé** : copiez `rules/demurrage-ledger.yaml`, ajustez les tolérances ou motifs, puis indiquez-le via `rulesFile`.
- **Contrôles ciblés** : utilisez `onlyRules` pour auditer de grands registres mensuels.
- **Désinstallation** : exécutez `dsh plugin --profile <name> remove dsh-demurrage-ledger`.

## FAQ

**1. Une règle présente dans `skipped` signifie-t-elle qu'elle est conforme ?**
Non. Colonnes manquantes ou règles désactivées figurent dans `skipped[]` avec motif ; un `issues[]` vide indique seulement l'absence d'écart sur les règles exécutées.

**2. Comment gérer les tarifs progressifs avec `DL-004` ?**
Ajoutez `"DL-004"` à `disabledRules` ou indiquez le tarif moyen en documentant les paliers en remarque.

**3. `DL-006` signale-t-il un conteneur présent sur deux lignes pour restitution partielle ?**
Oui. `DL-006` signale le doublon pour vérification humaine ; documentez la restitution partielle en remarque si elle est légitime.

## Écosystème et interopérabilité

Membre de la famille de plugins DSH PerryLink, il se combine sans conflit avec `dsh-customs-doc-check` et `dsh-lc-doc-check`. Catalogue complet dans [docs/family.md](docs/family.md).

## Développement et licence

```bash
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` exécute `typecheck`, `test`, `check:citations`, `check:readmes`, `verify:self-contained` et `check:lockfile`. Sous licence [Apache-2.0](LICENSE).
