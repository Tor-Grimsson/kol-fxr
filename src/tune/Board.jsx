import { useLayoutEffect, useRef, useState } from 'react'
import { ConstructionAnchor as Anchor, ConstructionScale, ConstructionDimension as Dimension, ConstructionForm as Form, ConstructionFrameLine as FrameLine, ConstructionUnitBlock as UnitBlock, ObjectControlGradient, Tooltip } from '@kolkrabbi/kol-component'
import { grid, keylines, systemDrag } from './engine/index.js'
import { boardView, isSentence } from './tune.js'
import { isRuled } from './engine/rules.js'
import { SYSTEM_HANDLES, spread } from './handles.js'
import { MeasureHandle, RulesLayer, glided } from './Rules.jsx'

/* THE TUNER'S BOARD, DRAWN BY FXR (plan 73 3.1, 2026-11-29), in place of kol-component's LogoSystem and LogoTuner. One
   board for both: System in Generate, the Tuner in Modify, from fxr's engine (./engine/, its lines handed by kind in
   `marks`) with the six marks of the construction style (kol-component's Construction marks, the Atlas sheet's) and nothing else:
     Form       the form (as a line at Show's "outline only")
     FrameLine  the form's box, its edges run to the board's edges; the grid and the comb when they are switched on
     Guide      the construction circles, arcs and arms, the keylines, the traced original
     Anchor     the joints (the Tuner) and the box's corners, centres and the angle's point (System)
     Dimension  the measures: System's brackets and angle, the Tuner's unit and its numbers (corner angles, rungs)
     UnitBlock  System's steps and the keylines' clear space
   The handles to drag are controls, KOL's: the first circle's centre, radius and angle are ObjectControlGradient's ring,
   laid over the board at the form's frame, the rest its OverlayMark. Every element carries `data-mark`. A label that is a
   sentence is never drawn: it is the Readout's (./TuneMode.jsx, plan 73 3.2). The board is a light sheet on the stage,
   the style's Light roles, as it always was.
   `s` the visit (./tune.js): Show's step and the Construction opacity are its settings' (`constructionAmount`,
   `constructionOpacity`, 3.3 and 3.4), `peek` (H) the form alone; `solid` (Space held) the form alone, filled. */

const W = 1200, H = 800
const on = (v, d) => (v === undefined || v === null || v === '' ? d : !(v === false || v === 'false'))
const ALL = ['frame', 'guide', 'anchor', 'dimension', 'unit']
/* Show's five steps (the canvas's constructionAmount): the marks each keeps besides the form */
export const SHOW_MARKS = { 1: ALL, 0.75: ['frame', 'guide', 'anchor'], 0.5: ['frame', 'anchor'], 0.25: [], 0: [] }
export const showStep = (a) => { const n = a === undefined || a === null || a === '' || isNaN(+a) ? 1 : +a; return [1, 0.75, 0.5, 0.25, 0].reduce((b, x) => (Math.abs(x - n) < Math.abs(b - n) ? x : b), 1) }

/* the 24-unit keylines on a box `B` around (ox, oy): the three keyline boxes, the centre circle and the diagonals as
   guides, the clear space in each corner (2 of the 24) as unit blocks */
function keylineMarks(B, ox, oy) {
  const K = keylines(B, '#eeede8', ox, oy), u = B / 24, c = 2 * u
  return {
    guides: [K.key, K.diag],
    units: [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([sx, sy]) => ({ x: ox + (sx < 0 ? -B / 2 : B / 2 - c), y: oy + (sy < 0 ? -B / 2 : B / 2 - c), w: c, h: c, n: '2' })),
  }
}
/* a box's four edges, each run to the board's visible edge, its line falling inside the box */
const boxEdges = (x0, y0, x1, y1) => [{ y: y0 }, { y: y1 }, { x: x0 }, { x: x1 }]
const near = (a, b) => Math.abs(a - b) < 0.01
/* the form as a line (Show's "outline only"): its edge 1 px outside it. Stroked 2 and filled with the ground over the
   stroke, so only the outer half shows and the seams of a form drawn in slices (System's) stay hidden */
/* NUMBERS NEVER SIT ON THE FORM (the Atlas sheet's rule: every number is outside the form). A number placed by the
   engine at a point (a corner's angle, a rung, "0.50y", "y") whose box lands on the form's fill or on a handle is
   moved to the nearest clear place around where the engine set it, outward ring by ring; a run of unit blocks whose
   centred number a handle covers sets its numbers beside the run, on the side away from the form. Boxes are the
   number's at fxr's mono 14 (advance 0.6 em, box 18 high), in screen pixels over `k` */
const ADV = 8.4, ASC = 13.5, DESC = 4.5, PAD = 2
let probe = null
function placeNumbers(dims, units, formD, fillRule, handles, k, hw, hh) {
  probe ??= document.createElement('canvas').getContext('2d')
  let path = null
  try { path = formD ? new Path2D(formD) : null } catch { path = null }
  const rule = fillRule === 'evenodd' ? 'evenodd' : 'nonzero'
  const taken = [...handles]
  const hit = (a, b) => a[0] < b[2] && b[0] < a[2] && a[1] < b[3] && b[1] < a[3]
  const onForm = (b) => {
    if (!path) return false
    for (let i = 0; i <= 10; i++) for (let j = 0; j <= 5; j++) if (probe.isPointInPath(path, b[0] + (b[2] - b[0]) * i / 10, b[1] + (b[3] - b[1]) * j / 5, rule)) return true
    return false
  }
  const clear = (b) => !onForm(b) && !taken.some((h) => hit(b, h)) && b[0] > -hw && b[2] < hw && b[1] > -hh && b[3] < hh
  const p = PAD / k
  /* the measured brackets' lines are taken too (plan 114 2.3): a number set clear of the form must not sit on one */
  for (const d of dims) if (d.x1 != null && d.x2 != null) taken.push([Math.min(d.x1, d.x2) - 6 / k, Math.min(d.y1, d.y2) - 6 / k, Math.max(d.x1, d.x2) + 6 / k, Math.max(d.y1, d.y2) + 6 / k])
  /* and their own numbers, where KOL's ConstructionDimension sets them: beside an upright bracket's middle, under or
     over a level one's */
  for (const d of dims) {
    if (d.x1 == null || d.x2 == null || d.n == null || d.d != null) continue
    const up = Math.abs(d.y2 - d.y1) >= Math.abs(d.x2 - d.x1), side = d.side ?? 1, w = String(d.n).length * ADV / k
    const mx = (d.x1 + d.x2) / 2 + (up ? side * 6 / k : 0), my = (d.y1 + d.y2) / 2 + (up ? 0 : side * 6 / k)
    taken.push(up
      ? [side > 0 ? mx - p : mx - w - p, my - 9 / k - p, side > 0 ? mx + w + p : mx + p, my + 9 / k + p]
      : [mx - w / 2 - p, side > 0 ? my - p : my - 18 / k - p, mx + w / 2 + p, side > 0 ? my + 18 / k + p : my + p])
  }
  /* the box of a text set at x (its anchor) on baseline y */
  const boxOf = (n, x, y, anchor) => {
    const w = String(n).length * ADV / k, x0 = anchor === 'middle' ? x - w / 2 : anchor === 'end' ? x - w : x
    return [x0 - p, y - ASC / k - p, x0 + w + p, y + DESC / k + p]
  }
  const out = dims.map((d) => {
    if (d.n == null || !d.at || d.x1 != null) return d
    const [x, y] = d.at, b0 = boxOf(d.n, x, y, d.anchor)
    if (clear(b0)) { taken.push(b0); return d }
    for (let r = 4; r <= 160; r += 4) {
      for (let a = 0; a < 16; a++) {
        const dx = Math.cos(a * Math.PI / 8) * r / k, dy = Math.sin(a * Math.PI / 8) * r / k
        const b = [b0[0] + dx, b0[1] + dy, b0[2] + dx, b0[3] + dy]
        if (clear(b)) { taken.push(b); return { ...d, at: [x + dx, y + dy] } }
      }
    }
    taken.push(b0)
    return d
  })
  /* unit blocks: a run (one column) whose centred numbers are covered moves its numbers beside it, away from the form */
  const cols = new Map()
  for (const u of units) if (u.n != null && !u.gap) { const key = `${u.x}:${u.w}`; cols.set(key, [...(cols.get(key) ?? []), u]) }
  const moved = new Set()
  for (const run of cols.values()) {
    const covered = run.some((u) => { const cx = u.x + u.w / 2, cy = u.y + u.h / 2; return !clear(boxOf(u.n, cx, cy + (ASC - DESC) / 2 / k, 'middle')) })
    if (covered) run.forEach((u) => moved.add(u))
  }
  const unitsOut = units.map((u) => {
    if (!moved.has(u)) return u
    const left = u.x + u.w / 2 < 0
    return { ...u, nAt: left ? [u.x - 6 / k, u.y + u.h / 2] : [u.x + u.w + 6 / k, u.y + u.h / 2], nAnchor: left ? 'end' : 'start' }
  })
  return [out, unitsOut]
}

/* the measures the ring's two handles write */
const ON_RING = ['axisAt', 'y', 'angle']
const OUTLINE = { fill: 'var(--kol-construction-ground)', stroke: 'var(--kol-construction-form)', strokeWidth: 2, vectorEffect: 'non-scaling-stroke', paintOrder: 'stroke' }

/* a System measure's value, for its handle's name */
const systemValue = (v, key) => { const m = v.measures; if (!m || m[key] == null) return ''; return key === 'angle' ? `${m[key]}°` : String(m[key]) }

export default function Board({ s: given, store, solid = false, onDrag, onDragReset, onFile }) {
  /* a Lock's glide draws the parts between where they were and where they lock (plan 113 2.2) */
  const s = glided(given)
  const svg = useRef(null), dragging = useRef(null)
  const modify = s.tab === 'modify', p = modify ? s.mod : s.gen, peek = !!s.peek
  const [box, setBox] = useState({ w: 0, h: 0 })
  useLayoutEffect(() => {
    const el = svg.current
    if (!el) return undefined
    const read = () => { const r = el.getBoundingClientRect(); setBox({ w: r.width, h: r.height }) }
    read()
    const o = new ResizeObserver(read)
    o.observe(el)
    return () => o.disconnect()
  }, [modify]) /* Generate and Modify mount the svg in different roots */
  const v = boardView(s, peek && modify)
  const k = box.w && box.h ? Math.min(box.w / W, box.h / H) : 1, hw = (box.w || W) / 2 / k, hh = (box.h || H) / 2 / k
  const step = showStep(p.constructionAmount), formOnly = peek || solid
  const opacity = Math.max(0, Math.min(100, +(p.constructionOpacity ?? 100))) / 100
  const construction = on(p.construction, true), math = on(p.math, true)
  const kinds = new Set(formOnly ? [] : SHOW_MARKS[step])
  const show = (kind, sw = true) => kinds.has(kind) && sw
  const mark = { opacity, pointerEvents: 'none' }

  /* every mark by kind, from the engine's view */
  const frames = [], frameDs = [], guides = [], anchors = [], dims = [], units = []
  let formBox
  if (modify) {
    const m = v.marks ?? {}, B = v.box || 480
    formBox = [v.boxX - B / 2, v.boxY - B / 2, v.boxX + B / 2, v.boxY + B / 2]
    if (v.gridD) frameDs.push(v.gridD)
    for (const d of [v.comb0, v.comb1, v.comb2]) if (d) frameDs.push(d)
    if (construction && m.guides) guides.push(m.guides)
    if (construction) anchors.push(...(m.anchors ?? []))
    if (on(p.outline, false) && p.view !== 'original' && m.original) guides.push(m.original)
    if (math) {
      const labels = (v.labels ?? []).filter((l) => !isSentence(l.t)), unit = labels.find((l) => /^x = /.test(l.t))
      if (m.span) dims.push({ ...m.span, n: unit?.t, side: -1 })
      for (const l of labels) if (l !== unit) dims.push({ at: [l.x, l.y - 1], n: l.t })
    }
    if (on(p.keylines, false)) { const K = keylineMarks(B * 1.2, v.boxX, v.boxY); guides.push(...K.guides); units.push(...K.units) }
  } else {
    const m = v.marks ?? {}, B = v.box || 480
    formBox = [-B / 2, -B / 2, B / 2, B / 2]
    if (p.grid && p.grid !== 'off' && v.measures) frameDs.push(grid(p.grid, (+p.gridStep || 1) * Math.abs(v.measures.x) * B, +p.gridTurn || 0))
    if (construction) { guides.push(...(m.guides ?? []).filter(Boolean)); anchors.push(...(m.anchors ?? [])) }
    if (math) {
      for (const d of m.dims ?? []) {
        if (!isSentence(d.n)) dims.push(d)
        else if (d.x1 != null || d.d) dims.push({ ...d, n: undefined }) /* a harmony's name is a sentence: the Readout's */
      }
      /* a step near 0 has no block to draw: KOL's UnitBlock needs more than its 1px line */
      units.push(...(m.units ?? []).filter((u) => u.w * k > 1))
    }
    if (on(p.keylines, false)) { const K = keylineMarks(B * 1.2, 0, 0); guides.push(...K.guides); units.push(...K.units) }
  }
  frames.push(...boxEdges(...formBox))
  /* anchors once each, on the board */
  const seen = []
  const handleOn = !modify && !formOnly && on(p.handles, true)
  /* plan 113 2.5: the System's handles set apart at 20px on screen, each marked by its kind and named on hover. The ring
     has the axis, the first radius and the angle (plan fills, effects, tuner 6.7), so its two handles take their places
     first and the rest keep clear of them */
  const B = v.box || 480, centre = handleOn && v.measures && v.handlePts.find((h) => h.k === 'axisAt')?.p
  const ring = centre ? (() => {
    const m = v.measures, up = m.mirror ? 180 - m.angle : m.angle, turn = ((((m.flip ? up : -up) % 360) + 540) % 360) - 180, a = turn * Math.PI / 180
    return { x: centre[0] / B + 0.5, y: centre[1] / B + 0.5, radius: m.y, angle: turn, end: [centre[0] + Math.cos(a) * m.y * B, centre[1] + Math.sin(a) * m.y * B] }
  })() : null
  const ringPts = ring ? [{ k: 'ring-origin', p: centre }, { k: 'ring-end', p: ring.end }] : []
  const sysHandles = handleOn ? spread([...ringPts, ...v.handlePts.filter((h) => !ON_RING.includes(h.k)).map((h) => ({ k: h.k, p: h.p, axis: SYSTEM_HANDLES[h.k]?.axis, kind: SYSTEM_HANDLES[h.k]?.kind ?? 'place', label: `${SYSTEM_HANDLES[h.k]?.name ?? h.k} ${systemValue(v, h.k)}` }))], k).slice(ringPts.length) : []
  const [hover, setHover] = useState(null)
  const ruledOn = !modify && !formOnly && isRuled(p) && store
  const [dimsAt, unitsAt] = placeNumbers(dims, units, v.d, v.fillRule || (modify ? 'evenodd' : 'nonzero'),
    [...ringPts.map((h) => h.p), ...sysHandles.map((h) => h.at)].map(([x, y]) => [x - 9, y - 9, x + 9, y + 9]), k, hw, hh)
  for (const a of anchors) if (Math.abs(a[0]) <= hw && Math.abs(a[1]) <= hh && !seen.some((b) => near(a[0], b[0]) && near(a[1], b[1]))) seen.push(a)

  const at = (e) => { const pt = svg.current.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY; const q = pt.matrixTransform(svg.current.getScreenCTM().inverse()); return [q.x - W / 2, q.y - H / 2] }
  const move = (e) => { const key = dragging.current; if (!key) return; const q = at(e); onDrag?.({ [key]: systemDrag(p, key, q[0], q[1]) }) }
  /* the ring's new place, read as the measures by the engine's own drag: the centre moves along the axis only (its height
     is the steps'), the outer handle sets the first radius and the angle together */
  const moveRing = (to) => {
    const x = (to.x - 0.5) * B, y = (to.y - 0.5) * B, r = to.radius * B, a = to.angle * Math.PI / 180
    if (to.x !== ring.x || to.y !== ring.y) return onDrag?.({ axisAt: systemDrag(p, 'axisAt', x, y) })
    onDrag?.({ y: systemDrag(p, 'y', x + (v.measures.mirror ? -r : r), y), angle: systemDrag(p, 'angle', x + Math.cos(a) * r, y + Math.sin(a) * r) })
  }
  const ref = !modify && !formOnly && s.reference && (() => { const B = v.box || 480, f = Math.min(B / s.reference.w, B / s.reference.h), w = s.reference.w * f, h = s.reference.h * f; return { x: -w / 2, y: -h / 2, w, h } })()
  const outline = !formOnly && step === 0.25

  const board = (
    <svg ref={svg} viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMid meet" role="img" data-theme="light" data-theme-variant="kolbox" data-board
      aria-label={modify ? 'A form rebuilt from circles and lines' : 'Mark built from a few measures'}
      className="block h-full w-full touch-none select-none" style={{ backgroundColor: 'var(--kol-construction-ground)' }}>
      <ConstructionScale value={k}>
        <g transform={`translate(${W / 2} ${H / 2})`}>
          {ref && <image data-mark="reference" href={s.reference.src} x={ref.x} y={ref.y} width={ref.w} height={ref.h} opacity={0.28} />}
          {show('frame') && frameDs.map((d, i) => <FrameLine key={`g${i}`} d={d} style={mark} />)}
          {show('frame') && frames.map((f, i) => (f.y != null
            ? <FrameLine key={`f${i}`} x1={f.y < 0 ? hw : -hw} y1={f.y} x2={f.y < 0 ? -hw : hw} y2={f.y} style={mark} />
            : <FrameLine key={`f${i}`} x1={f.x} y1={f.x < 0 ? -hh : hh} x2={f.x} y2={f.x < 0 ? hh : -hh} style={mark} />))}
          {show('unit') && unitsAt.map((u, i) => <UnitBlock key={`u${i}`} {...u} style={mark} />)}
          <Form d={v.d || ''} fillRule={v.fillRule || (modify ? 'evenodd' : 'nonzero')}
            {...(outline ? OUTLINE : {})} />
          {show('guide') && guides.map((d, i) => <FrameLine guide key={`c${i}`} d={d} style={mark} />)}
          {show('anchor') && seen.map(([x, y], i) => <Anchor key={`a${i}`} x={x} y={y} style={mark} />)}
          {show('dimension') && dimsAt.map((d, i) => <Dimension key={`d${i}`} {...d} style={mark} />)}
          {handleOn && sysHandles.map((h) => (
            <MeasureHandle key={h.k} h={h} k={k} hovered={hover === h.k} onHover={setHover} data-mark="handle"
              onPointerDown={(e) => { e.preventDefault(); e.stopPropagation(); dragging.current = h.k; e.currentTarget.setPointerCapture(e.pointerId) }}
              onPointerMove={move} onPointerUp={() => { dragging.current = null }} onDoubleClick={(e) => { e.preventDefault(); dragging.current = null; onDragReset?.([h.k]) }} />
          ))}
          {ruledOn && <RulesLayer s={s} store={store} B={v.box || 480} k={k} at={at} />}
        </g>
      </ConstructionScale>
    </svg>
  )
  const drop = { onDragOver: (e) => e.preventDefault(), onDrop: (e) => { e.preventDefault(); onFile?.(e.dataTransfer.files[0]) } }
  if (!modify) {
    return (
      <div className="relative h-full w-full" {...drop}>
        {board}
        {ring && box.w > 0 && (
          <div className="pointer-events-none absolute" data-tune-ring style={{ left: (box.w - B * k) / 2, top: (box.h - B * k) / 2, width: B * k, height: B * k }}
            onPointerDown={(e) => e.stopPropagation()}
            onKeyDown={(e) => { if (e.key.startsWith('Arrow')) e.stopPropagation() }}
            onDoubleClick={(e) => { const id = e.target.closest('[data-gradient-handle]')?.dataset.gradientHandle; if (id) onDragReset?.(id === 'origin' ? ['axisAt'] : ['y', 'angle']) }}>
            <ObjectControlGradient kind="ring" ring={ring} onRing={moveRing} scale={1} />
          </div>
        )}
      </div>
    )
  }
  /* Modify: the board is the place to drop or pick the form's file */
  return (
    <Tooltip asChild label="Choose a logo: an SVG or a black and white image">
      <label className="block h-full w-full cursor-pointer" {...drop}>
        {board}
        <input type="file" accept="image/*,.svg" aria-label="Choose a logo: an SVG or a black and white image" className="sr-only" onChange={(e) => { onFile?.(e.target.files[0]); e.target.value = '' }} />
      </label>
    </Tooltip>
  )
}
