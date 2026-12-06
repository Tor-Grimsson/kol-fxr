import { useState } from 'react'
import { ButtonGroup, FieldPair, Menu, OriginPicker } from '@kolkrabbi/kol-component'
import LabeledControlSection from '../../nav/LabeledControlSection.jsx'
import { autoLayoutOf } from '../../compose/autoLayout.js'
import { Act, Field, ModeField } from './parts.jsx'
import { SizeRow } from './Sections.jsx'

/* AUTO LAYOUT (plan 59 4.3, plan 60 4.1, Figma's). A frame's or a group's Auto layout section: its plus turns it on
   (Shift+A's verb), its minus off; on, it holds the direction (vertical, horizontal, wrap), the nine-dot alignment beside
   the gap (wrap's line gap under it), and the padding as Figma's two fields (left and right, top and bottom). W and H
   take their sizing in the Layout section's
   own fields (`sizingOf`, KOL's InputMode): a frame's fixed or hug, a member's fixed, hug or fill. Every write is the layer's own
   (`useLayerEdit`, one undo step); the engine reflows the stack after it (compose/autoLayout.js). */
/* plan 95 1.7 (his picture 15, Figma's): the head's button lit while it is on; four flows in one strip (free form, which
   turns it off, vertical, horizontal, grid, dimmed: the engine lays no grid) and Wrap at the row's right, a toggle on
   the horizontal flow; the padding's own button at its row's right opens one field a side.
   The rest of picture 15: W and H are this section's while it is on, Resize to fit at their right (both axes hug); the
   gap carries its mode (Auto spreads the members over a fixed size); the settings button beside it opens the stacking
   order; Grid lays `cols` columns; Clip content closes the section (the caller's `children`). */
const FLOWS = [['off', 'flow-free', 'Free form'], ['vertical', 'flow-vertical', 'Vertical layout'], ['horizontal', 'flow-horizontal', 'Horizontal layout'], ['grid', 'flow-grid', 'Grid layout']]
const SIDES = [['left', 'Left padding'], ['top', 'Top padding'], ['right', 'Right padding'], ['bottom', 'Bottom padding']]
const round = (n) => Math.round(n * 100) / 100

export function AutoLayoutSection({ frame, edit, size, children }) {
  const al = autoLayoutOf(frame)
  const write = (patch) => edit.patch({ autoLayout: { ...al, ...patch } })
  const pad = (patch) => write({ padding: { ...al.padding, ...patch } })
  const [sides, setSides] = useState(false)
  const [settings, setSettings] = useState(null)
  const off = () => edit.patch({ autoLayout: null })
  const flow = (v) => (v === 'off' ? off() : write({ direction: v }))
  const horiz = al && (al.direction === 'horizontal' || al.direction === 'wrap')
  const grid = al?.direction === 'grid'
  const auto = al?.gapMode === 'auto'
  const side = ([k, label]) => <Field icon={k === 'left' || k === 'right' ? 'padding-horizontal' : 'padding-vertical'} aria-label={label} value={round(al.padding[k])} onCommit={(n) => pad({ [k]: Math.max(0, n) })} />
  const end = al
    ? <Act icon="layer-autolayout" label="Remove auto layout" lit onClick={off} />
    : <Act icon="layer-autolayout" label="Add auto layout" onClick={() => window.dispatchEvent(new CustomEvent('kol:command', { detail: { id: 'auto-layout' } }))} />
  return (
    <div className="contents" data-auto-layout-section={al ? 'on' : 'off'}>
      <LabeledControlSection variant="kolbox" label="Auto layout" end={end}>
        {al && (<>
          <FieldPair variant="kolbox" span
            first={<ButtonGroup layout="joined" variant="kolbox" className="w-full" options={FLOWS.map(([v, icon, label]) => ({
              icon, ariaLabel: label, tooltip: label,
              pressed: v === 'horizontal' ? horiz : al.direction === v, onPress: () => flow(v),
            }))}/>}
            trailing={<Act icon="corner-down-left" label="Wrap" lit={al.direction === 'wrap'} onClick={() => write({ direction: al.direction === 'wrap' ? 'horizontal' : 'wrap' })} reason={horiz ? undefined : 'Wrap needs the horizontal flow'} />}
          />
          {size && <SizeRow {...size} trailing={<Act icon="resize-to-fit" label="Resize to fit" onClick={() => write({ sizeW: 'hug', sizeH: 'hug' })} />} />}
          {/* the gap and its settings sit level with the alignment box's first row (picture 15) */}
          <FieldPair variant="kolbox" className="items-start!"
            first={<div className="flex w-full min-w-0"><OriginPicker flow={al.direction === 'vertical' ? 'vertical' : 'horizontal'} className="[--kol-tone-bg:var(--kol-kolbox-field)]" ariaLabel="Alignment" value={[al.alignX, al.alignY]} onChange={([x, y]) => write({ alignX: x, alignY: y })} /></div>}
            second={<ModeField iconLeft="gap-between" aria-label="Gap" value={round(al.gap)} onCommit={(n) => write({ gap: Math.max(0, n), gapMode: null })}
              sizing={{ modes: [{ value: 'fixed', label: String(round(al.gap)) }, { value: 'auto', label: 'Auto' }], mode: auto ? 'auto' : 'fixed', onMode: (v) => write({ gapMode: v === 'auto' ? 'auto' : null }) }} />}
            trailing={<span className="flex h-6 items-center"><Act icon="settings-sliders-vertical" label="Auto layout settings" lit={!!settings} onClick={(e) => setSettings(settings ? null : e.currentTarget)} /></span>}
          />
          {/* wrap's second gap, between its lines (plan 60 4.1, Figma's), under the gap */}
          {(al.direction === 'wrap' || grid) && <FieldPair variant="kolbox"
            first={grid ? <Field icon="columns" aria-label="Columns" value={Math.max(1, Math.round(al.cols ?? 2))} onCommit={(n) => write({ cols: Math.max(1, Math.round(n)) })} /> : null}
            second={<Field icon="space-evenly-vertical" aria-label="Line gap" value={round(al.lineGap ?? al.gap)} onCommit={(n) => write({ lineGap: Math.max(0, n) })} />}
          />}
          {sides ? <div className="contents" data-padding-sides>
            <FieldPair variant="kolbox" first={side(SIDES[0])} second={side(SIDES[1])}
              trailing={<Act icon="padding-individual" label="Individual padding" lit onClick={() => setSides(false)} />} />
            <FieldPair variant="kolbox" first={side(SIDES[2])} second={side(SIDES[3])} />
          </div> : <FieldPair variant="kolbox"
            first={<Field icon="padding-horizontal" aria-label="Horizontal padding" {...(al.padding.left === al.padding.right ? { value: round(al.padding.left) } : { value: '', placeholder: 'Mixed' })} onCommit={(n) => pad({ left: Math.max(0, n), right: Math.max(0, n) })} />}
            second={<Field icon="padding-vertical" aria-label="Vertical padding" {...(al.padding.top === al.padding.bottom ? { value: round(al.padding.top) } : { value: '', placeholder: 'Mixed' })} onCommit={(n) => pad({ top: Math.max(0, n), bottom: Math.max(0, n) })} />}
            trailing={<Act icon="padding-individual" label="Individual padding" onClick={() => setSides(true)} />}
          />}
          {children}
          <Menu variant="kolbox" aria-label="Auto layout settings" anchor={settings} open={!!settings} onClose={() => setSettings(null)}
            groups={[[{ label: 'First on top', value: 'first', check: al.stacking === 'first' }, { label: 'Last on top', value: 'last', check: al.stacking !== 'first' }]]}
            onSelect={(row) => { write({ stacking: row.value === 'first' ? 'first' : null }); setSettings(null) }} />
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
/* the Layout section's `sizing`: each axis's modes, its mode and its write; null where no auto layout applies */
export function sizingOf(layer, layers, edit) {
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
  /* Figma's short names in the field (plan 95 1.7): the mode's tag at the field's end reads Hug or Fill */
  const SHORT = { fixed: 'Fixed', hug: 'Hug', fill: 'Fill' }
  const of = (axis) => ({ modes: opts(axis).map((o) => ({ value: o.value, label: SHORT[o.value] })), mode: value(axis), onMode: (v) => set(axis, v) })
  return { w: of('w'), h: of('h') }
}
