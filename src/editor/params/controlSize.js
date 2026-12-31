import { createContext, useContext, useEffect } from 'react'

/**
 * The size group a rail renders at — 'xs' | 'sm' | 'md' | 'lg', KOL's control ladder
 * (24 / 28 / 32 / 40, since kol-theme 0.297.0) that Input, Dropdown, SegmentedToggle, ToggleSwitch,
 * Textarea and Button all speak.
 *
 * 'xs' is the desktop inspector and needs no provider. LabsView provides 'md'
 * on touch so the whole params drawer is ONE group. Until 2026-09-01 the rail
 * was 'sm' everywhere and kol-theme 0.112.0's coarse-pointer floor pushed only
 * the INPUTS to 16px: a 16px number beside a 12px dropdown, boxes a third
 * wider than the rows were measured for, the slider squeezed to 32px and the
 * transport wrapping.
 *
 * WHY 'md' AND NOT 'lg' (user, 2026-09-01: "lg is taking too much space …
 * consistency!!"): 'md' is the one rung where the DS's ladders agree — Input,
 * Dropdown, SegmentedToggle, ToggleSwitch, ViewToggle and Button are all 32px
 * on mono-14. At 'lg' the dropdown trigger is 36 against the others' 40, at
 * 'sm' it is 28 against 26. The coarse-pointer input floor would still split
 * 'md' (16px in a 32px box); kol-labs.css switches it off in the touch rail
 * and index.html's `maximum-scale=1` closes the iOS focus-zoom it guarded.
 *
 * A context, not a prop: the rail is a dozen components deep and every one of
 * them wrote `size="sm" (now `xs`)` as a literal.
 */
export const ControlSizeContext = createContext('xs')
export const useControlSize = () => useContext(ControlSizeContext)

/* THE STRIP MUST NEVER OVERFLOW (the mobile chrome's law, MobileOverlay). A
   `.kol-seg-cell` is `flex: 1` but a flex item's default `min-width: auto` pins
   it to its own nowrap text, so three lg cells (px-20, mono-16) push past a
   320 drawer and the last label clips ("Animat…", "Fil…"). `min-w-0` lets them
   share the track, px-1 (MobileOverlay's scope strips wear the same) keeps a
   9-char label whole in a third of the drawer. Every rung above 'sm' — the
   sm ladder fits its rails. The hover line: iOS keeps :hover on the last tapped
   cell, and kol-theme's rule is unguarded, so the rest ink wins where hover
   cannot exist — never on the ACTIVE cell, whose ink is the selection. */
export const STRIP_CLAMP = '[&_.kol-seg-cell]:min-w-0 [&_.kol-seg-cell]:px-1 [&_.kol-seg-cell]:overflow-hidden [@media(hover:none)]:[&_.kol-seg-cell:hover:not(.is-active)]:text-[var(--kol-oq-48)]'
export const stripClamp = (cs) => (cs === 'xs' ? undefined : STRIP_CLAMP)

/* The labs rail's inline label column — wide enough for "ORIGINAL COLOR".
   Shared by every row shape in the rail (AutoControls' schema rows, the
   picker stack, LoopFields' theme rows) so their controls start on one x. */
export const RAIL_LABEL_MAX = 112 /* 96 wrapped ORIGINAL COLOR onto two lines (2026-10-06) */
export const RAIL_LABEL_W = `var(--fxr-label-w, ${RAIL_LABEL_MAX}px)`

/* THE LABEL COLUMN FITS ITS PANEL (plan 26 § 7; the user, 2026-10-09: "shouldnt the sliders use more
 * space? they are so narrow"). 112 was sized for the rail's longest label anywhere — ORIGINAL COLOR —
 * so a panel whose longest label is PULSE gave its slider 42px of a 231px row. Each panel
 * (`.kol-compose-inspector-body`, `.kol-inspector-rail-body`) now carries `--fxr-label-w` = its own
 * longest label, measured from the DOM whenever its rows change; every row in the panel still starts
 * its control on one x. Never wider than 112 (the old fixed column), never narrower than 40. One
 * observer for the whole document, mounted once by ChassisEditor. */
const PANEL_SEL = '.kol-compose-inspector-body, .kol-inspector-rail-body'
const LABEL_SEL = '[style*="--fxr-label-w"]'
const textWidth = (el) => { const r = document.createRange(); r.selectNodeContents(el); return r.getBoundingClientRect().width }
export function measureLabelColumns(root = document) {
  for (const panel of root.querySelectorAll(PANEL_SEL)) {
    /* measure at the full 112 — a label already squeezed into a narrower column wraps, and a wrapped
       label measures as its widest LINE, so the column could only ever shrink. Same frame, no flicker. */
    const was = panel.style.getPropertyValue('--fxr-label-w')
    panel.style.removeProperty('--fxr-label-w')
    let w = 0
    for (const label of panel.querySelectorAll(LABEL_SEL)) if (label.closest(PANEL_SEL) === panel) w = Math.max(w, textWidth(label))
    /* ONE COLUMN ACROSS TABS (plan 49 9.1, user 2026-10-31: "when I hop between generate and Style the UI Labelledcontrol
       hop around"): only the open tab's rows are in the DOM, so each tab measured its own longest label and the column
       jumped 7–42 px on every switch. The panel keeps the widest it has measured while the same generator / effect is open
       (`data-label-scope`); a new one starts over. */
    const scope = panel.querySelector('[data-label-scope]')?.dataset.labelScope ?? ''
    if (panel._labelScope === scope) w = Math.max(w, panel._labelMax ?? 0)
    panel._labelScope = scope
    panel._labelMax = w
    const px = w ? `${Math.min(RAIL_LABEL_MAX, Math.max(40, Math.ceil(w) + 4))}px` : ''
    if (px) panel.style.setProperty('--fxr-label-w', px)
    else if (was) panel.style.removeProperty('--fxr-label-w')
  }
}
export function useLabelColumns() {
  useEffect(() => {
    /* COALESCED, NOT DEBOUNCED: while the transport plays the DOM mutates every frame (readouts,
       animated values), and a cancel-and-requeue measure never ran at all. One pending measure at a
       time, at most every 200ms, and only for mutations inside a panel. */
    let timer = 0
    const run = () => { if (!timer) timer = setTimeout(() => { timer = 0; measureLabelColumns() }, 200) }
    const mo = new MutationObserver((records) => { if (records.some((r) => r.target.closest?.(PANEL_SEL))) run() })
    mo.observe(document.body, { childList: true, subtree: true })
    document.fonts?.ready?.then(run)
    run()
    return () => { mo.disconnect(); clearTimeout(timer) }
  }, [])
}
