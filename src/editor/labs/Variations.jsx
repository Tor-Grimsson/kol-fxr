import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { MediaTile } from '@kolkrabbi/kol-component'
import { CANVAS_W } from '../compose/state.jsx'
import { allScopeParams, loopById, mulberry32, nudgeSettings, randomSeed, resolveColor, useComposeState } from './engine.js'
import LayerRenderer from '../compose/LayerRenderer.jsx'
import { setStageShrink } from '../lib/previewScale.js'
import { takeTurns, TransportTurn } from '../params/transport.js'
import { setSimRoom } from '../../loops/lib/simRoom.js'
import { rollGenerate } from '../generate/labsGenerate'
import { isBoard, rollBoard } from './boardEdit.js'

/* NINE AT ONCE (plan 105 3.7): the piece in the middle and eight variations round it, all playing. A press makes one the
   piece, with the very settings it shows, and eight more are rolled round it; a press on the middle one closes the grid.
   A variation is what Randomize settings does: a generator's settings nudged, a Generate style rolled within its look.
   Each tile is the editor's own layer at the canvas's size, drawn a third as large (`setStageShrink`), so it is the
   picture the press gives. */
export const variesInGrid = (layer) => ['loop', 'misc', 'generate'].includes(layer?.type)

function vary(layer, seed) {
  if (layer.type === 'generate') return rollGenerate(layer, seed)
  if (isBoard(layer)) return rollBoard(layer, seed)
  return { ...nudgeSettings(layer, allScopeParams(loopById(layer.loopId)?.params ?? [], layer), mulberry32(seed)), _rollSeed: seed }
}

export default function Variations({ layer, onClose }) {
  const { updateLayer, palette, canvasW, canvasH, canvasFill } = useComposeState()
  const canvasRatio = canvasW / canvasH
  const base = useRef(randomSeed())
  const [round, setRound] = useState(0)
  /* eight, rolled once a round from the piece as it stands: moving a slider changes the piece, and the eight follow */
  const eight = useMemo(() => Array.from({ length: 8 }, (_, i) => {
    const patch = vary(layer, (base.current + round * 8 + i * 7919) >>> 0), id = `${layer.id}:v${round}-${i}`
    return { id, patch, tile: { ...layer, ...patch, id } }
  }), [layer, round])
  const tiles = [...eight.slice(0, 4), { id: layer.id, patch: null, tile: layer }, ...eight.slice(4)]

  /* the nine are drawn in turns within a budget, so a heavy piece slows its tiles and never the screen */
  const [turn] = useState(() => takeTurns(9))
  useEffect(() => turn.start(), [turn])

  const ref = useRef(null)
  const [k, setK] = useState(0)
  useLayoutEffect(() => {
    const el = ref.current
    const read = () => { /* a pixel over: a canvas can end a fraction short of its tile, whose fill showed as a line */ const w = (el.firstElementChild.firstElementChild.getBoundingClientRect().width + 1) / CANVAS_W; setStageShrink(Math.min(1, w)); setK(w) }
    read()
    const ro = new ResizeObserver(read)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  useLayoutEffect(() => { setSimRoom(12); return () => { setSimRoom(4); setStageShrink(1) } }, [])
  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  return (
    <div className="flex h-full w-full items-center justify-center" style={{ containerType: 'size' }}>
      <div ref={ref} className="grid grid-cols-3 gap-2" style={{ width: `min(100cqw, (100cqh - 40px) * ${canvasRatio} + 40px)` }} data-variations>
        {tiles.map(({ id, patch, tile }, i) => (
          <MediaTile key={patch ? id : 'piece'} variant="pick" aspect={`${canvasRatio}`} selected={!patch} aria-label={patch ? `Variation ${i < 4 ? i + 1 : i}` : 'This one'}
            onClick={() => { if (!patch) { onClose(); return } updateLayer(layer.id, patch); setRound((n) => n + 1) }}
            preview={(
              <span className="relative block w-full overflow-hidden" style={{ aspectRatio: `${canvasRatio}`, background: resolveColor(canvasFill, palette) ?? undefined }}>
                {k > 0 && (
                  <span className="kol-design-editor pointer-events-none absolute top-0 left-0 block origin-top-left" style={{ width: CANVAS_W, height: CANVAS_W / canvasRatio, transform: `scale(${k})` }}>
                    <TransportTurn.Provider value={turn.turns[i]}><LayerRenderer layer={tile} palette={palette} /></TransportTurn.Provider>
                  </span>
                )}
              </span>
            )} />
        ))}
      </div>
    </div>
  )
}
