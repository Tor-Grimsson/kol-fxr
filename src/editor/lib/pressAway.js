/* A PRESS AWAY LETS GO (plan 90 3.7): a press on anything that is not the field in focus blurs it, so its caret stops
   and its value commits (a KOL field commits on blur, as on Enter). The browser does this itself unless the pressed
   surface stops the press first (the canvas and its overlays do, to keep their drags), which is why it is done once
   here, in the capture phase, for every screen and window. The press still does its own work. */

/* a field that takes typed text */
const FIELD = 'input:not([type=checkbox], [type=radio], [type=range], [type=file], [type=button], [type=submit], [type=color]), textarea'
/* a document's own text (Write's source, the type lab's recipe, a slide's text): its toolbars hold the press on purpose */
const DOCUMENT = 'textarea[data-source], textarea[data-recipe], textarea[data-text-edit]'
/* a field's own list or menu: a press in it is the field's pick, not a press away */
const ITS_OWN = '[role=listbox], [role=menu], [role=option], [role=menuitem]'

/** true when a press on `target` should blur `active` */
export function letsGo(active, target) {
  if (!active?.matches?.(FIELD) || active.matches(DOCUMENT)) return false
  if (!target?.closest) return false
  if (active.contains(target) || active.closest('label')?.contains(target)) return false
  return !target.closest(ITS_OWN)
}

export function pressAway(doc = document) {
  doc.addEventListener('pointerdown', (e) => { if (letsGo(doc.activeElement, e.target)) doc.activeElement.blur() }, true)
}
