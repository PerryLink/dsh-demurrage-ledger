# Screenshot Storyboard — `dsh-demurrage-ledger`

## Existing Visual Assets (Preserved)

| Asset Path | Role | Status |
| --- | --- | --- |
| `docs/assets/dsh-demurrage-ledger-tool-card-2026-12-13.png` | Primary README tool-card showcase | Preserved |
| `docs/assets/dsh-demurrage-ledger-flow-v5-light.svg` | End-to-end ledger verification workflow diagram | Preserved |
| `docs/assets/quickstart.png` | Offline quickstart run screenshot | Preserved |
| `docs/social-preview.png` | Repository social preview banner | Preserved |

## Reproducible Capture Plan (1440×900, Sanitized)

1. **Shot 1 — Tool Card Overview**: Run `demurrage_ledger` on `samples/quickstart/input/DL-001-unsafe.json` with prompt `用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。` showing `1 issue(s) — error 0, warn 1, info 0` and `skipped: 1`.
2. **Shot 2 — Row & Column Findings**: Capture the Markdown table highlighting `locator`, `found`, `expected`, and `fix` for arithmetic/date discrepancies.
3. **Shot 3 — Skipped & Disclaimer Guard**: Capture the `skipped[]` explanation and non-verdict disclaimer block.
4. **Sanitization**: Use bundled synthetic fixtures only; mask any real vessel names, container/B/L numbers, carrier tariffs, or absolute local paths.
