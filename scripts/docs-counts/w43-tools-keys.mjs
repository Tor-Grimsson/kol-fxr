// compares the tools table in docs/documentation/04-editor/04-tools-and-the-dock.md with the dock's code and the keymap
// run: node _tmp/2026-11-29-plan74/notes/w43-tools-keys.mjs
import { readFileSync } from 'node:fs'
import { SHORTCUTS } from '../../../src/editor/state/keymap.js'

const dock = readFileSync('src/editor/shell/tools/ToolDockEditor.jsx', 'utf8')
const meta = readFileSync('src/editor/state/tools.jsx', 'utf8')
const doc = readFileSync('docs/documentation/04-editor/04-tools-and-the-dock.md', 'utf8')

const label = Object.fromEntries([...meta.matchAll(/^\s{2}(\w+):\s+\{ id: '\w+',\s+label: '([^']+)'/gm)].map((m) => [m[1], m[2]]))
const keyOf = (id) => SHORTCUTS.find((s) => s.id === id)?.combo ?? 'none'
const show = (c) => (c === 'none' ? c : c.replace('Mod+', 'Cmd+'))

/* the dock: read useTools in order */
const body = dock.slice(dock.indexOf('function useTools'), dock.indexOf('export default function'))
const rows = []
/* every fold is one line in useTools: a line with fold( is a fold named by its first tool; a line with a bare variant() is no fold */
for (const line of body.split('\n')) {
  const code = line.replace(/\/\*.*?\*\//g, '')
  if (/divider: true/.test(code)) continue
  const isFold = /fold\(/.test(code)
  const mapped = code.match(/\[((?:'\w+',?\s*)+)\]\.map\(variant\)/)
  const ids = mapped ? [...mapped[1].matchAll(/'(\w+)'/g)].map((m) => m[1]) : [...code.matchAll(/variant\('(\w+)'\)/g)].map((m) => m[1])
  const name = isFold ? label[ids[0]] : 'none'
  for (const id of ids) rows.push({ label: label[id], fold: name, key: show(keyOf(`tool-${id}`)) })
  if (/id: 'node'/.test(code)) rows.push({ label: 'Node select', fold: name, key: show(keyOf('node-edit')) })
}

const table = doc.split('<!-- tools-table:start -->')[1].split('<!-- tools-table:end -->')[0]
const docRows = table.split('\n').filter((l) => l.startsWith('|') && !/^\|\s*(Tool|-)/.test(l)).map((l) => {
  const c = l.split('|').slice(1, -1).map((x) => x.trim())
  return { label: c[0], fold: c[1], key: c[2].replace(/`/g, '') }
})

let apart = 0
const n = Math.max(rows.length, docRows.length)
for (let i = 0; i < n; i++) {
  const a = rows[i], b = docRows[i]
  if (!a || !b || a.label !== b.label || a.fold !== b.fold || a.key !== b.key) { apart++; console.log('APART', i, JSON.stringify(a), JSON.stringify(b)) }
}
console.log(`dock rows ${rows.length}, doc rows ${docRows.length}, compared ${n}, apart ${apart}`)
process.exit(apart ? 1 : 0)
