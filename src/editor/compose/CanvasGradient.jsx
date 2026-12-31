import { useEffect, useRef, useSyncExternalStore } from 'react'
import { ObjectControlGradient } from '@kolkrabbi/kol-component'
import { gradientOf } from './gradient'
import { freeformOf, meshOf } from './gradientRaster.js'
import { isShaderPaint } from './layerModel'
import { paintAt, paintPatch } from './paintSlot'
import { editedPatch, shownNow, useShown } from '../params/keyframes.jsx'

/**
 * CanvasGradient — a gradient paint's controls on the canvas while its picker is open on Gradient (`setGradientEdit(layerId,
 * slot)`, paintHost.jsx): KOL's `ObjectControlGradient` laid in the layer's own box (its place, size, rotation and flips),
 * so its start, end and width handles, its stop flags and a mesh's or freeform's points sit on the paint (plan 115 5.1,
 * his P17; it replaced fxr's GradientHandles, `_local/retired/`). fxr's handles are KOL's points: [start, end, side] in
 * the unit box. A run of moves is one undo entry.
 * A shader fill (loops/shader/) has no stops: open on Shader it shows its Transform as a ring, or its centre as a point,
 * tied to the piece's atX, atY, atR (percent) and atA (degrees). A shader with neither shows nothing. A place that holds
 * keys is where it stands at the playhead, and a drag sets a key there (../params/keyframes.jsx).
 */
let editing = null
const subs = new Set()
/* `slot` (plan 60 W1, ./paintSlot.js): the paint being edited, the fill's unless named (the stroke's, a row's) */
export const setGradientEdit = (id, slot = 'fill') => { const next = id == null ? null : `${id}|${slot}`; if (editing !== next) { editing = next; subs.forEach((f) => f()) } }
const subscribe = (f) => { subs.add(f); return () => subs.delete(f) }
export const useGradientEdit = () => useSyncExternalStore(subscribe, () => editing)

const r4 = (v) => Math.round(v * 10000) / 10000
/* a shader's percent as KOL's 0 to 1, and back */
const part = (v) => (typeof v === 'number' ? v : 50) / 100
const percent = (v) => Math.round(v * 10000) / 100

export default function CanvasGradient({ layer, updateLayer, beginTransaction, commitTransaction }) {
  const key = useGradientEdit()
  const slot = key?.startsWith(`${layer.id}|`) ? key.slice(layer.id.length + 1) : null
  const live = useRef(layer)
  live.current = layer
  const run = useRef(null)
  const end = () => { if (run.current != null) { clearTimeout(run.current); run.current = null; commitTransaction() } }
  useEffect(() => end, []) // eslint-disable-line react-hooks/exhaustive-deps
  const f = slot ? paintAt(layer, slot) : null
  const shader = isShaderPaint(f) && f.params.atX != null
  const now = useShown(shader ? f.params : null)
  if (f?.type !== 'gradient' && !shader) return null

  /* one undo entry a run: opened on the first write, closed by the control's commit or a quiet 250 ms */
  const write = (next) => {
    if (run.current == null) beginTransaction(); else clearTimeout(run.current)
    run.current = setTimeout(end, 250)
    const l = live.current
    updateLayer(l.id, paintPatch(l, slot, next(paintAt(l, slot))))
  }
  const rot = typeof layer.rotation === 'number' ? layer.rotation : 0
  const box = {
    'data-layer-id': layer.id, 'data-canvas-gradient': '', className: 'absolute',
    style: { left: layer.x, top: layer.y, width: Math.max(1, layer.w ?? 0), height: Math.max(1, layer.h ?? 0), transform: `rotate(${rot}deg) scale(${layer.flipX ? -1 : 1}, ${layer.flipY ? -1 : 1})` },
  }
  if (shader) {
    const { atX, atY, atR, atA } = now
    const place = { x: part(atX), y: part(atY) }
    /* the control hands its whole place on every move: only what moved is written */
    const set = (patch) => write((cur) => {
      const was = shownNow(cur.params)
      const moved = Object.fromEntries(Object.entries(patch).filter(([k, v]) => !(Math.abs(v - was[k]) <= 0.005)))
      return { ...cur, params: { ...cur.params, ...editedPatch(cur.params, moved) } }
    })
    return (
      <div {...box}>
        {atR != null
          ? <ObjectControlGradient kind="ring" ring={{ ...place, radius: part(atR), angle: typeof atA === 'number' ? atA : 0 }}
              onRing={(r) => set({ atX: percent(r.x), atY: percent(r.y), atR: percent(r.radius), atA: r.angle })} onCommit={end} />
          : <ObjectControlGradient kind="point" point={place} onPoint={(p) => set({ atX: percent(p.x), atY: percent(p.y) })} onCommit={end} />}
      </div>
    )
  }
  const g = gradientOf(f)
  const [s, e, d] = g.handles
  const put = (patch) => write((cur) => { const cg = gradientOf(cur); return { ...cur, kind: cg.kind, stops: cg.stops, handles: cg.handles, ...patch } })
  return (
    <div {...box}>
      <ObjectControlGradient kind={g.kind} stops={g.stops}
        points={{ start: s, end: e, side: d }}
        onPoints={(p) => put({ handles: [p.start, p.end, p.side].map((q) => q.map(r4)) })}
        onMove={(stops) => put({ stops: stops.map((x) => ({ ...x, pos: r4(x.pos) })) })}
        onAdd={(pos, color, opacity) => put({ stops: [...g.stops, { pos: r4(pos), color, ...(opacity < 1 ? { opacity: r4(opacity) } : {}) }] })}
        onRemove={(i) => put({ stops: g.stops.filter((_, j) => j !== i) })}
        onCommit={end}
        mesh={g.kind === 'mesh' ? meshOf(g) : undefined} onMesh={(mesh) => put({ mesh })}
        freeform={g.kind === 'freeform' ? freeformOf(g) : undefined} onFreeform={(freeform) => put({ freeform })} />
    </div>
  )
}
