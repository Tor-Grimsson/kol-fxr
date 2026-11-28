import { useEffect, useState } from 'react'
import { buildLayersSvg, PRESET_SIZES, warmTextFonts } from './engine.js'
import { coverSpec } from './docCover.js'

/* LIVE VECTOR COVERS (plan 56, 2026-11-27; the user: "it should just draw the vectors"). A file saved since today
 * carries `coverSvg` (useComposeFile captureCover). A file saved before that has only the small raster, so Home draws
 * its vectors here from the file itself, by the same path the example files' covers take (samples.js thumbOf): the
 * export SVG of its layers, text as outlines. Display only: nothing is written to the file, so nothing syncs; the next
 * save stores the real one. A file built of frames keeps its raster (its cover is one frame, which this path does not
 * pick). */
const named = ({ colors = [] } = {}) => ({ primary: colors[0], secondary: colors[1], light: colors[2], dark: colors[3], accent: colors[4], bg: colors[5] })
const cache = new Map()

async function draw(file) {
  /* a document (plan 61 2.1) is drawn from its first lines (docCover.js) */
  const p = file.write ? coverSpec(file.write) : file
  const size = p.canvasW > 0 && p.canvasH > 0 ? { w: p.canvasW, h: p.canvasH } : PRESET_SIZES[p.aspect] ?? PRESET_SIZES['1:1']
  const args = { layers: p.layers, palette: named(p.palette), aspect: p.aspect, canvasW: size.w, canvasH: size.h }
  await warmTextFonts(args.layers)
  const svg = buildLayersSvg(args)
  return svg.length <= 64_000 ? svg : null
}

/* { [file id]: svg } for the files that need one drawn; fills in as each lands */
export function useLiveCovers(files) {
  const [, setTick] = useState(0)
  const need = files.filter((p) => !p.coverSvg && (p.write || (p.layers?.length && !p.layers.some((l) => l.type === 'frame'))))
  const keyOf = (p) => `${p.id}:${p.updatedAt ?? p.savedAt}`
  const sig = need.map(keyOf).join('|')
  useEffect(() => {
    let live = true
    for (const p of need) {
      const k = keyOf(p)
      if (cache.has(k)) continue
      cache.set(k, null)
      draw(p).then((svg) => { cache.set(k, svg); if (live && svg) setTick((n) => n + 1) }, () => {})
    }
    return () => { live = false }
  }, [sig]) // eslint-disable-line react-hooks/exhaustive-deps
  return Object.fromEntries(need.map((p) => [p.id, cache.get(keyOf(p)) ?? null]).filter(([, v]) => v))
}
