/* THE OPEN TOOL'S SETTINGS, KEPT (plan fills, effects, tuner 6.1). Generate and Tune write nothing to the layer until
   Done, so what is set in an open tool is kept here, one entry per document, and the Editor's draft carries the entries
   (compose/state.jsx, `forms`): leaving, a reload or another tab brings the tool back as it stood. The Editor's side
   keeps and reopens them (editor/shell/tune/forms.js). Imports nothing, so the draft code stays free of the tools.
   An entry: { file, page, layerId, layer, anchor, empty, path, hasRow, also, tab, gen, mod, amount, source, reference, family }; `file` null is
   the unsaved draft, `path` the layer's place in the tree (an opened file's layers get new ids), `source` null the
   layer's own. A form with no layer yet has `layerId` null and `layer`, the layer Done will make, its `frameId` the frame
   it will land in; `anchor` is the layer the document is told by (`path` is its place), `empty` a document with no
   layers. */
const MAX = 5
let list = [], read = false
const subs = new Set()
const write = (next) => { list = next.slice(-MAX); subs.forEach((f) => f()) }

export const keptForms = () => list
export const onKeptForms = (f) => { subs.add(f); return () => { subs.delete(f) } }
/* the entry of one document, in place of the one it had */
export const keepForm = (entry) => write([...list.filter((k) => k.file !== entry.file), entry])
export const dropForm = (file) => { if (list.some((k) => k.file === file)) write(list.filter((k) => k.file !== file)) }
/* the stored draft's entries, read once a page load; after that this module holds the newer ones */
export function readForms(raw) {
  if (read) return
  read = true
  try { const kept = raw?.includes('"forms"') ? JSON.parse(raw).forms : null; if (Array.isArray(kept)) list = kept } catch { /* an unreadable draft holds no entries */ }
}
