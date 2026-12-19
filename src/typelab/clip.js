/* THE ANIMATION AS PICTURES (plan 105 2.4): the string at the moment u of its motion, set in a frame. The letters are fitted once, to
   the widest and tallest the string gets over the whole clip, so nothing is cut and the size never changes; the string stays in the middle as it
   grows. */
import { layoutText } from './layout.js'
import { paramsAt } from './motion.js'

export function clipOf({ text, params, motion, locks, overrides, own, kern }) {
  const at = (u) => { const p = paramsAt(params, motion, u); return { p, layout: layoutText(text, p, locks, overrides, own, kern) } }
  const box = { w: 1, top: -Infinity, bottom: Infinity }
  for (let i = 0; i <= 32; i++) {
    const { p, layout } = at(i / 32)
    box.w = Math.max(box.w, ...layout.lines.map((l) => l.width))
    box.top = Math.max(box.top, p.ascender)
    box.bottom = Math.min(box.bottom, layout.lines.at(-1).y + p.descender)
  }
  return (u, { w, h, ink, ground }) => {
    const { layout } = at(u), tall = box.top - box.bottom
    const k = Math.min((w * 0.84) / box.w, (h * 0.84) / tall), x = (w - Math.max(...layout.lines.map((l) => l.width)) * k) / 2, y = (h - tall * k) / 2 + box.top * k
    const glyphs = layout.lines.flatMap((l) => l.items).filter((it) => it.kind === 'glyph').map((it) => `<path transform="translate(${it.x} ${it.y})" d="${it.glyph.d}"/>`).join('')
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><rect width="${w}" height="${h}" fill="${ground}"/><g fill="${ink}" transform="translate(${x} ${y}) scale(${k} ${-k})">${glyphs}</g></svg>`
  }
}
