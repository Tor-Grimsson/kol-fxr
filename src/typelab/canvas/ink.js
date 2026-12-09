/* What Type's canvases draw as controls, in fxr's vector editor's own marks (plan 69 1.2; plan 73 5.1 left only the
   controls here: every construction line is one of the six marks of src/construction/). Points, handles, the selection
   box and the pen are fxr's vector editor's (src/editor/compose/vector/PathNodeOverlay.jsx, CanvasArea.jsx), read off
   #/editor; every colour is one of kolbox's roles (src/editor/kolbox.css @theme), so a theme change redraws it. */

export const accent = 'var(--kol-accent-primary)'
export const accentTint = (p) => `color-mix(in srgb, var(--kol-accent-primary) ${p}%, transparent)`

/* fxr's vector editor: an anchor is a 9 round, a handle's end a 7 diamond, both a 1 line in the accent on white (the
   accent filled when picked), the leash the accent at 0.7; the selection box a 1 accent line on the accent at 8; the
   pen's path a 2 accent line with round ends, its points 8 squares, the first filled */
export const ANCHOR = 9
export const KNOB = 7
export const MARK_FILL = 'white'
export const diamond = (x, y, k = KNOB) => `${x},${y - k / 2} ${x + k / 2},${y} ${x},${y + k / 2} ${x - k / 2},${y}`
export const PEN_NODE = 8
