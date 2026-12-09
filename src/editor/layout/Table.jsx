import { FileTable, IconFrame } from '@kolkrabbi/kol-component'
import { kindTile } from '../files/kindIcon.js'

/* Home's and the Library's file list is KOL's `FileTable` (kol-component 0.423.0); a file draws its kind's colour tile
   (kindTile), a folder its own glyph and ink. fxr's list is in `_local/retired/102-fxr-48-to-kol/`. */
export default function Table({ rows = [], variant: _variant, ...props }) {
  const shown = rows.map((f) => (f.kind ? { ...f, icon: <IconFrame {...kindTile(f.kind)} /> } : f))
  return <FileTable rows={shown} {...props} />
}
