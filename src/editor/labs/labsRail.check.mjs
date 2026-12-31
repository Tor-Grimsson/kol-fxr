/* node src/editor/labs/labsRail.check.mjs: what plan 120 took out of Labs' rail stays out (2.3, 2.6, 2.7).
   - the camera tool zooms by pinch only: the wheel handler leaves unless ctrl is held, and no hint says scroll
   - Labs draws no part the Editor or KOL already has: no own collapsible section, no browser popover, no own plot
   - the next roll's seed is the dice's: the dice draws the field, and the doc says where each part comes from */
import { readFileSync } from 'node:fs'
const read = (p) => readFileSync(new URL(p, import.meta.url), 'utf8')
const params = read('./Params.jsx'), body = read('./Generative.jsx'), bar = read('./Transport.jsx'), stage = read('../compose/LayerRenderer.jsx')
const doc = read('../../../docs/documentation/05-generative/07-labs.md')
const bad = []
const hold = (ok, what) => { if (!ok) bad.push(what) }
hold(!/scroll to zoom/i.test(body), 'Generative.jsx: a camera hint still says "scroll to zoom"')
hold(/pinch to zoom/.test(body), 'Generative.jsx: no camera hint says "pinch to zoom"')
hold(/if \(!e\.ctrlKey\) return/.test(stage), 'LayerRenderer.jsx: the camera wheel does not leave on a plain scroll')
hold(/function usePinchZoomOnly/.test(stage), 'LayerRenderer.jsx: usePinchZoomOnly is gone')
hold(!/function Collapsible\b/.test(params), 'Params.jsx: its own Collapsible is back (KOL LabeledControlSection collapsible)')
hold(!/popover="auto"/.test(params), 'Params.jsx: a browser popover is back (KOL usePopover and PopoverPanel)')
hold(!/<svg\b/.test(params), 'Params.jsx: draws its own svg (KOL FunctionPlot)')
hold(/data-dice-seed/.test(bar) && /useDiceSeed\(\)/.test(bar), 'Transport.jsx: the dice has no Seed field')
hold(/setDiceSeed\(/.test(body), 'Generative.jsx: the seed is not handed to the dice')
hold(/^## The parts Labs draws$/m.test(doc), '07-labs.md: no section "The parts Labs draws"')
if (bad.length) { console.error(bad.join('\n')); process.exit(1) }
console.log('labs rail ok: pinch zoom, KOL parts, the seed at the dice')
