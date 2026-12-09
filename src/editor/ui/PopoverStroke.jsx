import { EndPointSelect, PopoverStroke as KolPopoverStroke } from '@kolkrabbi/kol-component'
import { BRUSHES, brushBodySvg, brushFamily } from '../compose/stroke.js'

/* Stroke settings are KOL's `PopoverStroke` (kol-component 0.423.0); fxr draws each brush with its own stroke engine,
   along a 104 by 8 line. fxr's popover is in `_local/retired/102-fxr-48-to-kol/`. */
export { EndPointSelect }

const W = 104, H = 8
const BRUSH_LIST = Object.keys(BRUSHES).map((brush) => {
  const scatter = brushFamily(brush) === 'scatter'
  const l = { type: 'path', nodes: [{ x: 0, y: H / 2, in: null, out: null }, { x: W, y: H / 2, in: null, out: null }], strokeWidth: scatter ? 6 : H, strokeMode: 'brush', strokeBrush: { brush, gap: 13 } }
  return { value: brush, body: brushBodySvg(l, 'currentColor'), scatter }
})

export default function PopoverStroke(props) {
  return <KolPopoverStroke brushes={BRUSH_LIST} {...props} />
}
