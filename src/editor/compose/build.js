/**
 * Compose SVG builder — walks the layer stack and emits an SVG string.
 *
 * Used for live export (PNG / SVG download). The runtime canvas renders
 * layers as DOM (LayerRenderer) — this module re-implements the same
 * visual semantics in SVG so downloaded files match what the user sees.
 *
 * Layer types handled: background / pattern / photo / shape / text. Text
 * carries full Type Lab typography props (cut, weight, italic, size,
 * tracking, lineHeight, case, textAlign).
 *
 * Reuses Compositor's `downloadCompositionSvg` / `downloadCompositionPng`
 * for the actual blob/canvas plumbing — those are generic SVG helpers.
 */

import logomarkRaw    from '../../brand/logos/svg/kol-logomark.svg?raw'
import wordmarkRaw    from '../../brand/logos/svg/kol-wordmark.svg?raw'
import lockupHoriRaw  from '../../brand/logos/svg/kol-lockup-hori.svg?raw'
import lockupVertRaw  from '../../brand/logos/svg/kol-lockup-vert.svg?raw'
import { ASPECTS }    from '../shell/aspects'
import { resolveColor, CANVAS_W } from './state'
import { copyMatrices } from '../../generate/repeat.js'
import { expandLayer, fillVehicle, hasVehicles, paintStack } from './layerModel'
import { resolveLayer } from '../params/resolve.js'
import { pathStrokeSvg, strokeOutset, strokeRing, strokeRingSvg } from './stroke'

/* the document's layers for this build — a repeat layer exports its SOURCE's copies, so it needs the rest */
let buildLayers = []
const findDeep = (ls, id) => { for (const l of ls) { if (l.id === id) return l; const c = l.children && findDeep(l.children, id); if (c) return c } return null }
import { hasLayerEffects, effectsFilter, effectsFilterId } from './layerEffects'
import { hasPaintFill, paintBackground, patternSvg, resolvedGradient } from './paintFill'
import { shownFrame } from './clipFrame.js'
import { gradientSvg } from './gradient'
import { paintDraws, paintOpacity } from './paintSlot'
import { applyCase } from '../modes/type/cuts'
import { familyCssFor } from '../modes/type/families'
import { paintAlphaExport } from './paint'
import { resolveCssVar } from '../color/cssVar.js'
import { textLayerFont, textOutlinePaths, axisTextGlyphs } from '../modes/type/textOutline'
import { buildPatternSvg, gridOf, patternTileHeight } from '../modes/pattern/render'
import { shapeSvg as getShapeSvg } from '../../loops/lib/shapes.js'
import { shapeOutlineD, drawsAsOutline } from './shape-math'
import { applyVectorFx } from './vectorEffects'
import { canvasOutline } from './masks'
import { pathD } from './path-math'
import { paintsForm, formPaintAt } from './tune'
import { computeBooleanCached } from './boolean-ops'
import { hasEnabledFilters } from './filterChain'
import { svgToPngBlob } from '@kolkrabbi/kol-component'
import { transport } from '../params/transport'
import { isRendering } from '../params/clock.js'
import { pack } from '../packs'
import { downloadBlob } from '../lib/download'
import { shapeMorphDef } from '../morph/shape'
import { regionShapes } from './vector/regions.js'

/* The seam (editor/packs.js) — loop and kinetic layers export through their packs; without the
 * pack a loop layer exports nothing (loopById → null) and a kinetic one exports without fonts. */
const loopById = (id) => pack('generators')?.loopById(id) ?? null
const loopDrawParams = (loop, layer) => pack('generators').loopDrawParams(loop, layer)
const drawLoopFrame = (...args) => pack('generators').drawLoopFrame(...args)
/* a Shape-mode morph exports as the morph, not as its first step (plan 10) */
const defFor = (layer) => (layer.morph?.mode === 'shape' ? shapeMorphDef(loopById, layer.loopId) : loopById(layer.loopId))
const kineticFontCss = (comp) => pack('motion')?.kineticFontCss(comp) ?? ''

const LOGO_RAW = {
  logomark:      logomarkRaw,
  wordmark:      wordmarkRaw,
  'lockup-hori': lockupHoriRaw,
  'lockup-vert': lockupVertRaw,
}

const DEFAULT_VIEW_BOX = '0 0 100 100'

function parseSvg(raw) {
  if (!raw) return { viewBox: DEFAULT_VIEW_BOX, body: '' }
  const vb    = raw.match(/viewBox=["']([^"']+)["']/i)?.[1] ?? DEFAULT_VIEW_BOX
  const inner = raw.match(/<svg[^>]*>([\s\S]*)<\/svg>/i)?.[1]?.trim() ?? ''
  return { viewBox: vb, body: inner }
}

function escapeXml(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

function aspectToWH(aspect, customRatio) {
  const found = ASPECTS.find((a) => a.id === aspect) ?? ASPECTS[0]
  const ratio = aspect === 'custom' ? (customRatio || 1) : found.ratio
  return { w: CANVAS_W, h: Math.round(CANVAS_W / ratio) }
}

function wrap(layer, body, defs, docW = CANVAS_W, docH = CANVAS_W) {
  if (!body) return ''
  /* plan 60 W1.1: a painted stroke's paint, masked by the stroke (layerModel strokeCarrier), inside the layer's turn */
  if (layer._strokeMask && defs) {
    const id = `kol-smask-${++paintSeq}`
    defs.push(`<mask id="${id}" maskUnits="userSpaceOnUse" x="${layer.x ?? 0}" y="${layer.y ?? 0}" width="${layer.w ?? 0}" height="${layer.h ?? 0}"><g transform="translate(${layer.x ?? 0} ${layer.y ?? 0})">${strokeMaskSvg(layer._strokeMask)}</g></mask>`)
    body = `<g mask="url(#${id})">${body}</g>`
  }
  /* LAYER EFFECTS (plan 32 § 2) — the renderer's own filter, in document space (the layer's box at x,y) */
  let fxAttr = ''
  if (defs && hasLayerEffects(layer)) {
    defs.push(effectsFilter(layer, { w: layer.w ?? docW, h: layer.h ?? docH }, { x: layer.x ?? 0, y: layer.y ?? 0 }))
    fxAttr = ` filter="url(#${effectsFilterId(layer)})"`
  }
  const opacity   = layer.opacity ?? 1
  const blend     = layer.blend && layer.blend !== 'normal' ? layer.blend : null
  const styleAttr = blend ? ` style="mix-blend-mode: ${blend}"` : ''
  const opAttr    = opacity < 1 ? ` opacity="${opacity.toFixed(3)}"` : ''
  /* rotation + flipX/flipY about the layer's bbox center — matches the DOM
   * renderer's `rotate() scale()` (center origin, mirror-then-rotate).
   * Transform props are only ever set on layers with numeric bounds. */
  let xformAttr = ''
  const rot = typeof layer.rotation === 'number' ? layer.rotation : 0  /* animated rotation exports at base */
  const skewed = layer.skewX || layer.skewY
  if ((rot || layer.flipX || layer.flipY || skewed) && layer.x != null && layer.w != null) {
    const cx = layer.x + layer.w / 2
    const cy = layer.y + layer.h / 2
    /* CSS skew(ax, ay) = matrix(1, tan ay, tan ax, 1) — the renderer's shear, exactly */
    const t = (d) => Math.tan(((d ?? 0) * Math.PI) / 180).toFixed(4)
    const rotPart  = (rot ? ` rotate(${rot.toFixed(2)})` : '') + (skewed ? ` matrix(1 ${t(layer.skewY)} ${t(layer.skewX)} 1 0 0)` : '')
    const flipPart = (layer.flipX || layer.flipY)
      ? ` scale(${layer.flipX ? -1 : 1} ${layer.flipY ? -1 : 1})`
      : ''
    xformAttr = ` transform="translate(${cx.toFixed(2)} ${cy.toFixed(2)})${rotPart}${flipPart} translate(${(-cx).toFixed(2)} ${(-cy).toFixed(2)})"`
  }
  return `<g${opAttr}${styleAttr}${xformAttr}${fxAttr}>${body}</g>`
}

/* plan 60 W1.1: a painted stroke's mask, the stroke alone in white as the solid one exports, in its carrier's px (the
   layer's box grown by `pad` on every side) */
export function strokeMaskSvg({ layer: l, pad }) {
  const body = l.type === 'path' ? pathLayerSvg(l, null)
    : l.type === 'bool' ? boolLayerSvg(l, null)
      : l.type === 'frame' ? frameBoxSvg(l, null, null, 1, 0, 0, l.w ?? 0, l.h ?? 0)
        : shapeLayerSvg(l, null)
  return `<g transform="translate(${pad} ${pad})">${body}</g>`
}

/* PAINT FILLS (plan 34 § 2) — the gradient / pattern / image paint as an SVG fill on the shape's
 * outline, drawn under the layer (whose own fill is cleared, so its stroke sits on top). A picture that fills and a
 * clip export as the photo layer they draw as (layerModel.js). Text wears the same paint through its glyphs (plan 60
 * W1.4, textLayerSvg). */
const paintless = (layer) => (hasPaintFill(layer) ? { ...layer, color: null } : layer)
let paintSeq = 0
/* the paint over the layer's box, unclipped: gradient.js's markup (the stage's own, paintFill paintBackground) or a
   picture's pattern on the box */
function paintBoxSvg(layer, palette, defs) {
  const f = layer.fill
  const id = `pf-${++paintSeq}`
  const x = layer.x ?? 0, y = layer.y ?? 0, w = layer.w ?? 0, h = layer.h ?? 0
  if (f.type === 'gradient') return `<g transform="translate(${x} ${y})">${gradientSvg(resolvedGradient(f, palette), w, h, id)}</g>`
  let href = null, pw = w, ph = h, par = 'xMidYMid slice'
  if (f.type === 'pattern') {
    const svg = patternSvg(f, palette)
    if (!svg) return ''
    href = `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`
    pw = ph = f.tile ?? 64; par = 'none'
  } else if (f.type === 'image') {
    href = f.src
    if (f.mode === 'fit') par = 'xMidYMid meet'
    if (f.mode === 'tile') { pw = w * (f.tile ?? 25) / 100; ph = pw; par = 'xMidYMid slice' }
  }
  /* a clip exports where it draws, as the photo layer it is (plan 60 1.3, layerModel.js vehiclePaint) */
  if (!href) return ''
  defs.push(`<pattern id="${id}" patternUnits="userSpaceOnUse" x="${x}" y="${y}" width="${pw}" height="${ph}"><image href="${escapeXml(href)}" width="${pw}" height="${ph}" preserveAspectRatio="${par}"/></pattern>`)
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#${id})"/>`
}
function paintFillSvg(layer, palette, defs) {
  if (!hasPaintFill(layer)) return ''
  const d = canvasOutline(layer)
  if (!d) return ''
  const body = paintBoxSvg(layer, palette, defs)
  if (!body) return ''
  const id = `pf-${++paintSeq}`
  defs.push(`<clipPath id="${id}-c"><path d="${d}"/></clipPath>`)
  const fo = paintOpacity(layer.fill)
  return `<g clip-path="url(#${id}-c)"${fo < 1 ? ` opacity="${fo}"` : ''}>${body}</g>`
}
/* text wearing its paint (plan 60 W1.4, the stage's background-clip: text): the paint over the box, masked by the
   glyphs in white (`glyphs`, markup in the layer's place) */
function paintTextSvg(layer, palette, defs, glyphs) {
  if (!defs || !hasPaintFill(layer)) return ''
  const body = paintBoxSvg(layer, palette, defs)
  if (!body) return ''
  const id = `pt-${++paintSeq}`, m = 1e5
  defs.push(`<mask id="${id}" maskUnits="userSpaceOnUse" x="${-m}" y="${-m}" width="${2 * m}" height="${2 * m}">${glyphs}</mask>`)
  return `<g mask="url(#${id})">${body}</g>`
}

function backgroundLayerSvg(layer, palette, w, h) {
  const color = resolveColor(layer.color, palette) ?? '#000000'
  return `<rect width="${w}" height="${h}" fill="${color}"/>`
}

function patternLayerSvg(layer, palette, w, h, idx) {
  const shapeSvg = getShapeSvg(layer.shapeId, layer.customSvg)
  if (!shapeSvg) return ''
  const color  = resolveColor(layer.color, palette) ?? '#FFFFFF'
  const bg     = layer.bgOn ? (resolveColor(layer.bg, palette) ?? null) : null
  const stroke = resolveColor(layer.stroke, palette)
  const sw     = layer.strokeWidth ?? 0
  const scale  = layer.scale ?? 256
  const grid   = gridOf(layer, (c) => resolveColor(c, palette))
  const high   = patternTileHeight(scale, layer.rows, grid)
  const tile = buildPatternSvg({
    shapeSvg,
    cols:     layer.cols,
    rows:     layer.rows,
    gap:      layer.gap,
    padding:  layer.padding,
    stretch:  layer.stretch,
    overflow: layer.overflow,
    rules:    layer.rules ?? [],
    color,
    bg,
    stroke:      sw > 0 ? stroke : null,
    strokeWidth: sw,
    size:        scale,
    grid,
  })
  const dataUrl = `data:image/svg+xml;utf8,${encodeURIComponent(tile)}`
  const id = `kol-compose-pattern-${idx}`
  /* Phase 1b: positioned. Defensive defaults fall back to full-canvas for
   * any pre-1b data lacking bounds. */
  const lx = layer.x ?? 0
  const ly = layer.y ?? 0
  const lw = layer.w ?? w
  const lh = layer.h ?? h
  /* Tile phase anchors at the LAYER origin — the DOM renderer paints via
   * background-repeat on the layer's own box (background-position 0 0), so
   * tiles start at its top-left, not the canvas origin. */
  const def = `<pattern id="${id}" x="${lx}" y="${ly}" width="${scale}" height="${high}" patternUnits="userSpaceOnUse"><image href="${dataUrl}" x="0" y="0" width="${scale}" height="${high}"/></pattern>`
  const fill = `<rect x="${lx}" y="${ly}" width="${lw}" height="${lh}" fill="url(#${id})"/>`
  return { def, body: fill }
}

/* WHERE A PICTURE OR A CLIP'S FRAME LIES IN ITS LAYER'S BOX (layer px), from its source size: the crop window when there is
   one, else the fit (cover fills the box and is centred, contain fits and is centred, fill stretches). The stage
   (LayerRenderer's clip and the filter chain's fitted source) and the export both place the frame by it. */
export function mediaBox(layer, sw, sh) {
  const w = layer.w ?? 0, h = layer.h ?? 0
  if (layer.imgW != null) return { x: layer.imgX ?? 0, y: layer.imgY ?? 0, w: layer.imgW, h: layer.imgH ?? h }
  if (layer.fit === 'fill' || !sw || !sh) return { x: 0, y: 0, w, h }
  const k = (layer.fit === 'contain' ? Math.min : Math.max)(w / sw, h / sh)
  const [fx, fy] = focusOf(layer)
  return { x: (w - sw * k) * fx, y: (h - sh * k) * fy, w: sw * k, h: sh * k }
}

/* THE FOCUS (plan 115 4.3): the point of the picture held at the same point of its box, `[x, y]` each 0, 0.5 or 1 from
   the top left (KOL's OriginPicker); the centre when unset. Its CSS object-position and its SVG preserveAspectRatio */
export const focusOf = (layer) => (Array.isArray(layer.focus) ? layer.focus : [0.5, 0.5])
export const focusPosition = (layer) => focusOf(layer).map((v) => `${v * 100}%`).join(' ')
const ALIGN = (v) => (v <= 0 ? 'Min' : v >= 1 ? 'Max' : 'Mid')
const focusAlign = (layer) => { const [fx, fy] = focusOf(layer); return `x${ALIGN(fx)}Y${ALIGN(fy)}` }

function photoLayerSvg(layer, w, h, idx, defs, snapScale) {
  if (!layer.src) return ''
  const lx = layer.x ?? 0
  const ly = layer.y ?? 0
  const lw = layer.w ?? w
  const lh = layer.h ?? h
  /* Filtered photo — snapshot the LIVE filter-chain canvas (same idiom as
   * engine loops): the DOM renderer owns the pixels — the canvas holds the
   * full chained result (canvas stages + terminal GL stage); re-running a
   * chain offscreen would duplicate sim state (dither free-runs). Falls
   * through to the plain photo paths when no canvas is mounted (crop active
   * renders as <img>). */
  if (hasEnabledFilters(layer) && layer.imgW == null && typeof document !== 'undefined') {
    /* a LAST stage that draws vector (the growing line, plan 43 § 4.2) exports as vector */
    const last = Array.isArray(layer.filters) ? layer.filters.filter((st) => st && st.enabled !== false && st.id).at(-1) : null
    const vec = last && pack('effects')?.filterById(last.id)?.svg?.(lw, lh, last.params ?? {})
    if (vec) return `<svg x="${lx}" y="${ly}" width="${lw}" height="${lh}" viewBox="0 0 ${lw} ${lh}">${vec}</svg>`
    const live = document.querySelector(`canvas[data-layer-id="${layer.id}"]`)
    if (live) return `<image href="${escapeXml(live.toDataURL('image/png'))}" x="${lx}" y="${ly}" width="${lw}" height="${lh}"/>`
  }
  /* Unfiltered video — draw the live <video>'s CURRENT frame to a temp
   * canvas (fit-aware) and embed as <image>; SVG can't reference video.
   * Sources are same-origin (/media proxy) or object URLs, so the canvas
   * stays untainted. */
  if (layer.srcType === 'video' && typeof document !== 'undefined') {
    const live = document.querySelector(`video[data-layer-id="${layer.id}"]`)
    if (!live || !live.videoWidth) return ''
    /* the frame drawn where the stage draws it (mediaBox, the one place both read), cut to the layer's box */
    const c = document.createElement('canvas')
    c.width = Math.max(1, Math.round(lw * snapScale))
    c.height = Math.max(1, Math.round(lh * snapScale))
    const r = mediaBox({ ...layer, w: lw, h: lh }, live.videoWidth, live.videoHeight)
    const kx = c.width / lw, ky = c.height / lh
    /* in a render, the frame decoded for the render's time (./clipFrame.js), not the element's last picture */
    c.getContext('2d').drawImage(shownFrame(live), r.x * kx, r.y * ky, r.w * kx, r.h * ky)
    return `<image href="${escapeXml(c.toDataURL('image/png'))}" x="${lx}" y="${ly}" width="${lw}" height="${lh}" preserveAspectRatio="none"/>`
  }
  /* Cropped photo — explicit crop window (imgX/Y/W/H frame-local): image
   * at its own rect, clipped to the frame. Mirrors PhotoLayer's cropped
   * branch. */
  if (layer.imgW != null && layer.w != null) {
    const clipId = `kol-crop-${idx}`
    defs.push(`<clipPath id="${clipId}"><rect x="${lx}" y="${ly}" width="${lw}" height="${lh}"/></clipPath>`)
    return `<g clip-path="url(#${clipId})"><image href="${escapeXml(layer.src)}" x="${(lx + layer.imgX).toFixed(2)}" y="${(ly + layer.imgY).toFixed(2)}" width="${layer.imgW.toFixed(2)}" height="${layer.imgH.toFixed(2)}" preserveAspectRatio="none"/></g>`
  }
  const par = layer.fit === 'contain' ? `${focusAlign(layer)} meet` : layer.fit === 'fill' ? 'none' : `${focusAlign(layer)} slice`
  return `<image href="${escapeXml(layer.src)}" x="${lx}" y="${ly}" width="${lw}" height="${lh}" preserveAspectRatio="${par}"/>`
}

/* Shape layers emit by `kind`:
 *   - `logo`    — brand logo SVG, scaled to fit width, centered vertically.
 *   - `flatten` — pre-rendered SVG content stored on the layer; embed as
 *                 a nested `<svg>` positioned at the layer's bounds. `fit`
 *                 controls preserveAspectRatio (fill = stretch, contain =
 *                 preserve aspect).
 * Future kinds (primitive, customSvg) plug in here. */
const FIT_PAR_EXPORT = { fill: 'none', contain: 'xMidYMid meet' }

function shapeLayerSvg(layer, palette) {
  const kind = layer.kind ?? 'logo'

  if (kind === 'flatten' && layer.svg) {
    const { viewBox, body } = parseSvg(layer.svg)
    const par = FIT_PAR_EXPORT[layer.fit ?? 'fill'] ?? 'none'
    /* Wrap in a <g style="color: ..."> so the inner SVG's fill="currentColor"
     * resolves correctly in standalone export. */
    const color = resolveColor(layer.color, palette)
    const colorStyle = color ? ` style="color: ${color}"` : ''
    return `<g${colorStyle}><svg x="${(layer.x ?? 0).toFixed(2)}" y="${(layer.y ?? 0).toFixed(2)}" width="${(layer.w ?? 0).toFixed(2)}" height="${(layer.h ?? 0).toFixed(2)}" viewBox="${viewBox}" preserveAspectRatio="${par}">${body}</svg></g>`
  }

  if (kind === 'rect' || kind === 'ellipse' || kind === 'triangle' || kind === 'polygon' || kind === 'star') {
    const fill   = layer.color === null ? 'none' : paintAlphaExport(resolveColor(layer.color, palette) ?? '#FFFFFF', layer.fillOpacity, layer.fillHidden)
    const stroke = paintAlphaExport(resolveColor(layer.stroke, palette), layer.strokeOpacity, layer.strokeHidden)
    const sw     = layer.strokeWidth ?? 0
    const half   = sw > 0 ? sw / 2 : 0
    const lx = layer.x ?? 0
    const ly = layer.y ?? 0
    const lw = layer.w ?? 0
    const lh = layer.h ?? 0
    const strokeAttrs = stroke
      ? ` stroke="${stroke}" stroke-width="${sw}"` +
        (layer.strokeDasharray ? ` stroke-dasharray="${layer.strokeDasharray}"` : '') +
        (layer.strokeLinecap   ? ` stroke-linecap="${layer.strokeLinecap}"`     : '') +
        (layer.strokeLinejoin  ? ` stroke-linejoin="${layer.strokeLinejoin}"`   : '') +
        (layer.strokeMiterlimit != null ? ` stroke-miterlimit="${layer.strokeMiterlimit}"` : '')
      : ''
    /* a vector effect (or an ellipse arc) draws the shared outline */
    if (drawsAsOutline(layer)) {
      return `<path transform="translate(${lx.toFixed(2)} ${ly.toFixed(2)})" d="${shapeOutlineD(layer)}" fill="${fill}"${strokeAttrs}/>`
    }
    /* W6.1: a stroke centred, outside or per side: the fill at the box, then the stroke's own shape */
    const ring = (kind === 'rect' || kind === 'ellipse') && stroke ? strokeRing(layer, lw, lh) : null
    if (ring) {
      const rest = (layer.strokeDasharray ? ` stroke-dasharray="${layer.strokeDasharray}"` : '') + (layer.strokeLinecap ? ` stroke-linecap="${layer.strokeLinecap}"` : '') + (layer.strokeLinejoin ? ` stroke-linejoin="${layer.strokeLinejoin}"` : '') + (layer.strokeMiterlimit != null ? ` stroke-miterlimit="${layer.strokeMiterlimit}"` : '')
      const body = kind === 'rect'
        ? `<rect width="${lw.toFixed(2)}" height="${lh.toFixed(2)}"${layer.radius > 0 ? ` rx="${Number(layer.radius).toFixed(2)}"` : ''} fill="${fill}"/>`
        : `<ellipse cx="${(lw / 2).toFixed(2)}" cy="${(lh / 2).toFixed(2)}" rx="${(lw / 2).toFixed(2)}" ry="${(lh / 2).toFixed(2)}" fill="${fill}"/>`
      return `<g transform="translate(${lx.toFixed(2)} ${ly.toFixed(2)})">${fill === 'none' ? '' : body}${strokeRingSvg(ring, stroke, rest)}</g>`
    }
    if (kind === 'rect') {
      const x = lx + half
      const y = ly + half
      const w = Math.max(0, lw - sw)
      const h = Math.max(0, lh - sw)
      const rx = layer.radius > 0 ? ` rx="${Number(layer.radius).toFixed(2)}"` : ''
      return `<rect x="${x.toFixed(2)}" y="${y.toFixed(2)}" width="${w.toFixed(2)}" height="${h.toFixed(2)}"${rx} fill="${fill}"${strokeAttrs}/>`
    }
    if (kind === 'ellipse') {
      const cx = lx + lw / 2
      const cy = ly + lh / 2
      const rx = Math.max(0, lw / 2 - half)
      const ry = Math.max(0, lh / 2 - half)
      return `<ellipse cx="${cx.toFixed(2)}" cy="${cy.toFixed(2)}" rx="${rx.toFixed(2)}" ry="${ry.toFixed(2)}" fill="${fill}"${strokeAttrs}/>`
    }
    /* triangle · polygon · star: the shared outline (radius and apex included), translated */
    return `<path transform="translate(${lx.toFixed(2)} ${ly.toFixed(2)})" d="${shapeOutlineD(layer)}" fill="${fill}"${strokeAttrs}/>`
  }

  if (kind === 'line') {
    const stroke = resolveColor(layer.stroke, palette) ?? resolveColor(layer.color, palette) ?? '#000000'
    const sw     = layer.strokeWidth ?? 2
    const half   = sw / 2
    const lx = layer.x ?? 0
    const ly = layer.y ?? 0
    const lw = layer.w ?? 0
    const lh = layer.h ?? 0
    const slope = layer.slope ?? '\\'
    const x1 = lx + half
    const y1 = slope === '/' ? ly + lh - half : ly + half
    const x2 = lx + lw - half
    const y2 = slope === '/' ? ly + half      : ly + lh - half
    const cap = layer.strokeLinecap ?? 'round'
    const dash = layer.strokeDasharray ? ` stroke-dasharray="${layer.strokeDasharray}"` : ''
    return `<line x1="${x1.toFixed(2)}" y1="${y1.toFixed(2)}" x2="${x2.toFixed(2)}" y2="${y2.toFixed(2)}" stroke="${stroke}" stroke-width="${sw}" stroke-linecap="${cap}"${dash}/>`
  }

  /* logo (default) */
  const raw = LOGO_RAW[layer.variant ?? 'logomark']
  if (!raw) return ''
  const color = resolveColor(layer.color, palette) ?? '#FFFFFF'
  const { viewBox, body } = parseSvg(raw)
  const [, , vbW, vbH] = viewBox.split(/\s+/).map(Number)
  /* preserve aspect: scale uniformly to fit width, vertically center inside layer.h */
  const scale = layer.w / vbW
  const renderedH = vbH * scale
  const dy = (layer.h - renderedH) / 2
  const strokeColor = resolveColor(layer.stroke, palette)
  const sw          = layer.strokeWidth ?? 0
  const styleParts  = [`color: ${color}`]
  if (strokeColor && sw > 0) {
    styleParts.push(`stroke: ${strokeColor}`, `stroke-width: ${sw / scale}`, 'paint-order: stroke fill')
    if (layer.strokeLinecap)  styleParts.push(`stroke-linecap: ${layer.strokeLinecap}`)
    if (layer.strokeLinejoin) styleParts.push(`stroke-linejoin: ${layer.strokeLinejoin}`)
  }
  return `<g transform="translate(${layer.x.toFixed(2)} ${(layer.y + dy).toFixed(2)}) scale(${scale.toFixed(4)})" style="${styleParts.join('; ')}">${body}</g>`
}

/* Path layer — mirrors LayerRenderer's PathLayer: nodes are layer-local,
 * drawn 1:1 inside a translate to {x,y}. Fill follows the shape convention
 * (`null` = explicit no-fill); stroke falls back to the fill color when
 * stroked but colorless (the DOM `currentColor` behavior). */
function pathLayerSvg(layer, palette) {
  const hasHoles = (layer.holes?.length ?? 0) > 0
  const d = hasHoles
    ? [layer.nodes ?? [], ...layer.holes].map((r) => pathD(applyVectorFx(layer, r, true), true)).join(' ')
    : pathD(applyVectorFx(layer, layer.nodes ?? [], layer.closed), layer.closed)
  if (!d) return ''
  const hasFill     = layer.color !== null
  const fill        = hasFill ? (resolveColor(layer.color, palette) ?? '#FFFFFF') : 'none'
  const strokeColor = resolveColor(layer.stroke, palette)
  const sw          = layer.strokeWidth ?? 0
  const strokeAttrs = sw > 0
    ? ` stroke="${strokeColor ?? (hasFill ? fill : 'none')}" stroke-width="${sw}"` +
      ` stroke-linecap="${layer.strokeLinecap ?? 'round'}" stroke-linejoin="${layer.strokeLinejoin ?? 'round'}"` +
      (layer.strokeDasharray ? ` stroke-dasharray="${layer.strokeDasharray}"` : '')
    : ''
  const fillRuleAttr = hasHoles ? ' fill-rule="evenodd"' : ''
  const at = `transform="translate(${(layer.x ?? 0).toFixed(2)} ${(layer.y ?? 0).toFixed(2)})"`
  /* plan 58: the painted regions under the path, as on screen */
  const regions = regionShapes(layer).map((r) => `<path ${at} d="${r.d}" fill="${resolveColor(r.color, palette) ?? r.color}"/>`).join('')
  /* plan 59 W2: the stroke as the canvas draws it, a variable width's outline included (./stroke.js pathStrokeSvg) */
  const strokeSvg = strokeAttrs ? pathStrokeSvg(layer, d, strokeColor ?? (hasFill ? fill : 'none'), layer.id, { holes: hasHoles }) : ''
  /* plan 114 2.1: a tuned form at 100 paints the engine's own path (./tune.js formPaintOf) */
  const body = paintsForm(layer)
    ? `<path transform="${formPaintAt(layer)}" d="${layer.formPaint.d}" fill="${fill}" fill-rule="${layer.formPaint.fillRule}"/>`
    : `<path ${at} d="${d}" fill="${fill}"${fillRuleAttr}/>`
  return `${regions}${body}${strokeSvg ? `<g ${at}>${strokeSvg}</g>` : ''}`
}

/* Bool layer — the live boolean result over `children`, exported as the
 * path layer it renders as (same geometry the canvas shows; cache shared
 * with the DOM renderer). */
function boolLayerSvg(layer, palette) {
  const res = computeBooleanCached(layer)
  if (!res) return ''
  return pathLayerSvg({ ...layer, nodes: res.nodes, holes: res.holes, closed: true }, palette)
}

/* Text layer — REAL vector outlines (one <path> per line) when the cut's
 * Font is warm: export triggers `await warmTextFonts(layers)` before the
 * sync build (see useComposeFile.js), textOutline.js does the layout
 * matching the live TypeBlock render (size / tracking / line-height /
 * align / case / soft-wrap), fill from the resolved color, centered stroke
 * via `paint-order="stroke fill"` (the -webkit-text-stroke equivalent).
 * Falls back to the legacy foreignObject writer when no Font is available:
 * the `mono` cut (JetBrains Mono ships woff2-only — opentype.js can't
 * parse it) or a cold cache (sync callers like the eyedropper that never
 * awaited warmTextFonts). foreignObject only renders in browser consumers. */
function textLayerSvg(layer, palette, defs) {
  const color       = paintAlphaExport(resolveColor(layer.color, palette) ?? '#FFFFFF', layer.fillOpacity, layer.fillHidden)
  const strokeColor = paintAlphaExport(resolveColor(layer.stroke, palette), layer.strokeOpacity, layer.strokeHidden)
  const sw          = layer.strokeWidth ?? 0
  /* Axis text (morph/random/fade) — the warm-phase glyph pack carries the
   * REAL interpolated outlines (T6 export parity). Cold pack falls through
   * to the basic branches below. */
  if (layer.axisOn) {
    const glyphs = axisTextGlyphs(layer)
    if (glyphs?.length) {
      const strokeAttrs = strokeColor && sw > 0
        ? ` stroke="${strokeColor}" stroke-width="${sw}" paint-order="stroke fill"`
        : ''
      const paths = glyphs.filter((g) => g.d)
        .map((g) => `<path d="${g.d}" transform="translate(${g.x.toFixed(2)} ${g.y.toFixed(2)})"/>`)
        .join('')
      const at = `transform="translate(${layer.x.toFixed(2)} ${layer.y.toFixed(2)})"`
      /* plan 60 W1.4: a paint (a gradient, a picture) through the glyphs, the stroke over it */
      const painted = paintTextSvg(layer, palette, defs, `<g ${at} fill="#fff" fill-rule="evenodd">${paths}</g>`)
      if (painted) return `${painted}${strokeAttrs ? `<g ${at} fill="none" fill-rule="evenodd"${strokeAttrs}>${paths}</g>` : ''}`
      return `<g ${at} fill="${color}" fill-rule="evenodd"${strokeAttrs}>${paths}</g>`
    }
  }
  const font = textLayerFont(layer)
  if (font) {
    const paths = textOutlinePaths(layer, font)
    if (!paths.length) return ''  /* empty text draws nothing */
    const strokeAttrs = strokeColor && sw > 0
      ? ` stroke="${strokeColor}" stroke-width="${sw}" paint-order="stroke fill"`
      : ''
    /* an underline's own color fills its lines (textOutline marks them `decoration`) */
    const decoFill = layer.decoration === 'underline' && layer.underlineColor ? ` fill="${resolveColor(layer.underlineColor, palette) ?? layer.underlineColor}"` : ''
    const at = `transform="translate(${layer.x.toFixed(2)} ${layer.y.toFixed(2)})"`
    const marks = paths.map((p) => (typeof p === 'string' ? `<path d="${p}"/>` : `<path d="${p.d}"${decoFill}/>`)).join('')
    /* plan 60 W1.4: a paint (a gradient, a picture) through the glyphs, an underline in its own colour and the stroke over it */
    const painted = paintTextSvg(layer, palette, defs, `<g ${at} fill="#fff">${paths.map((p) => (typeof p === 'string' ? `<path d="${p}"/>` : decoFill ? '' : `<path d="${p.d}"/>`)).join('')}</g>`)
    if (painted) return `${painted}<g ${at} fill="none"${strokeAttrs}>${marks}</g>`
    return `<g ${at} fill="${color}"${strokeAttrs}>${marks}</g>`
  }
  return textLayerForeignObject(layer, color, strokeColor, sw, hasPaintFill(layer) ? paintBackground(layer.fill, palette, layer) : null)
}

/* Legacy foreignObject writer — styled HTML div + live CSS font. Kept
 * STRICTLY as the fallback (mono cut / un-warmed font cache): it only
 * renders in browser SVG consumers and never in Illustrator/Inkscape/etc. */
/* `paint` (plan 60 W1.4): the paint as CSS (paintFill paintBackground), worn through the glyphs as on the stage */
function textLayerForeignObject(layer, color, strokeColor, sw, paint = null) {
  const family = familyCssFor(layer)   /* family model: RG cut / JetBrains / Google */
  const weight = layer.weight ?? 600
  const italic = layer.italic ? 'italic' : 'normal'
  const size   = layer.size ?? 96
  const track  = layer.tracking ?? -0.01
  const lh     = layer.lineHeight ?? 1.05
  const tcase  = layer.case === 'upper' ? 'uppercase' : layer.case === 'lower' ? 'lowercase' : 'none'
  const align  = layer.textAlign ?? 'center'
  const vAlign = layer.verticalAlign === 'top' ? 'flex-start'
    : layer.verticalAlign === 'bottom' ? 'flex-end' : 'center'
  const text   = escapeXml(applyCase(layer.text ?? '', layer.case)).replace(/\n/g, '<br/>')
  const strokeCss = strokeColor && sw > 0
    ? `-webkit-text-stroke:${sw}px ${strokeColor};paint-order:stroke fill;`
    : ''
  return `<foreignObject x="${layer.x.toFixed(2)}" y="${layer.y.toFixed(2)}" width="${layer.w.toFixed(2)}" height="${layer.h.toFixed(2)}">
<div xmlns="http://www.w3.org/1999/xhtml" style="width:100%;height:100%;display:flex;align-items:${vAlign};font-family:${family};font-weight:${weight};font-style:${italic};font-size:${size}px;letter-spacing:${track}em;line-height:${lh};text-transform:${tcase};text-align:${align};color:${paint ? 'transparent' : color};${paint ? `${Object.entries(paint).map(([k, v]) => `${k.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)}:${escapeXml(v)}`).join(';')};-webkit-background-clip:text;background-clip:text;` : ''}${strokeCss}white-space:pre-wrap;word-wrap:break-word;">${text}</div>
</foreignObject>`
}

/* Loop layer — rasterize the loop's CURRENT frame (transport t) to a data
 * URL and embed as <image>, mirroring the photo path. Vector export of a
 * canvas2d draw fn isn't possible; a snapScale× raster snapshot matches
 * what the user sees at the export's output resolution. */
function loopLayerSvg(layer, snapScale) {
  const loop = defFor(layer)
  if (!loop || typeof document === 'undefined') return ''
  const lw = Math.max(1, layer.w ?? 0)
  const lh = Math.max(1, layer.h ?? 0)
  const x = (layer.x ?? 0).toFixed(2)
  const y = (layer.y ?? 0).toFixed(2)
  /* Engine (GL) loops: snapshot the LIVE layer canvas — every engine renders
   * with preserveDrawingBuffer, so toDataURL captures the current frame.
   * Spinning a throwaway engine offscreen per export would drag the whole GL
   * stack in for one frame. */
  if (loop.kind === 'engine') {
    const live = document.querySelector(`canvas[data-layer-id="${layer.id}"]`)
    if (!live) return ''
    return `<image href="${escapeXml(live.toDataURL('image/png'))}" x="${x}" y="${y}" width="${lw.toFixed(2)}" height="${lh.toFixed(2)}"/>`
  }
  /* THE CANVAS IS THE FRAME (plan 75 W1c): a loop on screen is read off its live canvas, never drawn a second time, so a
     sim that steps once per draw steps once per frame here as there. Read always in a render (the vector below is not
     the picture the canvas draws); in a still, a raster loop's canvas when it is at the export's size (a render lifts it
     there, previewScale liftLoops); else drawn below, as before */
  const live = document.querySelector(`canvas[data-layer-id="${layer.id}"]`)
  if (live && (isRendering() || (!loop.svg && live.width === Math.round(lw * snapScale) && live.height === Math.round(lh * snapScale)))) {
    return `<image href="${escapeXml(live.toDataURL('image/png'))}" x="${x}" y="${y}" width="${lw.toFixed(2)}" height="${lh.toFixed(2)}"/>`
  }
  /* a loop that draws vector (the growing line, plan 43 § 4.1) exports as vector, not a snapshot */
  /* with a gradient on one of its colours the picture is pixels (plan 121 1.3) */
  const vec = loop.paintKeys?.some((k) => k && layer[`${k}Paint`]?.type === 'gradient') ? null : loop.svg?.(lw, lh, loopDrawParams(loop, layer))
  if (vec) return `<svg x="${x}" y="${y}" width="${lw.toFixed(2)}" height="${lh.toFixed(2)}" viewBox="0 0 ${lw} ${lh}">${vec}</svg>`
  const scale = snapScale
  const c = document.createElement('canvas')
  c.width = Math.round(lw * scale)
  c.height = Math.round(lh * scale)
  /* read back at once (toDataURL), and a CPU canvas: the GPU's glyph atlas drew the same text at one u differently
     from one export to the next (plan 75 1.1, the glyph vortex), the CPU raster draws it the same every time */
  const g = c.getContext('2d', { willReadFrequently: true })
  g.scale(scale, scale)
  /* Same bg suppression as the live LoopLayer (fresh canvas → already clear). */
  drawLoopFrame(g, loop, transport.getT(), lw, lh, loopDrawParams(loop, layer))
  return `<image href="${escapeXml(c.toDataURL('image/png'))}" x="${x}" y="${y}" width="${lw.toFixed(2)}" height="${lh.toFixed(2)}"/>`
}

/* Kinetic-type layer — VECTOR export: serialize the live engine's SVG subtree
 * (the engine renders pure <text> glyphs with inline styles) and embed it as
 * a nested <svg> at the layer's bounds, with the used fonts inlined as base64
 * @font-face css (warmed at layer mount — see kinetic/fonts.js). Crisp at any
 * @Nx; the PNG path rasterizes it through the same SVG-in-<img> pipeline the
 * labs engine used, where data-URI fonts resolve fine. If the font cache
 * isn't warm yet the glyphs fall back to system faces in the export — the
 * live canvas is unaffected. */
function kineticLayerSvg(layer) {
  if (typeof document === 'undefined') return ''
  const host = document.querySelector(`[data-kinetic-host][data-layer-id="${layer.id}"]`)
  const svg = host?.querySelector('svg')
  if (!svg) return ''
  const clone = svg.cloneNode(true)
  clone.setAttribute('x', (layer.x ?? 0).toFixed(2))
  clone.setAttribute('y', (layer.y ?? 0).toFixed(2))
  const css = kineticFontCss(layer.comp)
  if (css) {
    const style = document.createElementNS('http://www.w3.org/2000/svg', 'style')
    style.textContent = css
    clone.insertBefore(style, clone.firstChild)
  }
  return new XMLSerializer().serializeToString(clone)
}

/* Recursive group export: a `<g transform="translate(gx gy)">` containing
 * each child's wrapped body. Children's own x/y/w/h are group-relative;
 * the translate restores canvas-absolute positioning. */
function groupLayerSvg(layer, palette, w, h, idx, defs, snapScale) {
  const gx = layer.x ?? 0
  const gy = layer.y ?? 0
  const childBodies = (layer.children ?? [])
    .map((child, i) => layerToSvg(child, palette, w, h, `${idx}-${i}`, defs, snapScale))
    .filter(Boolean)
    .join('\n')
  if (!childBodies) return ''
  return `<g transform="translate(${gx} ${gy})">${childBodies}</g>`
}

/* Per-layer dispatch + opacity/blend wrap. Returns the wrapped body string,
 * or empty string for invisible / unrenderable layers. Mutates `defs`
 * (pattern layer pushes a `<pattern>` def). Exported — rasterizeLayer (the
 * universal-effects source seam) builds a single-layer SVG from it. */
export function layerToSvg(layer, palette, w, h, idx, defs, snapScale = 2) {
  if (layer.visible === false) return ''  /* undefined ⇒ visible, like the DOM renderer */
  /* the layer model (W22, ./layerModel.js): an image fill and content rows export as the old layers they draw as */
  if (hasVehicles(layer)) return expandLayer(layer).map((v, i) => layerToSvg(v, palette, w, h, `${idx}v${i}`, defs, snapScale)).join('')
  const out = layerToSvgBody(layer, palette, w, h, idx, defs, snapScale)
  /* a vehicle is clipped to its layer's outline (a shape that is not a plain box) */
  if (!out || !layer._clipOutline) return out
  defs.push(`<clipPath id="kol-vclip-${idx}"><path d="${layer._clipOutline}"/></clipPath>`)
  return `<g clip-path="url(#kol-vclip-${idx})">${out}</g>`
}

function layerToSvgBody(layer, palette, w, h, idx, defs, snapScale) {
  /* Effected non-photo layer — snapshot the LIVE effect-chain canvas (photo
   * has its own branch inside photoLayerSvg). Filtered 2d LOOPS route here
   * too now: their live canvas holds the chained pixels, while loopLayerSvg
   * would re-draw the RAW loop and lose the chain (engine loops can't host
   * filters, so they still fall through to loopLayerSvg's snapshot branch).
   * wrap() below still applies opacity/blend/rotation — the backing store
   * holds unrotated content. */
  if (hasEnabledFilters(layer) && layer.type !== 'photo' && typeof document !== 'undefined') {
    const live = document.querySelector(`canvas[data-layer-id="${layer.id}"]`)
    if (live) {
      const body = `<image href="${escapeXml(live.toDataURL('image/png'))}" x="${(layer.x ?? 0).toFixed(2)}" y="${(layer.y ?? 0).toFixed(2)}" width="${(layer.w ?? 0).toFixed(2)}" height="${(layer.h ?? 0).toFixed(2)}"/>`
      return wrap(layer, body, defs, w, h)
    }
  }
  let body = ''
  switch (layer.type) {
    case 'background': body = backgroundLayerSvg(layer, palette, w, h); break
    /* a frame (frames as objects, C1) where it is drawn as a layer: its fill as a box */
    case 'frame': {
      /* plan 60 W1.2: a frame's paint in place of its colour, under its stroke */
      const painted = paintDraws(layer.fill)
      const fill = layer.color == null || painted ? null : paintAlphaExport(resolveColor(layer.color, palette), layer.fillOpacity, layer.fillHidden)
      body = (painted ? paintFillSvg({ type: 'shape', kind: 'rect', id: layer.id, x: layer.x ?? 0, y: layer.y ?? 0, w: layer.w ?? 0, h: layer.h ?? 0, radius: layer.radius, radii: layer.radii, fill: layer.fill }, palette, defs) : '')
        + frameBoxSvg(layer, palette, fill, 1, layer.x ?? 0, layer.y ?? 0, layer.w ?? 0, layer.h ?? 0)
      break
    }
    case 'pattern': {
      const out = patternLayerSvg(layer, palette, w, h, idx)
      if (out) { defs.push(out.def); body = out.body }
      break
    }
    case 'photo':      body = photoLayerSvg(layer, w, h, idx, defs, snapScale); break
    case 'shape':      body = paintFillSvg(layer, palette, defs) + shapeLayerSvg(paintless(layer), palette); break
    case 'path':       body = paintFillSvg(layer, palette, defs) + pathLayerSvg(paintless(layer), palette); break
    case 'bool':       body = boolLayerSvg(layer, palette); break
    case 'text':       body = textLayerSvg(layer, palette, defs); break
    case 'group':      body = groupLayerSvg(layer, palette, w, h, idx, defs, snapScale); break
    case 'loop':
    case 'misc':       body = loopLayerSvg(layer, snapScale); break
    case 'kinetic':    body = kineticLayerSvg(layer); break
    /* Repeat (plan 53 § 3.1) — each copy is the source's own export inside the copy's matrix */
    case 'repeat': {
      const src = layer._source ?? (layer.sourceId ? findDeep(buildLayers, layer.sourceId) : null)
      if (!src || src.w == null) break
      body = copyMatrices(layer, { x: src.x ?? 0, y: src.y ?? 0, w: src.w, h: src.h })
        .map((m) => `<g transform="matrix(${m.map((v) => v.toFixed(4)).join(' ')})">${layerToSvg({ ...src, visible: true }, palette, w, h, idx, defs, snapScale)}</g>`).join('')
      break
    }
    /* Generate (plan 52 § 1.1) — real vector: the ground rect and one path, never a snapshot */
    case 'generate': {
      const generateBody = pack('generators')?.generateBody
      if (!generateBody) break
      const ink = resolveColor(layer.color, palette) ?? '#FFFFFF'
      const bg = layer.bg == null ? null : resolveColor(layer.bg, palette)
      body = `<g transform="translate(${(layer.x ?? 0).toFixed(2)} ${(layer.y ?? 0).toFixed(2)})">${generateBody(layer, { ink, bg })}</g>`
      break
    }
    default: break
  }
  if (!body) return ''
  return wrap(layer, body, defs, w, h)
}

/* a frame's box as FrameLayer draws it: its fill under its corners (one radius or [TL, TR, BR, BL]) and its one stroke
 * inside the box, inset by half the width as the rect shape exports */
function frameBoxSvg(frame, palette, fill, fillOpacity, x, y, w, h) {
  const ring = frame ? strokeRing(frame, w, h) : null
  const sw = frame?.stroke && (frame.strokeWidth > 0 || ring) ? frame.strokeWidth : 0
  const ref = sw || ring ? resolveColor(frame.stroke, palette) : null
  const token = typeof ref === 'string' && ref.match(/^var\((--[^),\s]+)/)
  const stroke = ref ? paintAlphaExport(token ? (resolveCssVar(token[1]) || null) : ref, frame.strokeOpacity, frame.strokeHidden) : null
  if (!fill && !stroke) return ''
  /* W6.1: a stroke centred, outside or per side: the fill box without it, then the stroke's own shape */
  if (ring) {
    const box = fill ? frameBoxSvg({ ...frame, stroke: null, strokeWidth: 0 }, palette, fill, fillOpacity, x, y, w, h) : ''
    return `${box}${stroke ? `<g transform="translate(${x.toFixed(2)} ${y.toFixed(2)})">${strokeRingSvg(ring, stroke)}</g>` : ''}`
  }
  const paint = `fill="${fill || 'none'}"${fill && fillOpacity < 1 ? ` fill-opacity="${fillOpacity}"` : ''}${stroke ? ` stroke="${stroke}" stroke-width="${sw}"` : ''}`
  const half = stroke ? sw / 2 : 0
  if (Array.isArray(frame?.radii)) {
    return `<path transform="translate(${x.toFixed(2)} ${y.toFixed(2)})" d="${shapeOutlineD({ kind: 'rect', w, h, strokeWidth: half * 2, radii: frame.radii })}" ${paint}/>`
  }
  const rx = frame?.radius > 0 ? ` rx="${Number(frame.radius).toFixed(2)}"` : ''
  return `<rect x="${(x + half).toFixed(2)}" y="${(y + half).toFixed(2)}" width="${Math.max(0, w - half * 2).toFixed(2)}" height="${Math.max(0, h - half * 2).toFixed(2)}"${rx} ${paint}/>`
}

/* `fill` / `fillOpacity` (plan-2026-11-18-kolbox-system 11.3): the frame's own fill, a concrete color, painted as one
 * rect under the layers. The frame's X and Y never reach here: layers are frame-relative, so the export is the same
 * wherever the frame sits. */
/* `viewW` (frames as objects, C1): the exported frame's width in page units, its layers given frame-relative; the
 * height follows canvasW by canvasH. Unset, the 1080-wide stage as always. */
/* the px per page unit a 2D loop is rastered at in an export `outW` px wide over `viewW` units (null: the 1080 stage) at
   `rasterScale`: what buildLayersSvg uses, and what a render lifts the live loop canvases to (render.js regionFrames) */
export const snapScaleOf = (outW, viewW, rasterScale = 1) => Math.min(4, Math.max(2, (outW / (viewW > 0 ? viewW : CANVAS_W)) * rasterScale))
/* `fillPaint` (plan 60 W1.2): the page's or the frame's paint (a gradient, a picture) over its colour */
export function buildLayersSvg({ layers, palette, aspect = '1:1', customRatio = null, canvasW = null, canvasH = null, rasterScale = 1, fill = null, fillOpacity = 1, viewW = null, edge = null, fillPaint = null }) {
  buildLayers = layers
  /* Virtual coordinate space (what layers are positioned in) stays at the
   * 1080-wide baseline; the SVG's width/height carry the real output pixels.
   * viewBox = virtual, so a 1920×1080 export just scales the same geometry —
   * no per-layer coordinate change. Falls back to aspect when no explicit
   * dimensions are passed (legacy callers). vh keeps the EXACT quotient —
   * rounding would drift the viewBox ratio off the output ratio and the
   * default meet-scaling would paint ~1px transparent gutters in the PNG. */
  const useDims = canvasW > 0 && canvasH > 0
  const vw = viewW > 0 ? viewW : CANVAS_W
  const vh = useDims ? vw * (canvasH / canvasW) : aspectToWH(aspect, customRatio).h
  const outW = useDims ? canvasW : vw
  const outH = useDims ? canvasH : vh
  /* Snapshot/redraw rasters (2d loops, video frames) bake INSIDE the SVG at
   * this many device px per virtual unit: output px per unit × the PNG's
   * @Nx `rasterScale`. Floor 2 keeps the historical 2× loop quality; cap 4
   * bounds canvas memory on big exports. Live-canvas snapshots (engine
   * loops, filtered layers) stay at their backing-store resolution. */
  const snapScale = snapScaleOf(outW, vw, rasterScale)

  const defs = []
  const bodies = []
  /* THE PICTURE'S BOX (W5, W6.1): a turned frame is drawn turned about its centre, in the box that holds it turned; loose
     layers grow the box by the stroke that reaches past them (centred or outside) */
  const rot = edge?.rotation ? Number(edge.rotation) : 0
  let vb = [0, 0, vw, vh]
  if (rot) {
    const r = (rot * Math.PI) / 180, c = Math.abs(Math.cos(r)), si = Math.abs(Math.sin(r))
    const bw = vw * c + vh * si, bh = vw * si + vh * c
    vb = [(vw - bw) / 2, (vh - bh) / 2, bw, bh]
  } else if (!edge && viewW > 0) {
    let [x0, y0, x1, y1] = [0, 0, vw, vh]
    for (const c of layers) {
      /* a painted stroke's carrier reaches as far as its stroke, not its grown box (plan 60 W1.1) */
      const l = c._strokeMask ? { ...c._strokeMask.layer, x: c.x + c._strokeMask.pad, y: c.y + c._strokeMask.pad } : c
      if (typeof l.x !== 'number' || l.w == null || c.rotation) continue
      const [t, r, b, lf] = strokeOutset(l)
      x0 = Math.min(x0, l.x - lf); y0 = Math.min(y0, l.y - t); x1 = Math.max(x1, l.x + l.w + r); y1 = Math.max(y1, l.y + l.h + b)
    }
    vb = [x0, y0, x1 - x0, y1 - y0]
  }
  const turn = rot ? ` transform="rotate(${rot.toFixed(2)} ${(vw / 2).toFixed(2)} ${(vh / 2).toFixed(2)})"` : ''
  /* `edge`: the exported frame itself, for its corners and stroke, and each of its fills and strokes (W6.2) */
  const boxPaint = () => {
    if (!paintDraws(fillPaint)) return ''
    const out = paintFillSvg({ type: 'shape', kind: 'rect', id: 'kol-box-paint', x: 0, y: 0, w: vw, h: vh, radius: edge?.radius, radii: edge?.radii, fill: fillPaint }, palette, defs)
    return out && turn ? `<g${turn}>${out}</g>` : out
  }
  if (edge) {
    /* the frame at the picture's origin; the turn goes round what is drawn */
    const still = { ...edge, x: 0, y: 0, rotation: 0 }
    const asLayer = (l, idx) => {
      const c = layerToSvg(resolveLayer(l, transport.getCtx()), palette, vw, vh, idx, defs, snapScale)
      if (c) bodies.push(turn ? `<g${turn}>${c}</g>` : c)
    }
    /* a picture, clip, pattern or generator fill draws as its layer, as the canvas draws it (layerModel fillVehicle);
       it keeps the frame's id, which finds its live canvas */
    const own = fillVehicle({ ...still, fill: fillPaint, opacity: 1, blend: 'normal' })
    paintStack(still).forEach((p, i) => {
      /* plan 60 W1.1: a painted stroke draws as its carrier (layerModel strokeCarrier), and a painted fill row as its
         layer, at the frame's origin, turned with it */
      if (p._strokeMask || (i > 0 && (p.type !== 'frame' || paintDraws(p.fill)))) return asLayer(p, `edge${i}`)
      const color = i === 0 ? (paintDraws(fillPaint) ? null : fill) : p.color == null ? null : (() => {
        const ref = resolveColor(p.color, palette)
        const token = typeof ref === 'string' && ref.match(/^var\((--[^),\s]+)/)
        return paintAlphaExport(token ? (resolveCssVar(token[1]) || null) : ref, p.fillOpacity, p.fillHidden)
      })()
      /* the paint under the frame's own stroke */
      if (i === 0 && own) asLayer(own, 'edgefill')
      else if (i === 0) { const bp = boxPaint(); if (bp) bodies.push(bp) }
      const box = frameBoxSvg(p, palette, color, i === 0 ? fillOpacity : 1, 0, 0, vw, vh)
      if (box) bodies.push(turn ? `<g${turn}>${box}</g>` : box)
    })
  }
  else {
    if (fill) bodies.push(`<rect width="${vw}" height="${vh}" fill="${fill}"${fillOpacity < 1 ? ` fill-opacity="${fillOpacity}"` : ''}/>`)
    const bp = boxPaint()
    if (bp) bodies.push(bp)
  }
  /* a frame that clips (W5) cuts its layers to its outline; its own stroke is not cut */
  const frameClip = edge && edge.clip !== false
  const at = bodies.length

  /* masks (G8): a mask layer draws nothing; its target is wrapped in a clip of the mask's outline,
     both in canvas coords */
  /* a mask's outline is its own body's, never one of its vehicles' (they share its id) */
  const byId = new Map(layers.filter((l) => l._v !== 'fill' && l._v !== 'content').map((l) => [l.id, l]))
  layers.forEach((layer, idx) => {
    if (layer.isMask) return
    const body = layerToSvg(layer, palette, vw, vh, idx, defs, snapScale)
    if (!body) return
    const mask = layer.maskedBy && byId.get(layer.maskedBy)
    const d = mask ? canvasOutline(mask) : null
    if (d) {
      const cid = `kol-mask-${idx}`
      defs.push(`<clipPath id="${cid}"><path d="${d}"/></clipPath>`)
      bodies.push(`<g clip-path="url(#${cid})">${body}</g>`)
    } else bodies.push(body)
  })

  if (frameClip && bodies.length > at) {
    const rx = edge.radius > 0 ? ` rx="${Number(edge.radius).toFixed(2)}"` : ''
    defs.push(`<clipPath id="kol-frame-clip"><rect width="${vw}" height="${vh}"${rx}${turn}/></clipPath>`)
    bodies.splice(at, bodies.length - at, `<g clip-path="url(#kol-frame-clip)">${bodies.slice(at).join('\n')}</g>`)
  }
  const defsBlock = defs.length ? `<defs>${defs.join('')}</defs>` : ''
  const k = outW / vw
  const n = (v) => Number(v.toFixed(3))
  const [bx, by, bw, bh] = vb
  const grown = bx !== 0 || by !== 0 || bw !== vw || bh !== vh

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${grown ? n(bw * k) : outW}" height="${grown ? n(bh * (outH / vh)) : outH}" viewBox="${grown ? `${n(bx)} ${n(by)} ${n(bw)} ${n(bh)}` : `0 0 ${vw} ${vh}`}">
${defsBlock}
${bodies.join('\n')}
</svg>`
}

/* Generic blob/canvas helpers for SVG + PNG download. Inlined here after
 * Compositor lab folded into Compose; previously these lived in
 * `compositor/build.js`. */
export function downloadComposeSvg(svgString, filename) {
  downloadBlob(new Blob([svgString], { type: 'image/svg+xml' }), filename)
}

/* Rasterize a compose SVG string to a PNG Blob at `scale`× the SVG's own
 * width/height (the @Nx bump; internal rasters are already baked at rasterScale
 * inside the SVG). Returns a Promise<Blob> and triggers NO download — the
 * hook's renderComposePngBlob(aspect, scale) builds the SVG then calls this,
 * and downloadComposePng wraps it for the single-file path. */
/* THE RASTERISER IS THE DS'S (export-and-history-want-packaging, 2026-09-04).
 * IMPORTED and then re-exported, not `export … from`: a bare re-export creates
 * no local binding, so `downloadComposePng` below would have called an
 * undefined name at runtime while the build stayed green. The BUILDER above
 * stays local — assembling an SVG welds to this app's layer schema and was
 * never the reusable half. */
export { svgToPngBlob }

export function downloadComposePng(svgString, filename, scale = 1) {
  svgToPngBlob(svgString, scale)
    .then((pngBlob) => downloadBlob(pngBlob, filename))
    .catch(() => {})
}
