import { DeckSections as KolDeckSections, TemplateWindow as KolTemplateWindow } from '@kolkrabbi/kol-component'
import { FONT_OPTIONS } from './webFonts.js'
import * as slideDoc from './slideDoc.js'
import * as deckOps from './deckOps.js'

/* The deck's rail sections and its template window are KOL's `DeckSections` and `TemplateWindow` (kol-component
   0.425.0), on fxr's deck engine (deckOps.js, slideDoc.js and the web fonts). fxr's sections are in
   `_local/retired/102-fxr-48-to-kol/`. */
const ENGINE = { ...deckOps, ...slideDoc, FONT_OPTIONS }

export default function DeckSections(props) {
  return <KolDeckSections engine={ENGINE} {...props} />
}

export function TemplateWindow(props) {
  return <KolTemplateWindow engine={ENGINE} {...props} />
}
