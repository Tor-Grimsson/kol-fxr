import { useEffect, useMemo, useState } from 'react'
import { AssetGrid, PopoverPanel, RailHint } from '@kolkrabbi/kol-component'

/* FROM THE LIBRARY… (plan 73 4.2, LogoShapesReorganized): the 151 marks of the reorganized canvas's svg-library.js
   (flow, piano, pshape, radial), copied as they are into public/tune/svg-library.json. Fetched the first time the
   picker or Generate's left rail opens, never with the screen. Searchable by name, drawn as
   KOL's AssetGrid, a heading over each family, on the board's light ground; a pick hands
   `{ name, svg, w, h }` out (each mark is drawn at 1024). */
let library = null
export const loadLibrary = () => (library ??= fetch(`${import.meta.env.BASE_URL}tune/svg-library.json`).then((r) => r.json()).catch((e) => { library = null; throw e }))
export const markOf = (lib, name) => ({ name, svg: lib.svg[name], w: 1024, h: 1024 })
const tileSrc = (svg) => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`

/* the marks, once read: `[lib, failed]`, `lib` null until then */
export function useLibraryMarks() {
  const [lib, setLib] = useState(null)
  const [failed, setFailed] = useState(false)
  useEffect(() => { loadLibrary().then(setLib, () => setFailed(true)) }, [])
  return [lib, failed]
}
/* the four families of the drawn marks, a mark's name beginning with its family's id, in the file's order */
export const FAMILIES = [{ id: 'flow', name: 'Flow' }, { id: 'piano', name: 'Piano' }, { id: 'pshape', name: 'Shape' }, { id: 'radial', name: 'Radial' }]
export const marksOf = (lib, id) => lib.names.filter((n) => n.startsWith(`${id}-`))
/* a family's marks as AssetGrid's tiles, each on the board's light ground, here and in the left rail (./RailTypes.jsx) */
export const tilesOf = (lib, family) => marksOf(lib, family.id).map((name) => ({
  id: name, label: name,
  preview: (
    <span data-theme="light" data-theme-variant="kolbox" className="flex size-full bg-(--kol-construction-ground) p-2">
      <img src={tileSrc(lib.svg[name])} alt="" loading="lazy" className="block h-full w-full object-contain" />
    </span>
  ),
}))

export default function LibraryPicker({ onPick, onClose }) {
  const [lib, failed] = useLibraryMarks()
  const tiles = useMemo(() => (lib ? FAMILIES.flatMap((f) => tilesOf(lib, f).map((t) => ({ ...t, group: f.name }))) : []), [lib])
  return (
    <PopoverPanel variant="window" title="Library" name="tune-library" onClose={onClose}>
      {failed ? <RailHint docked>The library could not be read.</RailHint>
        : !lib ? <RailHint docked>Loading…</RailHint>
          : <AssetGrid cols={3} search tiles={tiles} onPick={(t) => onPick(markOf(lib, t.id))} data-library-tiles />}
    </PopoverPanel>
  )
}
