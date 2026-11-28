import { ButtonGroup, Dropdown, FieldPair } from '@kolkrabbi/kol-component'
import LabeledControlSection from '../../nav/LabeledControlSection.jsx'
import OriginPicker from './OriginPicker.jsx'
import { autoLayoutOf } from '../../compose/autoLayout.js'
import { Act, Field } from './parts.jsx'

/* AUTO LAYOUT (plan 59 4.3, plan 60 4.1, Figma's). A frame's or a group's Auto layout section: its plus turns it on
   (Shift+A's verb), its minus off; on, it holds the direction (vertical, horizontal, wrap), the nine-dot alignment beside
   the gap (wrap's line gap under it), and the padding as Figma's two fields (left and right, top and bottom). W and H
   take their sizing under the Layout section's
   fields (SizingRow): a frame's fixed or hug, a member's fixed, hug or fill. Every write is the layer's own
   (`useLayerEdit`, one undo step); the engine reflows the stack after it (compose/autoLayout.js). */
const DIRECTIONS = [['vertical', 'arrow-down', 'Vertical layout'], ['horizontal', 'arrow-right', 'Horizontal layout'], ['wrap', 'corner-down-left', 'Wrap']]
const round = (n) => Math.round(n * 100) / 100

export function AutoLayoutSection({ frame, edit }) {
  const al = autoLayoutOf(frame)
  const write = (patch) => edit.patch({ autoLayout: { ...al, ...patch } })
  const pad = (patch) => write({ padding: { ...al.padding, ...patch } })
  const end = al
    ? <Act icon="minus" label="Remove auto layout" onClick={() => edit.patch({ autoLayout: null })} />
    : <Act icon="plus" label="Add auto layout" onClick={() => window.dispatchEvent(new CustomEvent('kol:command', { detail: { id: 'auto-layout' } }))} />
  return (
    <div className="contents" data-auto-layout-section={al ? 'on' : 'off'}>
      <LabeledControlSection variant="kolbox" label="Auto layout" end={end}>
        {al && (<>
          <FieldPair variant="kolbox"
            first={<ButtonGroup layout="joined" variant="kolbox" tone="sunken" options={DIRECTIONS.map(([v, icon, label]) => ({
              icon, ariaLabel: label, pressed: al.direction === v, onPress: () => write({ direction: v }),
            }))}/>}
            second={null}
          />
          <FieldPair variant="kolbox"
            first={<div className="flex w-full min-w-0"><OriginPicker size="md" className="[--kol-tone-bg:var(--kol-kolbox-field)]" ariaLabel="Alignment" value={[al.alignX, al.alignY]} onChange={([x, y]) => write({ alignX: x, alignY: y })} /></div>}
            second={<Field icon={al.direction === 'vertical' ? 'space-evenly-vertical' : 'space-evenly-horizontal'} aria-label="Gap" value={round(al.gap)} onCommit={(n) => write({ gap: Math.max(0, n) })} />}
          />
          {/* wrap's second gap, between its lines (plan 60 4.1, Figma's), under the gap */}
          {al.direction === 'wrap' && <FieldPair variant="kolbox"
            first={null}
            second={<Field icon="space-evenly-vertical" aria-label="Line gap" value={round(al.lineGap ?? al.gap)} onCommit={(n) => write({ lineGap: Math.max(0, n) })} />}
          />}
          <FieldPair variant="kolbox"
            first={<Field icon="fold-horizontal" aria-label="Horizontal padding" {...(al.padding.left === al.padding.right ? { value: round(al.padding.left) } : { value: '', placeholder: 'Mixed' })} onCommit={(n) => pad({ left: Math.max(0, n), right: Math.max(0, n) })} />}
            second={<Field icon="fold-vertical" aria-label="Vertical padding" {...(al.padding.top === al.padding.bottom ? { value: round(al.padding.top) } : { value: '', placeholder: 'Mixed' })} onCommit={(n) => pad({ top: Math.max(0, n), bottom: Math.max(0, n) })} />}
          />
        </>)}
      </LabeledControlSection>
    </div>
  )
}

/* the auto layout container a layer is a member of: its frame (`frameId`), or the group whose children hold it */
const containerOf = (layers, layer) => {
  if (layer.frameId) return layers.find((l) => l.id === layer.frameId) ?? null
  const find = (list) => {
    for (const l of list) {
      if (!Array.isArray(l.children)) continue
      if (l.children.some((c) => c.id === layer.id)) return l
      const inner = find(l.children)
      if (inner) return inner
    }
    return null
  }
  return find(layers)
}

/* W and H's sizing, under the Layout section's fields: an auto layout container's (fixed or hug), or a member's of one
   (fixed, hug or fill); null for anything else. Hug is offered where it means something (plan 60 4.1): a container's
   own size, a text (its auto width and auto height, `resizing`), a group; a plain shape's size is its own, so it has
   fixed and fill. Each dropdown carries its axis, W or H, as the fields above carry theirs. */
export const sizingOptions = (layer, layers, axis) => {
  const own = autoLayoutOf(layer), parent = autoLayoutOf(containerOf(layers, layer))
  if (!own && !parent) return null
  return [
    { value: 'fixed', label: axis === 'w' ? 'Fixed width' : 'Fixed height' },
    ...(own || layer.type === 'text' || layer.type === 'group' ? [{ value: 'hug', label: 'Hug contents' }] : []),
    ...(parent ? [{ value: 'fill', label: 'Fill container' }] : []),
  ]
}
export function SizingRow({ layer, layers, edit }) {
  const own = autoLayoutOf(layer)
  const parent = autoLayoutOf(containerOf(layers, layer))
  if (!own && !parent) return null
  const text = layer.type === 'text' && !own
  const hugs = !!own || text || layer.type === 'group'
  const opts = (axis) => sizingOptions(layer, layers, axis)
  const key = (axis) => (axis === 'w' ? 'layoutW' : 'layoutH')
  const r = layer.resizing ?? 'fixed'
  const value = (axis) => {
    if (layer[key(axis)] === 'fill' && parent) return 'fill'
    if (own) return axis === 'w' ? own.sizeW : own.sizeH
    if (text) return (axis === 'w' ? r === 'auto-w' : r === 'auto-w' || r === 'auto-h') ? 'hug' : 'fixed'
    return layer[key(axis)] === 'hug' && hugs ? 'hug' : 'fixed'
  }
  /* a text hugs by its resizing: auto width hugs both, auto height the height */
  const textResizing = (axis, v) => {
    const w = axis === 'w' ? v === 'hug' : r === 'auto-w', h = axis === 'h' ? v === 'hug' : r === 'auto-w' || r === 'auto-h'
    if (w && h) return 'auto-w'
    if (w) return axis === 'w' ? 'auto-w' : 'fixed'
    return h ? 'auto-h' : 'fixed'
  }
  const set = (axis, v) => {
    if (own && v !== 'fill') edit.patch({ autoLayout: { ...own, [axis === 'w' ? 'sizeW' : 'sizeH']: v }, ...(parent ? { [key(axis)]: 'fixed' } : {}) })
    else if (text) edit.patch({ [key(axis)]: v, resizing: textResizing(axis, v) })
    else edit.patch({ [key(axis)]: v })
  }
  const dd = (axis) => (
    <div className="flex min-w-0 flex-1 items-center gap-1" data-al-sizing={axis}>
      <span aria-hidden="true" className="w-4 shrink-0 font-mono text-[12px] leading-4 text-muted">{axis === 'w' ? 'W' : 'H'}</span>
      <Dropdown variant="kolbox" ariaLabel={axis === 'w' ? 'Width sizing' : 'Height sizing'} className="min-w-0 flex-1" options={opts(axis)} value={value(axis)} onChange={(v) => set(axis, v)} />
    </div>
  )
  /* one row an axis, the dropdown across both field columns (the rail's `span` rows, Export's format): side by side in
     half a row each, "Hug contents" was cut to "Hug ..." (71 of label in 38) */
  return <>
    <FieldPair variant="kolbox" span first={dd('w')} />
    <FieldPair variant="kolbox" span first={dd('h')} />
  </>
}
