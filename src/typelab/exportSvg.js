/* The whole string, as laid out, as one SVG file (font units, y down). */

export function stringToSVG(layout, params) {
  const pad = 100
  const width = Math.max(1, ...layout.lines.map((l) => l.width)) + pad * 2
  const top = params.ascender + pad
  const height = top + (layout.lines.length - 1) * layout.lh - params.descender + pad
  const glyphs = layout.lines.flatMap((l) => l.items.filter((it) => it.kind === 'glyph').map((it) =>
    `  <path data-char="${it.ch}" transform="translate(${pad + it.x} ${top - it.y}) scale(1 -1)" d="${it.glyph.d}"/>`))
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${Math.round(width)} ${Math.round(height)}" width="${Math.round(width)}" height="${Math.round(height)}">\n${glyphs.join('\n')}\n</svg>\n`
}

export function downloadSVG(svg, name = 'typelab.svg') {
  const url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }))
  const a = Object.assign(document.createElement('a'), { href: url, download: name })
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
