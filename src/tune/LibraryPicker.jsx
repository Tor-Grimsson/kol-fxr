import { useEffect, useState } from 'react'
import { Input } from '@kolkrabbi/kol-component'
import WindowPane from '../editor/shell/windows/WindowPane.jsx'

/* FROM THE LIBRARY… (plan 73 4.2, LogoShapesReorganized): the 151 marks of the reorganized canvas's svg-library.js
   (flow, piano, pshape, radial), copied as they are into public/tune/svg-library.json. Fetched the first time the
   picker opens, never with the screen. Searchable by name, drawn as tiles on the board's light ground; a pick hands
   `{ name, svg, w, h }` out (each mark is drawn at 1024). */
let library = null
export const loadLibrary = () => (library ??= fetch(`${import.meta.env.BASE_URL}tune/svg-library.json`).then((r) => r.json()).catch((e) => { library = null; throw e }))
export const markOf = (lib, name) => ({ name, svg: lib.svg[name], w: 1024, h: 1024 })
const tileSrc = (svg) => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`

export default function LibraryPicker({ onPick, onClose }) {
  const [lib, setLib] = useState(null)
  const [failed, setFailed] = useState(false)
  const [q, setQ] = useState('')
  useEffect(() => { loadLibrary().then(setLib, () => setFailed(true)) }, [])
  const find = q.trim().toLowerCase()
  const names = lib ? lib.names.filter((n) => n.includes(find)) : []
  return (
    <WindowPane title="Library" name="tune-library" onClose={onClose}>
      <Input variant="kolbox" aria-label="Search the library" placeholder="Search" value={q} onChange={(e) => setQ(e.target.value)} />
      {failed ? <p className="text-help text-muted">The library could not be read.</p>
        : !lib ? <p className="text-help text-muted">Loading…</p>
          : (
            <div className="grid grid-cols-3 gap-2" data-library-tiles>
              {names.map((n) => (
                <button key={n} type="button" title={n} data-library-mark={n} onClick={() => onPick(markOf(lib, n))}
                  className="flex flex-col gap-1 rounded-well p-1 text-left outline-none hover:bg-field focus-visible:outline-solid focus-visible:outline-1 focus-visible:outline-accent">
                  <span data-theme="light" data-theme-variant="kolbox" className="flex aspect-square w-full rounded-control bg-(--color-construction-ground) p-2">
                    <img src={tileSrc(lib.svg[n])} alt="" loading="lazy" className="block h-full w-full object-contain" />
                  </span>
                  <span className="truncate px-1 text-help text-text">{n}</span>
                </button>
              ))}
            </div>
          )}
    </WindowPane>
  )
}
