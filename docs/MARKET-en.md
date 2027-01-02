# Demurrage Ledger Check (`dsh-demurrage-ledger`)

## At a Glance

An offline, read-only DeepSeek Harness plugin for shipping, customs, and supply-chain settlement teams. It evaluates 7 data-driven rules (`DL-001`–`DL-007`) against JSON or YAML demurrage ledgers and pinpoints date, overdue-day, amount, currency, and container-number discrepancies by row and column.

## What It Solves

- **Overdue-day and fee arithmetic**: Verifies `returnAt − startAt − freeDays` and `overdueDays × rate` row by row to catch spreadsheet formula drift and manual billing errors.
- **Traceability and formatting checks**: Flags missing container or B/L numbers, invalid date ordering, non-3-letter currency codes (GB/T 12406), duplicate container numbers, and leftover placeholder tokens in notes.
- **Bilingual headers and explicit skips**: Normalizes Chinese and English aliases across 10 canonical columns while preserving original headers; unrunnable or disabled checks are reported in `skipped[]` with reasons.

## Key Highlights

- **Read-only and offline**: Registers a single `R0` tool (`demurrage_ledger`) with `network: false`; never writes to disk or calls external models.
- **Customizable rule pack**: Supports `rulesFile`, `disabledRules`, `onlyRules`, `skipNotes`, and `timeoutMs` for tailored audits and tiered-rate adjustments.
- **Bundled offline quickstart**: Ships with `samples/quickstart/input/DL-001-unsafe.json` and `node samples/quickstart/run.mjs` for immediate verification.

## Scope & Boundaries

- Checks internal ledger arithmetic and format completeness only; does not bundle carrier tariffs or free-day schedules and does not judge liability, rate fairness, or waiver eligibility.
- For progressive tiered rates, disable `DL-004` or enter a blended average rate; dates are compared as wall-clock strings without timezone conversion.
