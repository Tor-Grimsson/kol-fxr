import { RailTweaks as KolRailTweaks } from '@kolkrabbi/kol-component'
import { PopoverSolid } from './PopoverPaint.jsx'

/* A spec's tweaks panel is KOL's `RailTweaks` (kol-component 0.423.0), its colour rows on fxr's solid picker. fxr's panel
   is in `_local/retired/102-fxr-48-to-kol/`. */
export default function RailTweaks(props) {
  return <KolRailTweaks picker={PopoverSolid} {...props} />
}
