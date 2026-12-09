/* The canvas — the sheet the string sits on. Zoom + pan like Glyphs
 * (pinch / Option + scroll zoom at the pointer, scroll pans). Glyphs draw
 * in font units (y up); labels and handles draw in screen pixels. */

import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { keepView, keptView } from '../../editor/tabs/tabs.js'
import { caretAt } from '../layout.js'
import { spiroCubics } from '../engine/stroke.js'
import { letterNib } from '../engine/index.js'
import { nibAt } from '../edit.js'
import { accent, ANCHOR, KNOB, MARK_FILL, diamond } from './ink.js'
import { NAME, NAME_FILL } from './names.js'
import { Anchor, Dimension, Form, FrameLine, Guide } from '../../construction/index.jsx'
import { contourToD } from '../engine/index.js'
import { isOpen, openD } from '../glyph.js'
import { LetterCard } from './Cards.jsx'

const LINES = [
  ['ascender', 'Ascender'], ['capHeight', 'Cap height'], ['xHeight', 'x-height'],
  ['overshoot', 'Overshoot'], ['baseline', 'Baseline'], ['descender', 'Descender'],
]
const lineValue = (p, key) => (key === 'baseline' ? 0 : key === 'overshoot' ? p.xHeight + p.overshoot : p[key])
const lineLabel = (p, key) => (key === 'baseline' ? 0 : p[key])

export default function Canvas({
  layout, params, view, tool, mode, caret, edited, sel,
  fit = { l: 260, r: 432 }, fitKey, fitWidth, zoomTo, onZoom,
  frameT, specFull = false,
  ghosts = {}, onEdit, onKnotMove, onKnotType, onKnotAdd, onNodeMove, onNodeSmooth, onSelect,
  onGesture, onKnotNib, onNibReset, onPick, onView,
}) {
  const ref = useRef(null)
  const [size, setSize] = useState({ w: 1440, h: 900 })
  /* the lit tab's zoom and pan come back with its project (plan 77 10.1), and are kept as they move; a frame's are its own */
  const [tState, setT] = useState(() => (frameT ? null : keptView('type')))
  const restored = useRef(!!tState)
  useEffect(() => { if (!frameT && tState) keepView({ type: tState }) }, [frameT, tState])
  /* a frame (plan 07, 1.1) hands its own transform: the content is fixed, nothing pans inside */
  const t = frameT || tState
  const drag = useRef(null)
  const fitRef = useRef(null)

  /* fit the first line between the insets, at most half the height */
  useLayoutEffect(() => { fitRef.current = () => {
    const r = ref.current.getBoundingClientRect()
    const room = Math.max(200, r.width - fit.l - fit.r)
    /* fitWidth: the widest the string gets (Motion), so a letter that grows is never cut */
    const w0 = Math.max(fitWidth ?? 0, ...layout.lines.map((l) => l.width), 600)
    const z = Math.min((r.height * (fit.h ?? 0.45)) / (params.ascender - params.descender), (room * 0.9) / w0)
    return { z, x: fit.l + (room - w0 * z) / 2, y: r.height * 0.5 + ((params.ascender + params.descender) / 2) * z }
  } })

  /* size, and the first fit */
  useLayoutEffect(() => {
    const el = ref.current
    const measure = () => {
      const r = el.getBoundingClientRect()
      setSize({ w: r.width, h: r.height })
      setT((prev) => prev || fitRef.current())
    }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  /* refit when the host asks (a new letter on the artboard, the fit button) */
  useLayoutEffect(() => {
    if (restored.current) { restored.current = false; return } /* the view brought back is not fitted over */
    if (fitKey !== undefined) setT(fitRef.current())
  }, [fitKey])
  /* the host asks for a zoom (100%): about the middle of the box */
  const zoomN = zoomTo?.n
  useLayoutEffect(() => {
    if (zoomN === undefined) return
    const r = ref.current.getBoundingClientRect()
    setT((v) => (v ? { z: zoomTo.z, x: r.width / 2 - (r.width / 2 - v.x) * (zoomTo.z / v.z), y: r.height / 2 - (r.height / 2 - v.y) * (zoomTo.z / v.z) } : v))
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [zoomN])
  useEffect(() => { if (t) onZoom?.(t.z) }, [t, onZoom])
  useEffect(() => { if (t) onView?.(t) }, [t, onView])

  /* zoom + pan */
  useEffect(() => {
    if (frameT) return undefined
    const el = ref.current
    const onWheel = (e) => {
      e.preventDefault()
      const r = el.getBoundingClientRect()
      const px = e.clientX - r.left, py = e.clientY - r.top
      setT((v) => {
        if (e.ctrlKey || e.altKey) {
          const z1 = Math.min(40, Math.max(0.02, v.z * Math.exp(-e.deltaY * 0.01)))
          return { z: z1, x: px - (px - v.x) * (z1 / v.z), y: py - (py - v.y) * (z1 / v.z) }
        }
        return { ...v, x: v.x - e.deltaX, y: v.y - e.deltaY }
      })
    }
    el.addEventListener('wheel', onWheel, { passive: false })
    return () => el.removeEventListener('wheel', onWheel)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  if (!t) return <div ref={ref} className="absolute inset-0" />

  const S = (x, y) => [t.x + x * t.z, t.y - y * t.z]
  const toFont = (e) => {
    const r = ref.current.getBoundingClientRect()
    return [(e.clientX - r.left - t.x) / t.z, -(e.clientY - r.top - t.y) / t.z]
  }
  const items = layout.lines.flatMap((l) => l.items)
  const ed = items.find((it) => it.i === edited && it.kind === 'glyph')
  const sk = (p) => Math.tan(((p?.slant || 0) * Math.PI) / 180)

  /* skeleton knot → font units on the canvas */
  const knotPos = (it, k) => [it.x + k.x + k.y * sk(it.params) + it.glyph.skeletonShift, it.y + k.y]

  const startDrag = (e, payload) => {
    e.stopPropagation()
    e.currentTarget.setPointerCapture(e.pointerId)
    drag.current = payload
    onGesture?.(true)
    onSelect(payload.sel)
  }
  const onMove = (e) => {
    const d = drag.current
    if (!d) return
    const [fx, fy] = toFont(e)
    if (d.kind === 'nib') {
      /* THE NIB'S HANDLE (plan 71 2.2): its distance from the knot sets the axis's half (the opposite handle mirrors), its
         turn round the knot turns the nib, Shift snapping the angle to 15°; the first move opens the undo step */
      /* the pointer's offset from the knot, the letter's slant taken off (the engine slants the nib with the outline) */
      const vy = fy - d.c[1], vx = fx - d.c[0] - vy * d.sk
      const half = Math.max(0, d.half + Math.hypot(vx, vy) - d.r0)
      /* several knots picked take the dragged knot's nib, all at once (plan 83, as LTTR/INK sets several nodes) */
      let a = d.nib.a + ((Math.atan2(vy, vx) - d.ang0) * 180) / Math.PI
      if (e.shiftKey) a = Math.round(a / 15) * 15
      a = ((((a + 90) % 180) + 180) % 180) - 90
      const r2 = (v) => Math.round(v * 100) / 100
      onKnotNib(d.s, d.k, { w: r2(d.axis === 'w' ? half * 2 : d.nib.w), h: r2(d.axis === 'h' ? half * 2 : d.nib.h), a: r2(a) }, d.picks)
    } else if (d.kind === 'knot') {
      const y = fy - d.it.y
      onKnotMove(d.s, d.k, fx - d.it.x - d.shift - y * d.sk, y)
    } else onNodeMove(d.c, d.n, d.part, fx - d.it.x, fy - d.it.y)
  }
  /* a drag is one undo step: held from the press (onGesture) to here */
  const endDrag = () => { if (drag.current) onGesture?.(false); drag.current = null }

  /* the knots picked: several with Shift (plan 71 2.3), else the one */
  const picked = sel?.knots ?? (sel?.k != null && sel?.s != null ? [[sel.s, sel.k]] : [])
  const caretPos = tool === 'type' ? caretAt(layout, caret) : null
  const fmt = (v) => Math.round(v)
  /* PICKING A LETTER IN ITS WORD (plan 83, as Glyphs): with Select a press on a letter picks it (its box, its lines and its
     card drawn on it, the word left as it is), a press on the picked one goes into it in place with its paths selected, a
     double-click goes in with nothing selected; a press on the ground lets it go */
  const picking = tool === 'select' && mode === 'generate' && !!onPick
  const pressLetter = (e, it) => {
    if (!picking || (it.kind !== 'glyph' && it.kind !== 'box')) return
    e.stopPropagation()
    if (e.detail > 1) return
    /* a letter with nothing to draw yet goes in at once, to be drawn (plan 87 1.2) */
    if (it.kind === 'box') { onEdit(it.i); return }
    if (it.i === edited) onEdit(it.i, { all: true })
    else onPick(it.i)
  }
  /* an open path (plan 83) is drawn as a line; the fill takes the closed ones */
  const formD = (it) => (it.glyph.contours.some(isOpen) ? it.glyph.contours.filter((c) => !isOpen(c)).map(contourToD).join('') : it.glyph.d)

  return (
    <div ref={ref} className="absolute inset-0 overflow-hidden select-none" data-typelab-canvas
      data-zoom={t.z} data-tx={t.x} data-ty={t.y}
      onPointerMove={onMove} onPointerUp={endDrag} onPointerCancel={endDrag}
      style={{ cursor: tool === 'type' ? 'text' : 'default' }}
      onClick={() => picking && edited != null && onPick(null)}
    >
      <svg width={size.w} height={size.h} className="block text-surface-on-primary">
        <defs>
          {/* two levels (plan 06, 2.3): a minor line every 50 units, a major line every 250 */}
          {/* plan 73 5.1: the grid's lines are Frame lines, the style's one grey, the minor at a quarter of it and the major
              at three quarters (its two levels kept) */}
          <pattern id="typelab-grid-minor" width="50" height="50" patternUnits="userSpaceOnUse">
            <path d="M50 0L0 0 0 50" fill="none" stroke="var(--color-construction-line)" strokeOpacity={0.25} strokeWidth="1" vectorEffect="non-scaling-stroke" />
          </pattern>
          <pattern id="typelab-grid-major" width="250" height="250" patternUnits="userSpaceOnUse">
            <path d="M250 0L0 0 0 250" fill="none" stroke="var(--color-construction-line)" strokeOpacity={0.75} strokeWidth="1" vectorEffect="non-scaling-stroke" />
          </pattern>
        </defs>

        {/* FONT SPACE */}
        <g transform={`translate(${t.x} ${t.y}) scale(${t.z} ${-t.z})`}>
          {view.grid && <g data-grid>
            <rect data-mark="frame" data-grid-minor x="-50000" y="-50000" width="100000" height="100000" fill="url(#typelab-grid-minor)" />
            <rect data-mark="frame" data-grid-major x="-50000" y="-50000" width="100000" height="100000" fill="url(#typelab-grid-major)" />
          </g>}
          {items.map((it) => (
            <g key={it.i} transform={`translate(${it.x} ${it.y})`} data-item={it.ch} data-index={it.i}>
              <rect data-control="hit" x="0" y={params.descender} width={it.advance} height={params.ascender - params.descender} fill="transparent"
                onClick={(e) => pressLetter(e, it)} onDoubleClick={() => tool === 'select' && it.kind === 'glyph' && onEdit(it.i)} />
              {/* the letter is a Form (plan 73 5.1): solid, or at 24% under the drawing layers, the Outline layer its line */}
              {/* the letter's other layers shown behind it (plan 87 3.2b), faint */}
              {ghosts[it.ch]?.map((d, gi) => <path key={`g${gi}`} d={d} data-ghost={it.ch} fill="currentColor" fillOpacity={0.16} pointerEvents="none" />)}
              {it.kind === 'glyph' && <Form data-glyph={it.ch} d={formD(it)} pointerEvents="none"
                {...(!view.fill && { fill: 'none' })} fillOpacity={view.skeleton || view.handles || view.sections || mode !== 'generate' && it.i === edited ? 0.24 : 1}
                stroke={view.outline ? 'var(--color-construction-form)' : 'none'} strokeOpacity={0.72} strokeWidth="1" vectorEffect="non-scaling-stroke" />}
              {it.kind === 'glyph' && it.glyph.contours.map((c, ci) => isOpen(c) && <path key={`o${ci}`} data-open-path={ci} d={openD(c)} fill="none" stroke="var(--color-construction-form)" strokeWidth="1.5" vectorEffect="non-scaling-stroke" pointerEvents="none" />)}
              {it.kind === 'box' && <FrameLine data-box d={`M${params.sidebearing} 0H${it.advance - params.sidebearing}V${params.xHeight}H${params.sidebearing}Z`} />}
            </g>
          ))}
          {/* skeleton layer — the centre line every letter is drawn from */}
          {view.skeleton && items.filter((it) => it.kind === 'glyph' && it.glyph.strokes).map((it) => (
            <Guide key={`sk${it.i}`} data-skeleton={it.ch} d={skeletonD(it, sk(it.params))} pointerEvents="none" />
          ))}
        </g>

        {/* SCREEN SPACE — edited letter's metric lines (plan 73 5.1): Frame lines with their names, overshoot a Guide that
            stops at the letter's box; the box's sides (the side-bearings' edges, 0 and the advance) Frame lines */}
        {view.metrics && ed && LINES.map(([key, label]) => {
          const [lx0, y] = S(ed.x, ed.y + lineValue(ed.params, key))
          const [lx1] = S(ed.x + ed.advance, 0)
          const [x0, x1] = specFull ? [0, size.w] : [lx0, lx1]
          const over = key === 'overshoot'
          const line = over ? <Guide x1={lx0} y1={y} x2={lx1} y2={y} /> : <FrameLine x1={x0} y1={y} x2={x1} y2={y} />
          const mark = over ? 'guide' : 'frame'
          if (specFull) {
            /* the frame's reading (his #66): full width, the label inside at the left, overshoot's at the right */
            return (
              <g key={key} data-metric-line={key} data-value={lineLabel(ed.params, key)}>
                {line}
                <text data-mark={mark} x={over ? size.w - 24 : 24} y={over || key === 'ascender' ? y - 8 : y + 18} textAnchor={over ? 'end' : 'start'} style={NAME} fill={NAME_FILL}>
                  {label} → {fmt(lineLabel(ed.params, key))}
                </text>
              </g>
            )
          }
          return (
            <g key={key} data-metric-line={key} data-value={lineLabel(ed.params, key)}>
              {line}
              {/* labels in the left margin, never on ink; overshoot (10 units off x-height) sits above its line, x-height below */}
              <text data-mark={mark} x={x0 - 12} y={over ? y - 3 : key === 'xHeight' ? y + 11 : y + 4} textAnchor="end" style={NAME}
                fill={NAME_FILL}>{label} {fmt(lineLabel(ed.params, key))}</text>
            </g>
          )
        })}
        {view.metrics && ed && (() => {
          const [x0, ya] = S(ed.x, ed.y + ed.params.ascender), [x1, yd] = S(ed.x + ed.advance, ed.y + ed.params.descender)
          const [y0, y1] = specFull ? [0, size.h] : [ya, yd]
          return <g data-box-sides={ed.ch}><FrameLine data-side="left" x1={x0} y1={y0} x2={x0} y2={y1} /><FrameLine data-side="right" x1={x1} y1={y0} x2={x1} y2={y1} /></g>
        })()}

        {/* the advance and the side-bearings as Dimensions under the letter (plan 73 5.1): one span the advance, the
            side-bearings' two spans on it at its ends, each number under its span */}
        {view.metrics && ed && [ed].map((it) => {
          const [x0, yd] = S(it.x, it.y + params.descender)
          const [x1] = S(it.x + it.advance, 0)
          const y = yd + 12, u = t.z
          return (
            <g key={`m${it.i}`} data-metrics={it.ch}>
              <Dimension data-advance={it.advance} x1={x0} y1={y} x2={x1} y2={y} n={it.advance} />
              <Dimension data-lsb={it.glyph.lsb} x1={x0} y1={y} x2={x0 + it.glyph.lsb * u} y2={y} n={it.glyph.lsb} />
              <Dimension data-rsb={it.glyph.rsb} x1={x1 - it.glyph.rsb * u} y1={y} x2={x1} y2={y} n={it.glyph.rsb} />
            </g>
          )
        })}

        {/* ANATOMY (plan 07, W2) — the Metapolator reading: cross-sections (muted ink), bézier handles and
            on-curve points (fxr's vector editor's diamonds and anchors), skeleton knots (the second accent); plan 69 1.2 */}
        {view.sections && items.filter((it) => it.kind === 'glyph' && it.glyph.sections).map((it) => (
          <g key={`x${it.i}`} data-sections={it.ch} pointerEvents="none">
            {it.glyph.sections.flat().map((c, j) => {
              const [ax, ay] = S(...knotPos(it, c.l)), [bx, by] = S(...knotPos(it, c.r))
              return <Guide key={j} data-section data-w={c.w} x1={ax} y1={ay} x2={bx} y2={by} />
            })}
          </g>
        ))}
        {view.handles && items.filter((it) => it.kind === 'glyph').map((it) => (
          <g key={`p${it.i}`} data-points={it.ch} pointerEvents="none" data-control="points">
            {it.glyph.contours.flat().flatMap((n, j) => ['hin', 'hout'].filter((h) => n[h]).map((h) => {
              const [x, y] = S(it.x + n.x, it.y + n.y), [hx, hy] = S(it.x + n[h].x, it.y + n[h].y)
              return <g key={`${j}${h}`} data-bezier-handle><line x1={x} y1={y} x2={hx} y2={hy} stroke={accent} strokeWidth="1" opacity={0.7} /><polygon points={diamond(hx, hy)} fill={MARK_FILL} stroke={accent} strokeWidth="1" /></g>
            }))}
            {it.glyph.contours.flat().map((n, j) => { const [x, y] = S(it.x + n.x, it.y + n.y); return <circle key={j} data-node cx={x} cy={y} r={ANCHOR / 2} fill={MARK_FILL} stroke={accent} strokeWidth="1" /> })}
          </g>
        ))}
        {/* the knots on the Handles layer: Anchors (plan 73 5.1) */}
        {view.handles && items.filter((it) => it.kind === 'glyph' && it.glyph.strokes).map((it) => (
          <g key={`ka${it.i}`} data-knots={it.ch} pointerEvents="none">
            {it.glyph.strokes.flatMap((st) => st.knots).map((k, j) => { const [x, y] = S(...knotPos(it, k)); return <Anchor key={j} data-knot x={x} y={y} /> })}
          </g>
        ))}

        {/* DRAW SPLINE — the edited letter's skeleton, draggable; Shift and a press adds a knot to the picked ones or takes it
            out (plan 71 2.3) */}
        {mode === 'spline' && ed?.glyph.strokes && ed.glyph.strokes.map((st, s) => {
          const pts = st.knots.map((k) => S(...knotPos(ed, k)))
          const poly = (st.closed ? [...pts, pts[0]] : pts).map((p) => p.join(',')).join(' ')
          return (
            <g key={`s${s}`} data-stroke={s}>
              {/* the knots' line is a Guide (plan 73 5.1); the wide clear line over it is the control a press adds a knot on */}
              <Guide d={`M${poly.replaceAll(' ', 'L')}`} />
              <polyline points={poly} fill="none" stroke="transparent" strokeWidth="12" data-control="hit" data-stroke-hit
                onClick={(e) => { const [fx, fy] = toFont(e); const y = fy - ed.y; onKnotAdd(s, fx - ed.x - ed.glyph.skeletonShift - y * sk(ed.params), y) }} />
            </g>
          )
        })}
        {/* THE NIBS (plan 71 2.2, LTTR/INK's): on each knot of the edited letter its nib in outline, its two axes with a
            handle at each end, in fxr's vector editor's handle marks (the leash, the 7 diamond); a knot with a nib of its
            own has its handles filled, as a picked point is. A knot without one shows the letter's nib, or the pen's width
            there as a round nib. Drawn over the skeleton's line (a press there adds a knot) and under the knots, so a
            knot is still taken first */}
        {mode === 'spline' && ed?.glyph.strokes && ed.glyph.sections && ed.glyph.strokes.map((st, s) => st.knots.map((k, j) => {
          const nb = nibAt(k, ed.glyph.sections[s][j], letterNib(ed.params))
          const c = knotPos(ed, k)
          const [x, y] = S(...c)
          const r = (nb.a * Math.PI) / 180
          /* on the screen (y down), through the letter's slant as the engine slants the outline: x less k times y */
          const kk = sk(ed.params)
          const slant = ([dx, dy]) => [dx - kk * dy, dy]
          const u = slant([Math.cos(r), -Math.sin(r)]), v = slant([-Math.sin(r), -Math.cos(r)])
          const A = (nb.w / 2) * t.z, B = (nb.h / 2) * t.z
          const own = !!k.nib
          /* a handle never sits under the knot's own mark: under the mark's size it stands a fixed 9 off the knot (a 0
             high nib keeps 2 height handles to drag) */
          const reach = (dir, len) => { const l = Math.hypot(dir[0], dir[1]) * len; return l >= ANCHOR ? len : ANCHOR / Math.hypot(dir[0], dir[1]) }
          const ends = [['w', 1, u, reach(u, A)], ['w', -1, u, reach(u, A)], ['h', 1, v, reach(v, B)], ['h', -1, v, reach(v, B)]]
          const grab = (e, axis) => {
            e.stopPropagation()
            e.currentTarget.setPointerCapture(e.pointerId)
            const [fx, fy] = toFont(e)
            const half = axis === 'w' ? nb.w / 2 : nb.h / 2
            const py = fy - c[1], px = fx - c[0] - py * kk
            /* the press's own offset from the handle is kept: only the pointer's change of distance and turn count */
            onGesture?.(true)
            const many = picked.length > 1 && picked.some(([a, b]) => a === s && b === j)
            drag.current = { kind: 'nib', s, k: j, axis, c, sk: kk, nib: nb, half, r0: Math.hypot(px, py), ang0: Math.atan2(py, px), picks: many ? picked : null }
            if (!many) onSelect({ s, k: j, knots: [[s, j]] })
          }
          return (
            <g key={`n${s}-${j}`} data-nib={`${s}-${j}`} data-nib-own={own || undefined} data-nib-id={k.nib?.id} data-nib-w={nb.w} data-nib-h={nb.h} data-nib-a={nb.a}>
              {/* the nib's ellipse and its two axes are Guides (plan 73 5.1); its four handles stay the Editor's controls */}
              <Guide data-nib-ellipse d={`M${A} 0A${A} ${B} 0 1 0 ${-A} 0A${A} ${B} 0 1 0 ${A} 0Z`} transform={`translate(${x} ${y}) matrix(1 0 ${-kk} 1 0 0) rotate(${-nb.a})`} pointerEvents="none" />
              <Guide x1={x - u[0] * A} y1={y - u[1] * A} x2={x + u[0] * A} y2={y + u[1] * A} pointerEvents="none" />
              <Guide x1={x - v[0] * B} y1={y - v[1] * B} x2={x + v[0] * B} y2={y + v[1] * B} pointerEvents="none" />
              {ends.map(([axis, sign, dir, len]) => {
                const hx = x + sign * dir[0] * len, hy = y + sign * dir[1] * len
                return <polygon key={`${axis}${sign}`} data-control="handle" data-nib-handle={`${axis}${sign > 0 ? '+' : '-'}`} points={diamond(hx, hy, KNOB)} fill={own ? accent : MARK_FILL} stroke={accent} strokeWidth="1"
                  onPointerDown={(e) => grab(e, axis)} onDoubleClick={() => onNibReset?.(s, j)} style={{ cursor: 'grab' }} />
              })}
            </g>
          )
        }))}

        {mode === 'spline' && ed?.glyph.strokes && ed.glyph.strokes.map((st, s) => {
          const pts = st.knots.map((k) => S(...knotPos(ed, k)))
          return (
            <g key={`k${s}`} data-stroke-knots={s}>
              {st.knots.map((k, j) => {
                const [x, y] = pts[j]
                const on = picked.some(([a, b]) => a === s && b === j)
                const press = (e) => {
                  if (!e.shiftKey) return startDrag(e, { kind: 'knot', it: ed, s, k: j, shift: ed.glyph.skeletonShift, sk: sk(ed.params), sel: { s, k: j, knots: [[s, j]] } })
                  e.stopPropagation()
                  const rest = picked.filter(([a, b]) => a !== s || b !== j)
                  const knots = rest.length < picked.length ? rest : [...picked, [s, j]]
                  onSelect(knots.length ? { s: knots.at(-1)[0], k: knots.at(-1)[1], knots } : null)
                }
                /* a knot is an Anchor (plan 73 5.1), a picked one filled with its own line's ink, as the Editor fills a
                   picked point; a corner knot is drawn square, a smooth one round (plan 73, the lab's only sign of which is
                   which), and a double-click turns a corner smooth and back */
                return <Anchor key={j} data-knot-handle={`${s}-${j}`} data-knot-type={k.type} data-on={on || undefined} x={x} y={y} corner={k.type === 'corner'}
                  {...(on && { fill: 'var(--color-construction-guide)' })}
                  onPointerDown={press} onDoubleClick={() => onKnotType(s, j, k.type === 'corner' ? 'g4' : 'corner')} />
              })}
            </g>
          )
        })}

        {/* DRAW CLASSIC — the edited letter's nodes and handles */}
        {mode === 'classic' && ed && ed.glyph.contours.map((c, ci) => (
          <g key={`c${ci}`} data-contour={ci} data-control="points">
            {c.map((n, j) => {
              const [x, y] = S(ed.x + n.x, ed.y + n.y)
              const on = sel?.c === ci && sel?.n === j
              const handle = (part) => {
                if (!n[part]) return null
                const [hx, hy] = S(ed.x + n[part].x, ed.y + n[part].y)
                return (
                  <g key={part}>
                    <line x1={x} y1={y} x2={hx} y2={hy} stroke={accent} strokeWidth="1" opacity={0.7} />
                    <polygon data-handle={`${ci}-${j}-${part}`} points={diamond(hx, hy)} fill={MARK_FILL} stroke={accent} strokeWidth="1"
                      onPointerDown={(e) => startDrag(e, { kind: 'node', it: ed, c: ci, n: j, part, sel: { c: ci, n: j } })} />
                  </g>
                )
              }
              return (
                <g key={j}>
                  {handle('hin')}{handle('hout')}
                  <rect data-node-handle={`${ci}-${j}`} x={x - ANCHOR / 2} y={y - ANCHOR / 2} width={ANCHOR} height={ANCHOR} rx={n.smooth ? ANCHOR / 2 : 0}
                    fill={on ? accent : MARK_FILL} stroke={accent} strokeWidth={1}
                    onPointerDown={(e) => startDrag(e, { kind: 'node', it: ed, c: ci, n: j, part: 'node', sel: { c: ci, n: j } })}
                    onDoubleClick={() => onNodeSmooth(ci, j, !n.smooth)} />
                </g>
              )
            })}
          </g>
        ))}

        {/* the caret */}
        {caretPos && (() => {
          const [x, y0] = S(caretPos.x, caretPos.y + params.ascender)
          const [, y1] = S(0, caretPos.y + params.descender)
          return <line data-control="caret" data-caret x1={x} x2={x} y1={y0} y2={y1} stroke="var(--kol-surface-on-primary)" strokeWidth="2">
            <animate attributeName="opacity" values="1;1;0;0" keyTimes="0;0.5;0.5;1" dur="1s" repeatCount="indefinite" />
          </line>
        })()}
      </svg>
      {/* the picked letter's card under its dimensions (plan 83): name, code point, side bearings, width */}
      {view.metrics && ed && !specFull && (() => {
        const [x, yd] = S(ed.x, ed.y + params.descender)
        return <div className="pointer-events-none absolute" style={{ left: x, top: yd + 32 }}><LetterCard ch={ed.ch} lsb={ed.glyph.lsb} rsb={ed.glyph.rsb} width={ed.advance} /></div>
      })()}
    </div>
  )
}

/* a letter's skeleton as path data in font units, placed and slanted like its outline */
function skeletonD(it, k) {
  const f = (v) => Math.round(v * 10) / 10
  const P = (q) => `${f(it.x + q.x + q.y * k + it.glyph.skeletonShift)} ${f(it.y + q.y)}`
  return it.glyph.strokes.map((st) => spiroCubics(st.knots, st.closed).map(([p0, c1, c2, p1], j) =>
    (j ? '' : `M${P(p0)}`) + (c1 ? `C${P(c1)} ${P(c2)} ${P(p1)}` : `L${P(p1)}`)).join('') + (st.closed ? 'Z' : '')).join('')
}
