import { ButtonGroup, FieldPair, LabeledControlSection } from '@kolkrabbi/kol-component'
import { AlignmentRow } from './Sections.jsx'
import { Field } from './parts.jsx'
import { normalizePathRings } from '../../compose/path-math.js'
import { shiftRegions } from '../../compose/vector/regions.js'
import { HANDLE_MODES, useVectorEdit } from '../../compose/vector/editStore.js'

/* THE VECTOR SECTION (plan 58 W4, 2026-11-28; the user's Figma shot of the right rail while a node is selected). While
   a path's nodes are edited and at least one is selected, it stands where Position and Layout stand for a layer:
     the align row   lines the selected nodes up with each other (two or more)
     X, Y            the selected nodes' place on the page, Mixed where they differ; typing moves them all there. The place,
                     the mode and their writes are the overlay's own (`picked`, KOL's `onPicked`)
     handle modes    Figma's three: no mirroring, mirror angle, mirror angle and length (the node's `mode`; a press
                     also brings the node's `in` handle into line with its `out`)
     corner radius   plan 59 W2.3: the selected nodes' `radius`, a field on the node; the rounding is drawn by pathD, so
                     the node count never changes (several nodes that differ: blank, typing sets them all) */
const MODE_UI = {
  none: ['corner-independent', 'No mirroring'],
  angle: ['bezier-node', 'Mirror angle'],
  mirror: ['bezier', 'Mirror angle and length'],
}

const r = (v) => Math.round(v * 100) / 100

/* which layer, and which of its nodes, the rail should show the Vector section for; null outside node editing */
export function useVectorSelection(layer) {
  const edit = useVectorEdit()
  if (!layer || layer.type !== 'path' || edit.layerId !== layer.id || !edit.sel.length) return null
  return edit.sel.filter((i) => i < (layer.nodes?.length ?? 0))
}

export default function VectorSection({ layer, sel, edit }) {
  const nodes = layer.nodes
  const picked = sel.map((i) => nodes[i])
  const at = useVectorEdit().picked
  const place = (v) => (v != null ? { value: r(v) } : { value: '', placeholder: at ? 'Mixed' : undefined })
  /* write the nodes re-origined, the box following the drawn curve (what the overlay does after a drag) */
  const write = (next) => {
    const norm = normalizePathRings(next, layer.holes, !!layer.closed)
    edit.patch({
      nodes: norm.nodes, holes: norm.holes, x: layer.x + norm.dx, y: layer.y + norm.dy, w: norm.w, h: norm.h,
      ...(layer.regions?.length ? { regions: shiftRegions(layer.regions, -norm.dx, -norm.dy) } : {}),
    })
  }
  const move = (n, x, y) => { const dx = x - n.x, dy = y - n.y; return { ...n, x, y, in: n.in ? { x: n.in.x + dx, y: n.in.y + dy } : null, out: n.out ? { x: n.out.x + dx, y: n.out.y + dy } : null } }
  const align = (axis, mode) => {
    const k = axis === 'h' ? 'x' : 'y'
    const vals = picked.map((n) => n[k])
    const to = mode === 'start' ? Math.min(...vals) : mode === 'end' ? Math.max(...vals) : (Math.min(...vals) + Math.max(...vals)) / 2
    write(nodes.map((n, i) => (sel.includes(i) ? move(n, k === 'x' ? to : n.x, k === 'y' ? to : n.y) : n)))
  }
  const radii = [...new Set(picked.map((n) => n.radius ?? 0))]
  const setRadius = (v) => edit.patch({ nodes: nodes.map((n, i) => (sel.includes(i) ? { ...n, radius: Math.max(0, v) } : n)) })
  return (
    <div className="contents" data-vector-section>
    <LabeledControlSection variant="editor" label="Vector">
      <AlignmentRow onAlign={picked.length >= 2 ? align : undefined} reason="Select two or more nodes" />
      <FieldPair size="xs"
        first={<Field lead="X" aria-label="Node X" {...place(at?.x)} onCommit={(n) => at?.onX(n)} />}
        second={<Field lead="Y" aria-label="Node Y" {...place(at?.y)} onCommit={(n) => at?.onY(n)} />}
      />
      <ButtonGroup variant="icons" className="w-full" options={HANDLE_MODES.map((m) => ({
        icon: MODE_UI[m][0], ariaLabel: MODE_UI[m][1], pressed: at?.mode === m, onPress: () => at?.onMode(m),
      }))}/>
      <FieldPair size="xs"
        first={<Field icon="corner-radius" aria-label="Corner radius" {...(radii.length === 1 ? { value: r(radii[0]) } : { value: '', placeholder: 'Mixed' })} onCommit={setRadius} />}
      />
    </LabeledControlSection>
    </div>
  )
}
