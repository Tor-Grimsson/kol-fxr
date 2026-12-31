// plan 98 1.2 and 1.3: writes the screens table and the parts table into the docs, between their markers, from data/check-*.json.
// node scripts/figma/report.mjs   (run after check.mjs on every screen; running it twice writes the same files)
import { readFileSync, writeFileSync } from 'node:fs'
const dir = new URL('../../docs/operations/08-the-figma-file/', import.meta.url)
const { file, screens } = JSON.parse(readFileSync(new URL('screens.json', import.meta.url)))
const chk = Object.fromEntries(screens.map((s) => [s.name, JSON.parse(readFileSync(new URL(`data/check-${s.name}.json`, import.meta.url)))]))
const num = (c) => c.wrongSet.length + c.retired.length + c.props.length + c.icons.length + c.colours.length + c.handOpacity.length + c.missing.length
const put = (doc, tag, body) => {
  const p = new URL(doc, dir), t = readFileSync(p, 'utf8'), a = `<!-- figma:${tag} -->`, b = `<!-- /figma:${tag} -->`
  writeFileSync(p, t.slice(0, t.indexOf(a) + a.length) + '\n' + body + '\n' + t.slice(t.indexOf(b)))
}
put('01-the-screens.md', 'screens', [
  '| Screen | Node | Route | State | Parts | Misses | Boxes over 2px | Library gaps |', '|---|---|---|---|---|---|---|---|',
  ...screens.map((s) => `| ${s.name} | \`${s.node}\` | \`${s.route}\` | ${s.state} | ${chk[s.name].parts} | ${num(chk[s.name])} | ${chk[s.name].boxes.length} | ${chk[s.name].gap.length} |`)
].join('\n'))
const sets = {}
for (const s of screens) for (const [k, v] of Object.entries(chk[s.name].sets)) { const e = (sets[k] ??= { fxrCopy: false, per: {} }); e.fxrCopy ||= v.fxrCopy; e.per[s.name] = v.n }
put('02-the-parts.md', 'parts', [
  `| Set | ${screens.map((s) => s.name).join(' | ')} | Total |`, `|---|${screens.map(() => '---').join('|')}|---|`,
  ...Object.entries(sets).sort((a, b) => Object.values(b[1].per).reduce((x, y) => x + y, 0) - Object.values(a[1].per).reduce((x, y) => x + y, 0)).map(([k, v]) => `| ${k}${v.fxrCopy ? ' (fxr copy)' : ''} | ${screens.map((s) => v.per[s.name] ?? '').join(' | ')} | ${Object.values(v.per).reduce((x, y) => x + y, 0)} |`),
  `| All parts | ${screens.map((s) => chk[s.name].parts).join(' | ')} | ${screens.reduce((n, s) => n + chk[s.name].parts, 0)} |`
].join('\n'))
console.log(`file ${file}: ${screens.length} screens, ${Object.keys(sets).length} sets`)
