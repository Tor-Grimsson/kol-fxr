/* THE DRAFT IS ITS FILE'S (kol-ds-ui plan-2026-12-31-after-his-review 2.2). The Editor has one draft, and it carries the id
   of the file it was written from (compose/state.jsx, `file`). An address with no file in it (Back and Forward to a file
   that was opened, the switcher's File) showed that draft as an unnamed document, so an edit, or a tool's Done, went to
   the draft and not to the file. Here the file goes back on the address before the screen reads it, and its tab is lit,
   so the file itself opens, with its unsaved state (library/UrlIntents.jsx). A file that is gone from the library leaves
   the draft as it is. */
import { loadLibrary } from '../editor/library/LibraryProvider.jsx'
import { adoptAddress } from '../editor/tabs/tabs.js'

export function openDraftFile(draftKey) {
  const url = new URL(window.location.href)
  if (['open', 'new', 'preset'].some((k) => url.searchParams.get(k))) return
  let id = null
  try { id = JSON.parse(localStorage.getItem(draftKey))?.file } catch { /* an unreadable draft names no file */ }
  if (!id || !(loadLibrary().preset ?? []).some((p) => p.id === id)) return
  url.searchParams.set('open', id)
  window.history.replaceState(window.history.state, '', url.pathname + url.search + url.hash)
  adoptAddress()
}
