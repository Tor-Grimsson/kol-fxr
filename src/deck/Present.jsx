import { PresentChrome } from '@kolkrabbi/kol-component'
import SlideThumb from './SlideThumb.jsx'

/* Presenting a deck is KOL's `PresentChrome` (kol-component 0.425.0), each slide drawn by fxr's SlideThumb. fxr's
   presenter is in `_local/retired/102-fxr-48-to-kol/`. */
const renderThumb = (doc) => <SlideThumb doc={doc} />
export default function Present(props) {
  return <PresentChrome renderThumb={renderThumb} {...props} />
}
