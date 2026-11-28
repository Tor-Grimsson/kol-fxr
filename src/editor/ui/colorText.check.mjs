/* node src/editor/ui/colorText.check.mjs — the picker's format field: each format's text reads back as the colour */
import assert from 'node:assert/strict'
import { colorText, parseColor } from './colorText.js'

/* KOL's hexToHsva and hsvaToHex (kol-component hooks/colorMath.js), carried for the check */
const hsvOf = (hex) => {
  const h = hex.replace('#', ''), [r, g, b] = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16) / 255)
  const max = Math.max(r, g, b), d = max - Math.min(r, g, b)
  const hue = d === 0 ? 0 : max === r ? 60 * (((g - b) / d) % 6) : max === g ? 60 * ((b - r) / d + 2) : 60 * ((r - g) / d + 4)
  return { hue: ((hue % 360) + 360) % 360, sat: max ? (d / max) * 100 : 0, val: max * 100 }
}
const hexOf = ({ hue, sat, val }) => {
  const s = sat / 100, v = val / 100, f = (n) => { const k = (n + hue / 60) % 6; return Math.round((v - v * s * Math.max(0, Math.min(k, 4 - k, 1))) * 255) }
  return '#' + [f(5), f(3), f(1)].map((x) => x.toString(16).padStart(2, '0')).join('').toUpperCase()
}

assert.equal(colorText('RGB', '#FF8000', hsvOf('#FF8000')), '255, 128, 0')
assert.equal(colorText('HSB', '#FF8000', hsvOf('#FF8000')), '30, 100, 100')
assert.equal(colorText('HSL', '#FF8000', hsvOf('#FF8000')), '30, 100, 50')
assert.equal(colorText('Hex', '#FF8000', hsvOf('#FF8000')), 'FF8000')
for (const hex of ['#FF8000', '#3366FF', '#808080', '#000000', '#FFFFFF', '#13579B']) {
  for (const f of ['Hex', 'RGB', 'HSB', 'HSL']) {
    const back = hexOf(parseColor(f, colorText(f, hex, hsvOf(hex)), hsvOf))
    const diff = Math.max(...[1, 3, 5].map((i) => Math.abs(parseInt(back.slice(i, i + 2), 16) - parseInt(hex.slice(i, i + 2), 16))))
    assert.ok(diff <= 3, `${f} ${hex} came back ${back}`)
  }
}
assert.equal(parseColor('RGB', '1, 2', hsvOf), null)
console.log('colorText: ok')
