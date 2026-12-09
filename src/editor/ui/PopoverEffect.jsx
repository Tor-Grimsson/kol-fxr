import { PopoverEffect as KolPopoverEffect } from '@kolkrabbi/kol-component'
import { PopoverSolid } from './PopoverPaint.jsx'

/* An effect's settings are KOL's `PopoverEffect` (kol-component 0.423.0), its colour rows on fxr's solid picker. fxr's
   popover is in `_local/retired/102-fxr-48-to-kol/`. */
export default function PopoverEffect(props) {
  return <KolPopoverEffect picker={PopoverSolid} {...props} />
}
