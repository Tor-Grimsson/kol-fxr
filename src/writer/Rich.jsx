import { useRef } from 'react'
import { Rich as FolioRich } from '@kolkrabbi/kol-folio'
import { ImagePicker } from './Media'
import { urlOf } from './fxrClient'
import { useSettings } from './settings'
import { keepView, keptView, useKeptScroll } from '../editor/tabs/tabs.js'

/* The rich editor is kol-folio's `Rich` (fxr-48), on fxr's media (urlOf, the Media picker), fxr's hidden ruler and the
   view and scroll Write keeps per tab. fxr's editor is in `_local/retired/102-fxr-48-to-kol/`. */
export { withFonts, withoutFonts, lorem, LOREM_SENTENCE, LOREM_PARAGRAPH, LOREM_WRAP, CANVASES, groundOf, paperTheme } from '@kolkrabbi/kol-folio'

export default function Rich(props) {
  const scroller = useRef(null)
  useKeptScroll(scroller, 'writeScroll')
  const { hidden = {} } = useSettings()
  return <FolioRich urlOf={urlOf} ImagePicker={ImagePicker} hideRuler={!!hidden.ruler}
    keptView={keptView('write')} onKeepView={(v) => keepView({ write: v })} scrollerRef={scroller} {...props} />
}
