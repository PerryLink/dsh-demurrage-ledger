import { readFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import { loadRuleset } from '../src/shared/ruleset.ts'
import { parseMaterial, runCheck } from '../src/model.ts'
import type { TableCheckOptions } from '../src/shared/rows.ts'

const here = dirname(fileURLToPath(import.meta.url))
const rulesPath = join(here, '..', 'rules', 'demurrage-ledger.yaml')

async function loadPack() {
  return loadRuleset(await readFile(rulesPath, 'utf8'))
}

function runOptions(overrides: Partial<TableCheckOptions> = {}): TableCheckOptions {
  return {
    plugin: 'dsh-demurrage-ledger',
    checkedAt: '2026-12-14T00:00:00.000Z',
    disabledRules: [],
    onlyRules: [],
    ...overrides,
  }
}

async function run(material: unknown, overrides: Partial<TableCheckOptions> = {}) {
  const pack = await loadPack()
  return runCheck(parseMaterial(JSON.stringify(material), 'inline'), pack, runOptions(overrides))
}

describe('regression: missing comparison date', () => {
  it('records DL-002 as skipped when the return date has no value', async () => {
    const material = { rows: [{ 箱号: 'C-1', 起算日期: '2026-01-01', 还箱日期: '' }] }
    const report = await run(material, { onlyRules: ['DL-002'] })
    expect(report.issues.filter((issue) => issue.ruleId === 'DL-002')).toHaveLength(0)
    expect(report.skipped.some((entry) => entry.rule === 'DL-002')).toBe(true)
  })
})
