# dsh-demurrage-ledger

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (adapted for `0.4.1-alpha.1` PTC default mode) · Node `^24.22.3 || >=26.13.1` · Offline local read-only plugin
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> npm total downloads: **5,678** (2026-10-07 to 2026-12-21, [official API](https://api.npmjs.org/downloads/point/2026-10-07:2026-12-21/dsh-demurrage-ledger); raw npm count incl. CI/mirrors/bots)
<!-- /automd:npm-downloads -->

## Overview

`dsh-demurrage-ledger` is an offline, read-only DeepSeek Harness (DSH) checking plugin for shipping, customs, and supply-chain settlement teams. It reads a JSON or YAML container demurrage ledger (header plus one row per container) and evaluates 7 data-driven rules (`DL-001` through `DL-007`) covering container/B/L traceability, date ordering, overdue-day arithmetic, fee multiplication, 3-letter currency codes, container number uniqueness, and leftover template placeholders, returning row-and-column findings.

![dsh-demurrage-ledger tool card screenshot](docs/assets/dsh-demurrage-ledger-tool-card-2026-12-13.png)

## Quick Start

### 1. Install the Plugin

```bash
dsh plugin --profile <name> add dsh-demurrage-ledger
```

### Try this first after install

> 用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。

*(Bundled sample: `samples/quickstart/input/DL-001-unsafe.json`)*


Or install from the Git channel:

```bash
dsh plugin --profile <name> add github:PerryLink/dsh-demurrage-ledger
```

### 2. Run the Offline Quickstart Check

Build the package and run the bundled quickstart fixture (`samples/quickstart/input/DL-001-unsafe.json`):

```bash
pnpm install && pnpm run build
node samples/quickstart/run.mjs
```

Expected summary output: `demurrage_ledger: 1 issue(s) — error 0, warn 1, info 0` (`skipped: 1`).

![Quickstart run screenshot](docs/assets/quickstart.png)

### 3. Invoke Inside a DSH Session

Ask DeepSeek Harness to run `demurrage_ledger` on your ledger:

```text
Run demurrage_ledger on samples/quickstart/input/DL-001-unsafe.json.
```

## Core Capabilities

- **7 Data-Driven Ledger Rules (`DL-001`–`DL-007`)**: Checks container/B/L presence, start vs. return date validity, overdue day calculation (`returnAt − startAt − freeDays`), amount calculation (`overdueDays × rate`), 3-letter uppercase currency codes (GB/T 12406), unique container numbers, and placeholder tokens in notes.
- **Bilingual Column Normalization**: Recognizes Chinese and English aliases (ignoring case, whitespace, underscores, and hyphens) across 10 canonical fields while reporting findings with the ledger's original headers.
- **Explicit Skip Accounting**: Missing columns, disabled rules, or incomplete arithmetic inputs are listed in `skipped[]` with reasons so empty `issues[]` are never misread as a clean audit.
- **Citation & Wording Guards**: Validates rule metadata and severity caps (`derived-from-principle` capped at `warn`) at load time and emits non-fatal parser `warnings`.

## How It Works

![dsh-demurrage-ledger workflow diagram](docs/assets/dsh-demurrage-ledger-flow-v5-light.svg)

1. Reads the JSON or YAML ledger from `file` or inline `material` without modifying source files.
2. Normalizes bilingual column headers into 10 canonical fields and collects non-fatal parsing notes in `warnings`.
3. Runs enabled rules from `rules/demurrage-ledger.yaml`, emitting located findings into `issues[]` and unrunnable checks into `skipped[]`.
4. Returns a structured `markdown` report, `reportJson`, and `summary` counts.

## Commands, Tools & UI

The plugin registers 1 read-only (`R0`) tool in DeepSeek Harness:

| Tool Name | Permission Level | Purpose |
| --- | --- | --- |
| `demurrage_ledger` | `R0` (read-only) | Reads a local JSON/YAML demurrage ledger and returns row-level discrepancy findings and summary counts |

For full tool parameters, column mappings, and all 7 rule definitions, see [docs/configuration.md](docs/configuration.md).

## Configuration

Key plugin configuration options are summarized below:

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `rulesFile` | `string` | `rules/demurrage-ledger.yaml` | Path to the YAML rule pack relative to the plugin root |
| `disabledRules` | `string[]` | `[]` | Rule IDs to disable (reported in `skipped`) |
| `onlyRules` | `string[]` | `[]` | Allowlist of rule IDs to run; empty runs all rules |
| `skipNotes` | `string` | `""` | Optional note appended to each `skipped` reason |
| `timeoutMs` | `number` | `120000` | Cooperative timeout budget in milliseconds |

See [docs/configuration.md](docs/configuration.md) for full configuration examples and rule-level parameters (`tolerance`, `pattern`, `terms`).

## Security Boundaries, Permissions & Known Limitations

- **Read-Only & Offline**: Reads only caller-provided files or inline text; never writes to disk, accesses the network, or calls external models.
- **No Built-In Carrier Tariffs**: Free days and daily rates depend on carrier tariffs and contracts; the plugin checks internal arithmetic only and does not determine liability, rate fairness, or waiver eligibility.
- **Tiered Demurrage Rates**: Progressive tiered rates cannot be represented in a single `rate` column and will trigger `DL-004`; disable `DL-004` or enter an average rate with a note.
- **Wall-Clock Dates**: Dates are compared as provided without timezone conversion; adjust `DL-003` tolerance or disable it for business-day or hourly billing.

## Compatibility

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0` (adapted for `0.4.1-alpha.1` PTC default mode)
- **Node.js**: `^24.22.3 || >=26.13.1` (pure ESM)
- **Reference Basis**: GB/T 12406 (currency code format) and ledger arithmetic/traceability principles

## Extensions & Advanced Usage

- **Custom Rule Packs**: Copy `rules/demurrage-ledger.yaml` to customize tolerances (`DL-003`, `DL-004`), currency patterns (`DL-005`), or placeholder terms (`DL-007`), then set `rulesFile`.
- **Focused Batch Runs**: Use `onlyRules` to restrict monthly ledger audits to core arithmetic checks.
- **Uninstall**: Run `dsh plugin --profile <name> remove dsh-demurrage-ledger` or remove the entry from your profile patch.

## FAQ

**1. Does a skipped rule mean the ledger passed that check?**  
No. Missing columns, disabled rules, or incomplete fields are recorded in `skipped[]` with explanations; an empty `issues[]` means only that executed rules found no discrepancies.

**2. How should I handle tiered carrier rates with `DL-004`?**  
Add `"DL-004"` to `disabledRules`, or enter the blended average rate and note the tiered schedule in the remarks column.

**3. What if the same container appears on two rows due to split returns?**  
`DL-006` flags duplicate container numbers for manual confirmation; keep both rows if valid and document the split return in the notes column.

## Ecosystem & Interoperability

This plugin belongs to the PerryLink DSH plugin family and registers only the namespaced `demurrage_ledger` tool without occupying shared service keys, slots, or routes. Browse the full 99-plugin catalog in [docs/family.md](docs/family.md).

## Development & License

### Local Development & Verification

```bash
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` executes `typecheck`, `test`, `check:citations`, `check:readmes`, `verify:self-contained`, and `check:lockfile`.

### License

Licensed under the [Apache-2.0](LICENSE) License.

<!-- automd:footer -->
