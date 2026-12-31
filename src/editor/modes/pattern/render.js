/**
 * Pattern → SVG string builder.
 *
 * Single source of truth for both live preview (rendered via
 * dangerouslySetInnerHTML) and download. Output is a self-contained SVG using
 * <symbol> + <use> so big grids stay small.
 *
 * Source-shape SVG is parsed for its viewBox + inner body. currentColor in the
 * source is preserved; the root SVG sets `color` so it resolves to the
 * user-chosen shape color.
 *
 * Rules: per-cell selectors + transforms compose in array order. Predicates
 * operate on group coordinates (`groupW`/`groupH` defaults 1×1, so cell-level).
 * Transforms: rotate (sums), flipH/flipV (multiply scale), opacity (multiplies),
 * hide (skips emission). The `expression` predicate evaluates user JS with
 * `i,col,row,cols,rows` in scope and `Math.*` (sin/cos/abs/floor/PI) available.
 */


const DEFAULT_VIEW_BOX = '0 0 24 24'

function parseShape(svg) {
  if (!svg) return { viewBox: DEFAULT_VIEW_BOX, body: '' }
  const vb    = svg.match(/viewBox=["']([^"']+)["']/i)?.[1] ?? DEFAULT_VIEW_BOX
  const inner = svg.match(/<svg[^>]*>([\s\S]*)<\/svg>/i)?.[1] ?? ''
  return { viewBox: vb, body: inner.trim() }
}

function compileExpression(expr) {
  if (!expr || typeof expr !== 'string') return null
  try {
    // eslint-disable-next-line no-new-func
    return new Function(
      'i', 'col', 'row', 'cols', 'rows',
      `with(Math){return (${expr}) > 0}`
    )
  } catch {
    return null
  }
}

function ruleMatches(rule, ctx, compiledExpr) {
  const gW    = Math.max(1, rule.groupW | 0 || 1)
  const gH    = Math.max(1, rule.groupH | 0 || 1)
  const gCol  = Math.floor(ctx.col / gW)
  const gRow  = Math.floor(ctx.row / gH)
  const gCols = Math.ceil(ctx.cols / gW)
  const gRows = Math.ceil(ctx.rows / gH)
  const gI    = gRow * gCols + gCol

  switch (rule.selectKind) {
    case 'all':       return true
    case 'checker':   return (gRow + gCol) % 2 === 0
    case 'every-col': return ((gCol + (rule.offset | 0)) % Math.max(1, rule.n | 0)) === 0
    case 'every-row': return ((gRow + (rule.offset | 0)) % Math.max(1, rule.n | 0)) === 0
    case 'every-nth': return ((gI   + (rule.offset | 0)) % Math.max(1, rule.n | 0)) === 0
    case 'both':
      return (((gCol + (rule.offset  | 0)) % Math.max(1, rule.n  | 0)) === 0)
          && (((gRow + (rule.offset2 | 0)) % Math.max(1, rule.n2 | 0)) === 0)
    case 'expression':
      try { return compiledExpr ? !!compiledExpr(gI, gCol, gRow, gCols, gRows) : false }
      catch { return false }
    default: return false
  }
}

function composeCell(rules, compiled, ctx) {
  const out = { rotate: 0, scaleX: 1, scaleY: 1, opacity: 1, hidden: false }
  for (let k = 0; k < rules.length; k++) {
    const rule = rules[k]
    if (!ruleMatches(rule, ctx, compiled[k])) continue
    if (rule.hide)  out.hidden = true
    if (rule.flipH) out.scaleX *= -1
    if (rule.flipV) out.scaleY *= -1
    if (rule.rotate) out.rotate = (out.rotate + Number(rule.rotate)) % 360
    if (typeof rule.opacity === 'number' && rule.opacity !== 1) {
      out.opacity *= Math.max(0, Math.min(1, rule.opacity))
    }
  }
  return out
}

function transformAttr({ rotate, scaleX, scaleY }, cx, cy) {
  if (!rotate && scaleX === 1 && scaleY === 1) return ''
  const parts = [`translate(${cx.toFixed(2)} ${cy.toFixed(2)})`]
  if (rotate) parts.push(`rotate(${rotate})`)
  if (scaleX !== 1 || scaleY !== 1) parts.push(`scale(${scaleX} ${scaleY})`)
  parts.push(`translate(${(-cx).toFixed(2)} ${(-cy).toFixed(2)})`)
  return ` transform="${parts.join(' ')}"`
}

/* THE PATTERN GRID (the user's pictures 82 to 84): what a pattern layer's own settings add to its tile. Null while none
   of them does anything, and the tile is then drawn as it always was. */
export function gridOf(layer, strokeOf) {
  const sw = Number(layer.shapeStrokeWidth) || 0
  const grid = {
    layout: layer.gridLayout === 'brick' || layer.gridLayout === 'hex' ? layer.gridLayout : 'grid',
    size: Math.max(0.01, (layer.shapeSize ?? 100) / 100), clip: !!layer.clipToCell && (layer.shapeSize ?? 100) > 100,
    soft: Math.max(0, Number(layer.softness) || 0), x: (Number(layer.offsetX) || 0) / 100, y: (Number(layer.offsetY) || 0) / 100,
    stroke: sw > 0 ? strokeOf(layer.shapeStroke ?? '#888888') : null, strokeWidth: sw,
  }
  return grid.layout !== 'grid' || grid.size !== 1 || grid.soft || grid.x || grid.y || grid.stroke ? grid : null
}
/* Hex sets its rows closer, so that a mark stands as far from the row over it as from its neighbour */
const HEX = Math.sqrt(3) / 2
/* the tile's height: as wide as it is tall, but for Hex's closer rows, and two tiles of an odd count of rows where every
   other row is shifted, so the shift goes on across the seam */
export const patternTileHeight = (size, rows, grid) => (!grid || grid.layout === 'grid' ? size
  : size * (grid.layout === 'hex' ? HEX : 1) * (Math.max(1, Math.floor(rows ?? 4)) % 2 ? 2 : 1))

/* the marks of a tile with grid settings: each cell once, and again over every seam it reaches across */
function gridMarks({ grid, viewBox, cols: c, rows: r, gap, pad, size, cellW, cellH, stretch, rules, compiled }) {
  const squash = grid.layout === 'hex' ? HEX : 1
  const high = patternTileHeight(size, r, grid), lap = size * squash, all = r * Math.round(high / lap)
  const w = cellW * grid.size, h = cellH * grid.size, cellHigh = cellH * squash
  /* how far a mark's ink reaches from its middle: the corner, for a rule may turn it */
  const ink = grid.clip ? Math.hypot(cellW, cellHigh) / 2 : Math.hypot(w, h) / 2 + grid.strokeWidth
  const reach = ink + grid.soft * 3
  const out = []
  for (let row = 0; row < all; row++) {
    for (let col = 0; col < c; col++) {
      const at = row % r
      const cell = composeCell(rules, compiled, { row: at, col, cols: c, rows: r, i: at * c + col })
      if (cell.hidden) continue
      const shift = grid.layout !== 'grid' && row % 2 ? 0.5 : 0
      const x0 = pad + (col + shift + grid.x) * (cellW + gap) + cellW / 2
      const y0 = Math.floor(row / r) * lap + (pad + (at + grid.y) * (cellH + gap) + cellH / 2) * squash
      const op = cell.opacity !== 1 ? ` opacity="${cell.opacity.toFixed(3)}"` : ''
      for (let i = Math.ceil((-reach - x0) / size); i <= Math.floor((size + reach - x0) / size); i++) {
        for (let j = Math.ceil((-reach - y0) / high); j <= Math.floor((high + reach - y0) / high); j++) {
          const cx = x0 + i * size, cy = y0 + j * high
          if (grid.clip) {
            out.push(`<g transform="translate(${cx.toFixed(2)} ${cy.toFixed(2)})" clip-path="url(#cell)"${op}><use href="#shape" x="${(-w / 2).toFixed(2)}" y="${(-h / 2).toFixed(2)}" width="${w.toFixed(2)}" height="${h.toFixed(2)}"${transformAttr(cell, 0, 0)}/></g>`)
          } else out.push(`<use href="#shape" x="${(cx - w / 2).toFixed(2)}" y="${(cy - h / 2).toFixed(2)}" width="${w.toFixed(2)}" height="${h.toFixed(2)}"${transformAttr(cell, cx, cy)}${op}/>`)
        }
      }
    }
  }
  /* the stroke's width is in the tile's pixels; the shape is drawn in its own units */
  const [, , vw = 24, vh = 24] = viewBox.trim().split(/[\s,]+/).map(Number)
  const unit = (stretch ? Math.max : Math.min)(w / vw, h / vh) || 1
  const defs = [
    grid.clip ? `<clipPath id="cell"><rect x="${(-cellW / 2).toFixed(2)}" y="${(-cellHigh / 2).toFixed(2)}" width="${cellW.toFixed(2)}" height="${cellHigh.toFixed(2)}"/></clipPath>` : '',
    grid.soft ? `<filter id="soft" filterUnits="userSpaceOnUse" x="${-reach}" y="${-reach}" width="${size + 2 * reach}" height="${high + 2 * reach}"><feGaussianBlur stdDeviation="${grid.soft}"/></filter>` : '',
  ].join('')
  return { high, defs, strokeWidth: grid.strokeWidth / unit, body: grid.soft ? `<g filter="url(#soft)">\n${out.join('\n')}\n</g>` : out.join('\n') }
}

export function buildPatternSvg({
  shapeSvg,
  cols        = 4,
  rows        = 4,
  gap         = 0,
  stretch     = false,
  padding     = 0,
  overflow    = false,
  rules       = [],
  color       = '#0E0E11',
  bg          = '#FCFBF8',
  stroke      = null,
  strokeWidth = 0,
  size        = 256,
  grid        = null,
}) {
  const { viewBox, body } = parseShape(shapeSvg)
  const c   = Math.max(1, Math.floor(cols))
  const r   = Math.max(1, Math.floor(rows))
  const gPx = Number(gap) || 0
  const pad = Number(padding) || 0

  const innerW = size - 2 * pad
  const innerH = size - 2 * pad
  const cellW  = (innerW - gPx * (c - 1)) / c
  const cellH  = (innerH - gPx * (r - 1)) / r
  const par    = stretch ? 'none' : 'xMidYMid meet'

  const compiled = rules.map((rule) => rule.selectKind === 'expression' ? compileExpression(rule.expression) : null)

  if (grid) {
    const m = gridMarks({ grid, viewBox, cols: c, rows: r, gap: gPx, pad, size, cellW, cellH, stretch, rules, compiled })
    const ink = grid.stroke ?? (strokeWidth > 0 ? stroke : null)
    const style = [color && `color: ${color}`, ink && `stroke: ${ink}; stroke-width: ${grid.stroke ? m.strokeWidth : strokeWidth}; paint-order: stroke fill`].filter(Boolean).join('; ')
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${m.high}" viewBox="0 0 ${size} ${m.high}"${style ? ` style="${style}"` : ''}>
${bg ? `<rect width="${size}" height="${m.high}" fill="${bg}" stroke="none"/>\n` : ''}<defs>
${m.defs}<symbol id="shape" viewBox="${viewBox}" preserveAspectRatio="${par}"${grid.stroke ? ' overflow="visible"' : ''}>
${body}
</symbol>
</defs>
${m.body}
</svg>`
  }

  const uses = []
  for (let row = 0; row < r; row++) {
    for (let col = 0; col < c; col++) {
      const i = row * c + col
      const cell = composeCell(rules, compiled, { row, col, cols: c, rows: r, i })
      if (cell.hidden) continue
      const x   = pad + col * (cellW + gPx)
      const y   = pad + row * (cellH + gPx)
      const cx  = x + cellW / 2
      const cy  = y + cellH / 2
      const t   = transformAttr(cell, cx, cy)
      const op  = cell.opacity !== 1 ? ` opacity="${cell.opacity.toFixed(3)}"` : ''
      uses.push(
        `<use href="#shape" x="${x.toFixed(2)}" y="${y.toFixed(2)}" width="${cellW.toFixed(2)}" height="${cellH.toFixed(2)}"${t}${op}/>`
      )
    }
  }

  const overflowAttr = overflow ? ' overflow="visible"' : ''
  const hasStroke    = stroke && strokeWidth > 0
  const styleParts   = []
  if (color)     styleParts.push(`color: ${color}`)
  if (hasStroke) styleParts.push(`stroke: ${stroke}`, `stroke-width: ${strokeWidth}`, 'paint-order: stroke fill', 'vector-effect: non-scaling-stroke')
  const styleAttr    = styleParts.length ? ` style="${styleParts.join('; ')}"` : ''
  const bgRect       = bg ? `<rect width="${size}" height="${size}" fill="${bg}"/>\n` : ''
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}"${overflowAttr}${styleAttr}>
${bgRect}<defs>
<symbol id="shape" viewBox="${viewBox}" preserveAspectRatio="${par}">
${body}
</symbol>
</defs>
${uses.join('\n')}
</svg>`
}
