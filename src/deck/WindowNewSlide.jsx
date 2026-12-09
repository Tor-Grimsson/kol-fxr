import { WindowNewSlide as KolWindowNewSlide } from '@kolkrabbi/kol-component'
import SlideThumb from './SlideThumb.jsx'
import { BASIC, recentIds, userSets, findSet } from './sets.js'

/* New slide is KOL's `WindowNewSlide` (kol-component 0.425.0) on fxr's sets (sets.js), each slide drawn by SlideThumb.
   fxr's window is in `_local/retired/102-fxr-48-to-kol/`. */
const SETS = { BASIC, recentIds, userSets, findSet }
const renderThumb = (doc) => <SlideThumb doc={doc} />
export default function WindowNewSlide(props) {
  return <KolWindowNewSlide sets={SETS} renderThumb={renderThumb} {...props} />
}
