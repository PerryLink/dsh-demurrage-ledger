// Eleven-language README sync gate: verifies all 11 standard hyphenated README
// files exist and share section-count parity, install command parity, the
// canonical 11-language switcher, and configuration-table key parity.
// Section headings may be translated; README.md is the source of truth.
import { readFileSync, existsSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)))
const FILES = [
  'README.md',
  'README-zh-TW.md',
  'README-en.md',
  'README-ja.md',
  'README-ko.md',
  'README-hi.md',
  'README-es.md',
  'README-pt.md',
  'README-fr.md',
  'README-de.md',
  'README-ru.md',
]
const INSTALL_COMMAND = 'dsh plugin --profile <name> add dsh-demurrage-ledger'
const CANONICAL_SWITCHER =
  '[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)'

const HEADER_CELLS = new Set([
  'Key', 'Flag', 'Option', 'Name', 'Setting', 'Field',
  '键', '配置键', '配置项', '参数', '选项', '字段',
  'Clave', 'Chave', 'कुंजी',
])
const SEPARATOR_ROW_RE = /^\|\s*:?-{2,}:?\s*(?:\|\s*:?-{2,}:?\s*)+\|?\s*$/u

const failures = []
const read = (file) => {
  const filePath = path.join(root, file)
  if (!existsSync(filePath)) {
    failures.push(`${file} is missing`)
    return ''
  }
  const text = readFileSync(filePath, 'utf8')
  if (text.trim() === '') {
    failures.push(`${file} is empty`)
    return ''
  }
  return text
}

const sectionCount = (text) => (text.match(/^## /gmu) ?? []).length

const configKeysOf = (text) => {
  const lines = text.split(/\r?\n/u)
  const start = lines.findIndex((line) => /^##\s+(?:Configuration|配置)\s*$/u.test(line))
  if (start === -1) return []
  const end = lines.findIndex((line, index) => index > start && /^##\s+/u.test(line))
  const section = lines.slice(start, end === -1 ? undefined : end)
  const keys = []
  for (let i = 0; i < section.length; i++) {
    const line = section[i]
    if (!line.startsWith('|')) continue
    if (SEPARATOR_ROW_RE.test(line)) continue
    const nextLine = section[i + 1]
    if (nextLine && SEPARATOR_ROW_RE.test(nextLine)) continue
    const cells = line.split('|').map((cell) => cell.trim())
    const key = cells[1]
    if (key === undefined || key === '' || HEADER_CELLS.has(key) || /^[\s:-]+$/u.test(key)) continue
    const tokens = [...key.matchAll(/`([^`]+)`/gu)].map((match) => match[1])
    if (tokens.length > 0) keys.push(...tokens)
    else keys.push(key)
  }
  return [...new Set(keys)]
}

const contents = FILES.map(read)
const source = contents[0]
if (!source) {
  console.error('readme-sync failed:')
  for (const failure of failures) console.error(`  - ${failure}`)
  process.exit(1)
}
const expectedSections = sectionCount(source)
const expectedKeys = configKeysOf(source)

for (let index = 0; index < FILES.length; index++) {
  const file = FILES[index]
  const text = contents[index]
  if (!text) continue
  const count = sectionCount(text)
  if (count !== expectedSections) {
    failures.push(`${file}: ${count} '## ' sections, expected ${expectedSections}`)
  }
  if (!text.includes(INSTALL_COMMAND)) {
    failures.push(`${file}: missing the install command`)
  }
  if (!text.includes(CANONICAL_SWITCHER)) {
    failures.push(`${file}: missing the canonical 11-language switcher`)
  }
  for (const key of expectedKeys) {
    if (!text.includes(`\`${key}\``)) failures.push(`${file}: missing the config key \`${key}\``)
  }
}

if (failures.length > 0) {
  console.error('readme-sync failed:')
  for (const failure of failures) console.error(`  - ${failure}`)
  process.exit(1)
}
console.log(`readme-sync: all ${FILES.length} READMEs share ${expectedSections} sections, 1 install command, canonical 11-language switcher, and ${expectedKeys.length} config keys`)
