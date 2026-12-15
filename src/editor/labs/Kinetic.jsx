import { KineticPanel } from '@kolkrabbi/kol-component'
import { PopoverSolid } from '../ui/PopoverPaint.jsx'
import { useKineticPanel } from './kineticHost.js'

/* The kinetic type composer (round 3, 6.2) is KOL's `KineticPanel` (kol-ds-ui plan-2026-12-09-fxr-forks-home 3.11):
   fxr hands in the comp, its presets, knobs, rolls and writes (kineticHost.js). Labs mounts it on its rail and the
   editor's rail mounts it on one layer of many (`editor`: R and Shift+R stay the editor's keys). fxr's own drawing is in
   `_local/retired/117-kinetic-panel/`. */
export default function KineticBody({ layer, tab, editor = false }) {
  return <KineticPanel tab={tab} picker={PopoverSolid} {...useKineticPanel(layer, tab, editor)} />
}
