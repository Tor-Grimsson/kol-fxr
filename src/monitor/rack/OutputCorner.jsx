import { useMemo, useRef } from 'react'
import { useCanvasLoop } from '../hooks/useCanvasLoop'
import { MODULE_DEFS } from '../modules/registry'

/* THE PICTURE IN THE CORNER (plan 105 4.2): the rack opens on clocks and sequencers and the module that shows the picture
   can be rows below, so its screen is drawn small in the stage's corner, whatever the rack's scroll or zoom. The module's own canvas is
   copied once a frame, after the rack has drawn; nothing is evaluated twice. A press takes the rack to the module. */
const SCREENS = ['output', 'console', 'raster', 'monitor', 'slitEcho', 'kaleidoscope', 'recorder', 'oscilloscope', 'scope']

/* the module whose picture it is: the first kind in SCREENS that has a cable in, the last of that kind in the rack */
export function pictureModule(rows, connections) {
  const fed = new Set(connections.map((c) => c.toModuleId))
  const all = rows.flatMap((r) => r.modules).filter((m) => fed.has(m.id))
  for (const type of SCREENS) { const m = all.findLast((x) => x.type === type); if (m) return m }
  return null
}

export default function OutputCorner({ rows, connections, rackRef, onGo }) {
  const mod = useMemo(() => pictureModule(rows, connections), [rows, connections])
  return mod && <Corner key={mod.id} mod={mod} rackRef={rackRef} onGo={onGo} />
}

function Corner({ mod, rackRef, onGo }) {
  const ref = useRef(null)
  const label = MODULE_DEFS[mod.type]?.label ?? 'Output'
  useCanvasLoop(ref, () => {
    const to = ref.current, from = rackRef.current?.querySelector(`[data-module-id="${CSS.escape(mod.id)}"] canvas`)
    if (!to?.width || !from?.width || !from.height) return
    const ratio = `${from.width} / ${from.height}`
    if (to.style.aspectRatio !== ratio) to.style.aspectRatio = ratio
    to.getContext('2d').drawImage(from, 0, 0, to.width, to.height)
  })
  return (
    <button type="button" data-output-corner aria-label={`Go to ${label}`} title={`Go to ${label}`} onClick={() => onGo(mod.id)}
      className="absolute right-4 bottom-4 z-10 w-[200px] cursor-pointer overflow-hidden rounded-[var(--kol-radius-4)] bg-black shadow-lg outline outline-1 outline-ui-line hover:outline-accent-primary focus-visible:outline-2 focus-visible:outline-accent-primary max-md:right-2 max-md:bottom-2 max-md:w-[120px]">
      <canvas ref={ref} className="block w-full" style={{ aspectRatio: '1 / 1' }} />
    </button>
  )
}
