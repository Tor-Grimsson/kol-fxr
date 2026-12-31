import { useCallback, useEffect, useRef, useState } from 'react'
import { LabeledControlSection, OptionRow, Rail, RailHeader, Switch, toast } from '@kolkrabbi/kol-component'
import { REST_PRESETS } from '../loops/penrose/round2/presets-rest.js'
import { PHYSARUM_PRESETS } from '../loops/gl/catalog.js'
import { INTERFACE_PRESETS } from '../loops/interface/presets.js'
import { groupOfPreset, isTyping, MISC_TREE, presetById, presetLayerPatch, transport, useLabsLayer } from '../editor/labs/engine.js'
import Providers from '../editor/app/Providers.jsx'
import { LabsScreen } from '../editor/pages/Labs.jsx'
import { labelWith3D } from '../editor/labs/Parts.jsx'

/* #/dev/new: the pieces under review, in one list, on the real Labs screen (plan 120 7.1: editor/pages/Labs.jsx, whole,
   with this list as one more rail at its left). A press plays the piece. Up and Down step through, Enter flips its
   switch; the rest of the keys are Labs'. The pick is in the address (#/dev/new/<id>), so a reload keeps it. Every piece
   is on; its switch in the list, or Enter, turns it off. The ones that are off are a file the dev server writes,
   _local/tmp/194-crisp-sims/marks.json (vite.config.js pieceMarks), so they outlast the browser and can be read back.
   Labs' draft is never touched. Dev server only. */
const AT = '#/dev/new'
const SUBS = [...new Set(REST_PRESETS.map((p) => p.sub))]
const ids = (presets) => presets.map((p) => p.id)
/* SHAPES (plan 120 1.2): one loop of each other family with a Shape. A preset's id on this line puts it in the list */
export const SHAPE_IDS = [
  'circle-morph', 'life-game', 'stripes', 'scan-spaced-drift', 'optic-half-drekker', 'mesh-spectrum', 'rd-coral', 'wave-epicycle', 'mod-pulse', 'dst-press', 'flow-obstacles', 'flow-letter-gap', 'drift-air-storm', 'irid-tunnel', 'sf-trinity', 'sf3-trio', 'scene-knot', 'forms-helix', 'env-mountain', 'ribbon-puddle',
]
/* THE LIST: sections of preset ids, of any loop (registry.js presetById finds each, whatever its family). A new entry
   is its preset's id in a section here, nothing else. After the 74 pieces of the review come what plan 120 touches
   beside them: the three torus shapes in 3D scene (1.3), the four 3D pieces of the two earlier batches
   (round2/presets-life-flow.js and presets-form-signal.js, which this list never read: Aizawa, Thomas, Hopf, Clifford)
   for the 3D mark and the orbit of 4.1, and Shapes. A section with nothing in it is not drawn. */
export const SECTIONS = [
  { label: 'Interface', ids: ids(INTERFACE_PRESETS) },
  { label: 'Physarum', ids: ids(PHYSARUM_PRESETS) },
  ...SUBS.map((sub) => ({ label: sub, ids: ids(REST_PRESETS.filter((p) => p.sub === sub)) })),
  { label: '3D scene', ids: ['scene-rope', 'scene-link', 'scene-dehn'] },
  { label: 'Earlier 3D', ids: ['pen-r2-attr-02-aizawa', 'pen-r2-attr-04-thomas', 'pen-r2-topo-02-hopf', 'pen-r2-topo-03-clifford'] },
  { label: 'Shapes', ids: SHAPE_IDS },
]
/* an id the registry does not know comes back as its first preset, and a preset that left the pickers comes back marked
   `retired` (registry.js): neither is listed */
const ROWS = SECTIONS.map((s) => ({ label: s.label, items: s.ids.map(presetById).filter((p, i) => p.id === s.ids[i] && !p.retired) })).filter((s) => s.items.length)
const ALL = ROWS.flatMap((s) => s.items)
const fromAddress = () => ALL.find((p) => p.id === window.location.hash.slice(AT.length + 1))?.id ?? ALL[0].id
/* a Misc loop is its own layer type, as Labs' catalog picks it (labs/catalog.js) */
const typeOf = (group) => (MISC_TREE.some((t) => t.groups.includes(group)) ? 'misc' : 'loop')

function PieceList() {
  const { layer, setOnly } = useLabsLayer()
  const [id, setId] = useState(fromAddress)
  const list = useRef(null)
  const [marks, setMarks] = useState(null)
  useEffect(() => { fetch('/__marks').then((r) => r.json()).then(setMarks).catch(() => toast({ message: 'The marks could not be read' })) }, [])
  /* a piece is on until it is switched off: the file holds only the ones that are off */
  const isOn = (p) => marks?.[p] !== 'throw'
  const flip = useCallback((p) => {
    if (!marks) return
    const next = { ...marks }
    if (next[p] === 'throw') delete next[p]; else next[p] = 'throw'
    setMarks(next)
    fetch('/__marks', { method: 'POST', body: JSON.stringify(next) }).then((r) => { if (!r.ok) throw r }).catch(() => { setMarks(marks); toast({ message: 'The switch was not saved' }) })
  }, [marks])

  /* one pick, one write: the ref keeps StrictMode's second run from adding a second layer */
  const shown = useRef(null)
  useEffect(() => {
    /* written once per pick: `setOnly` is new on every edit of the layer, and a browser caps how often an address is rewritten */
    if (window.location.hash !== `${AT}/${id}`) window.history.replaceState(window.history.state, '', `${window.location.pathname}${window.location.search}${AT}/${id}`)
    if (shown.current === id) return
    shown.current = id
    const group = groupOfPreset(id)
    setOnly(typeOf(group), presetLayerPatch(presetById(id), group))
    transport.rewind()
    transport.play()
  }, [id, setOnly])
  /* a preset picked in Labs' own rail, or stepped to with its keys: the list follows when the piece is in it */
  useEffect(() => {
    const now = layer?.presetId
    if (!now || now === shown.current || !ALL.some((p) => p.id === now)) return
    shown.current = now
    setId(now)
  }, [layer?.presetId])
  useEffect(() => { list.current?.querySelector(`[data-piece="${id}"]`)?.scrollIntoView({ block: 'nearest' }) }, [id])
  useEffect(() => { transport.play(); return () => transport.pause() }, [])

  const step = useCallback((dir) => setId((was) => ALL[(ALL.findIndex((p) => p.id === was) + dir + ALL.length) % ALL.length].id), [])
  /* on the capture phase, and stopped there: Up and Down are the list's here, where Labs steps a category with them */
  useEffect(() => {
    const onKey = (e) => {
      if (isTyping(e) || e.metaKey || e.ctrlKey || e.altKey) return
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); e.stopPropagation(); step(e.key === 'ArrowDown' ? 1 : -1) }
      if (e.key === 'Enter' && !e.repeat) { e.preventDefault(); e.stopPropagation(); flip(id) }
    }
    window.addEventListener('keydown', onKey, true)
    return () => window.removeEventListener('keydown', onKey, true)
  }, [step, flip, id])

  return (
    <Rail mode="docked" side="left" aria-label="New pieces" header={<RailHeader docked subtitle={`${ALL.findIndex((p) => p.id === id) + 1} of ${ALL.length}`} />}>
      <nav ref={list} data-dev-new>
        {ROWS.map((s) => (
          <LabeledControlSection key={s.label} variant="rail" label={s.label} end={<span className="text-oq-64">{s.items.length}</span>}>
            <div className="flex flex-col">
              {s.items.map((p) => (
                <OptionRow key={p.id} size="xs" label={labelWith3D(p)} selected={p.id === id} muted={!isOn(p.id)} aria-current={p.id === id || undefined} data-piece={p.id} onClick={() => setId(p.id)}
                  trailing={<span className="flex" onClick={(e) => e.stopPropagation()}><Switch size="xs" checked={isOn(p.id)} disabled={!marks} aria-label={p.label} onChange={() => { document.activeElement?.blur(); flip(p.id) }} /></span>} />
              ))}
            </div>
          </LabeledControlSection>
        ))}
      </nav>
    </Rail>
  )
}

export default function DevNew() {
  return <Providers persistDraft={false} draftKey="kol.editor.dev-new"><LabsScreen before={<PieceList />} address={false} /></Providers>
}
