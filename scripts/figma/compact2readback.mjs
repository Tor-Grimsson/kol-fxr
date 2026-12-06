// plan 98 1.4: a compact Figma readback (one row a line: set~box~k=v|k=v~icon~hex/alpha~opacity~visible~opacityOwn~published) to data/readback-<screen>.json
import fs from 'node:fs'
const [, , screen] = process.argv
const rows = fs.readFileSync(new URL(`data/compact/${screen}.txt`, import.meta.url), 'utf8').trim().split('\n').map((l) => {
  const [set, box, props, icon, fill, opacity, visible, own, pub] = l.split('~')
  const p = Object.fromEntries((props ? props.split('|') : []).map((kv) => { const i = kv.indexOf('='); return [kv.slice(0, i), kv.slice(i + 1)] }))
  if (p.showCanvasFooter === 'false') p.canvasFooter = 'false'  // a slot toggled off by its show boolean
  if (p.glyph && icon) p.glyph = icon
  const [hex, a] = fill ? fill.split('/') : []
  return { set, published: pub === '1', onTrash: false, props: p, icon: icon || null, box: box.split(',').map(Number), fills: hex ? [{ hex: '#' + hex, alpha: Number(a) }] : [], opacity: Number(opacity), visible: visible === '1', opacityOwn: own === '1' }
})
fs.writeFileSync(new URL(`data/readback-${screen}.json`, import.meta.url), JSON.stringify(rows, null, 1))
console.log(screen, rows.length, 'rows')
