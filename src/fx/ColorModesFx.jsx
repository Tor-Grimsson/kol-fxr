import { useEffect, useState } from 'react'
import { WindowColorModes } from '@kolkrabbi/kol-component'
import { MODULE } from '../editor/color/colorEngine.js'
import { GeneratorLibraryProvider, useGeneratorLibrary } from '../editor/library/engine.js'
import { PopoverSolid } from '../editor/ui/PopoverPaint.jsx'
import { OPEN_COLOR_MODES } from '../editor/color/ModalColorModes.jsx'
import { rowsOf } from './settings.js'

/* COLOR MODES IN AN FX FILE (plan 115 4.1, his P15: "Color is a tool ... available to every fxr file type"): the window
   the Editor and Labs open, on the selected effect's colour fields in place of a layer. A field is a colour row of the
   effect, or one of a dither's palette colours; Apply to layer writes them, the document's slots are the same fields in
   order. Saved palettes are the app's library, as in the other files. */
const LOOP = '__fx-effect'
const PAL = '__fx-colour-'

function fieldsOf(e) {
  if (!e) return []
  if (e.tab === 'dither') return (e.params.colors ?? []).map((_, i) => ({ key: `${PAL}${i}`, label: `Colour ${i + 1}`, type: 'color' }))
  return rowsOf(e).filter((p) => p.type === 'color').map((p) => ({ key: p.key, label: p.label ?? p.key, type: 'color', default: p.default }))
}

function engineFor(e, setEffect, sel, library, addItem) {
  const fields = fieldsOf(e)
  const valueOf = (f) => (f.key.startsWith(PAL) ? e.params.colors[Number(f.key.slice(PAL.length))] : e.params[f.key] ?? f.default)
  const layer = e && { id: e.id, type: 'loop', loopId: LOOP, ...Object.fromEntries(fields.map((f) => [f.key, valueOf(f)])) }
  const write = (patch) => setEffect(sel, (x) => {
    const params = { ...x.params }
    for (const [k, v] of Object.entries(patch)) {
      if (k.startsWith(PAL)) { params.colors = [...(params.colors ?? [])]; params.colors[Number(k.slice(PAL.length))] = v; params.palette = 'Custom' }
      else if (fields.some((f) => f.key === k)) params[k] = v
    }
    return { ...x, params }
  })
  return {
    ...MODULE,
    layers: layer ? [layer] : [],
    selectedId: layer?.id ?? null,
    findLayerDeep: (ls, id) => ls.find((l) => l.id === id) ?? null,
    loopById: (id) => (id === LOOP ? { params: fields } : MODULE.loopById(id)),
    updateLayer: (_id, patch) => write(patch),
    setColorAt: (i, hex) => { const f = fields[i]; if (f) write({ [f.key]: hex }) },
    library, addItem,
  }
}

function Window({ e, sel, setEffect, onClose }) {
  const { library, addItem } = useGeneratorLibrary()
  return <WindowColorModes onClose={onClose} engine={engineFor(e, setEffect, sel, library, addItem)} picker={PopoverSolid} />
}

export default function ColorModesFx({ effect, sel, setEffect }) {
  const [open, setOpen] = useState(false)
  useEffect(() => {
    const on = () => setOpen(true)
    window.addEventListener(OPEN_COLOR_MODES, on)
    return () => window.removeEventListener(OPEN_COLOR_MODES, on)
  }, [])
  if (!open) return null
  return <GeneratorLibraryProvider><Window e={effect} sel={sel} setEffect={setEffect} onClose={() => setOpen(false)} /></GeneratorLibraryProvider>
}
