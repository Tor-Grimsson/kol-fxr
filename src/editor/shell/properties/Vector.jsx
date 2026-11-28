import { ButtonGroup, FieldPair } from '@kolkrabbi/kol-component'
import LabeledControlSection from '../../nav/LabeledControlSection.jsx'
import { AlignmentRow } from './Sections.jsx'
import { Field } from './parts.jsx'
import { normalizePathRings } from '../../compose/path-math.js'
import { shiftRegions } from '../../compose/vector/regions.js'
import { HANDLE_MODES, modeOf, otherHandle, useVectorEdit } from '../../compose/vector/editStore.js'

/* THE VECTOR SECTION (plan 58 W4, 2026-11-28; the user's Figma shot of the right rail while a node is selected). While
   a path's nodes are edited and at least one is selected, it stands where Position and Layout stand for a layer:
     the align row   lines the selected nodes up with each other (two or more)
     X, Y            the selected node's place on the page; typing moves it (several nodes: blank, typing moves them all there)
     handle modes    Figma's three: no mirroring, mirror angle, mirror angle and length (the node's `mode`; a press
                     also brings the node's `in` handle into line with its `out`)
     corner radius   plan 59 W2.3: the selected nodes' `radius`, a field on the node; the rounding is drawn by pathD, so
                     the node count never changes (several nodes that differ: blank, typing sets them all) */
const MODE_UI = {
  none: ['corner-independent', 'No mirroring'],
  angle: ['bezier-node', 'Mirror angle'],
  mirror: ['bezier', 'Mirror angle and length'],
}

/* which layer, and which of its nodes, the rail should show the Vector section for; null outside node editing */
export function useVectorSelection(layer) {
  const edit = useVectorEdit()
  if (!layer || layer.type !== 'path' || edit.layerId !== layer.id || !edit.sel.length) return null
  return edit.sel.filter((i) => i < (layer.nodes?.length ?? 0))
}

export default function VectorSection({ layer, sel, edit }) {
  const nodes = layer.nodes
  const picked = sel.map((i) => nodes[i])
  const one = picked.length === 1 ? picked[0] : null
  /* write the nodes re-origined, the box following the drawn curve (what the overlay does after a drag) */
  const write = (next) => {
    const norm = normalizePathRings(next, layer.holes, !!layer.closed)
    edit.patch({
      nodes: norm.nodes, holes: norm.holes, x: layer.x + norm.dx, y: layer.y + norm.dy, w: norm.w, h: norm.h,
      ...(layer.regions?.length ? { regions: shiftRegions(layer.regions, -norm.dx, -norm.dy) } : {}),
    })
  }
  const move = (n, x, y) => { const dx = x - n.x, dy = y - n.y; return { ...n, x, y, in: n.in ? { x: n.in.x + dx, y: n.in.y + dy } : null, out: n.out ? { x: n.out.x + dx, y: n.out.y + dy } : null } }
  const setAxis = (axis, page) => write(nodes.map((n, i) => (sel.includes(i) ? move(n, axis === 'x' ? page - layer.x : n.x, axis === 'y' ? page - layer.y : n.y) : n)))
  const align = (axis, mode) => {
    const k = axis === 'h' ? 'x' : 'y'
    const vals = picked.map((n) => n[k])
    const to = mode === 'start' ? Math.min(...vals) : mode === 'end' ? Math.max(...vals) : (Math.min(...vals) + Math.max(...vals)) / 2
    write(nodes.map((n, i) => (sel.includes(i) ? move(n, k === 'x' ? to : n.x, k === 'y' ? to : n.y) : n)))
  }
  const setMode = (mode) => write(nodes.map((n, i) => {
    if (!sel.includes(i)) return n
    /* the handles come into line with the mode at once: `in` follows `out` (or `out` follows `in` when it is alone) */
    if (mode === 'none' || (!n.in && !n.out)) return { ...n, mode }
    return n.out ? { ...n, mode, in: otherHandle(n, 'out', n.out.x, n.out.y, mode) } : { ...n, mode, out: otherHandle(n, 'in', n.in.x, n.in.y, mode) }
  }))
  const modes = [...new Set(picked.map(modeOf))]
  const radii = [...new Set(picked.map((n) => n.radius ?? 0))]
  const setRadius = (v) => edit.patch({ nodes: nodes.map((n, i) => (sel.includes(i) ? { ...n, radius: Math.max(0, v) } : n)) })
  const r = (v) => Math.round(v * 100) / 100
  return (
    <div className="contents" data-vector-section>
    <LabeledControlSection variant="kolbox" label="Vector">
      <AlignmentRow onAlign={picked.length >= 2 ? align : undefined} reason="Select two or more nodes" />
      <FieldPair variant="kolbox"
        first={<Field lead="X" aria-label="Node X" {...(one ? { value: r(layer.x + one.x) } : { value: '', placeholder: 'Mixed' })} onCommit={(n) => setAxis('x', n)} />}
        second={<Field lead="Y" aria-label="Node Y" {...(one ? { value: r(layer.y + one.y) } : { value: '', placeholder: 'Mixed' })} onCommit={(n) => setAxis('y', n)} />}
      />
      <ButtonGroup layout="joined" variant="kolbox" className="w-full" options={HANDLE_MODES.map((m) => ({
        icon: MODE_UI[m][0], ariaLabel: MODE_UI[m][1], pressed: modes.length === 1 && modes[0] === m, onPress: () => setMode(m),
      }))}/>
      <FieldPair variant="kolbox"
        first={<Field icon="corner-radius" aria-label="Corner radius" {...(radii.length === 1 ? { value: r(radii[0]) } : { value: '', placeholder: 'Mixed' })} onCommit={setRadius} />}
      />
    </LabeledControlSection>
    </div>
  )
}
