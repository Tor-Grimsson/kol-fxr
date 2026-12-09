import { EditBar, FontBar as KolFontBar, narrowGlyphs } from '@kolkrabbi/kol-component'
import { CATEGORIES } from './engine/index.js'

/* The type lab's left bar is KOL's `EditBar` and `FontBar` (kol-component 0.424.0); the Font tab's filter groups are
   fxr's engine CATEGORIES. fxr's bar is in `_local/retired/102-fxr-48-to-kol/`. */
export { EditBar, narrowGlyphs as narrow }

export function FontBar(props) {
  return <KolFontBar categories={CATEGORIES} {...props} />
}
