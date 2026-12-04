/* THE ONE LIST OF FILE KIND ICONS (plan 90 3.9, 2026-12-03). A file's icon is its kind's, keyed by the file's type (the
   screen that made it): Home's rows, cards, places, Create menus and search rows, a document tab, and the Library's
   marks all read it. Home had its own copy, which had drifted from the switcher's list; a screen's icon is the
   switcher's (`nav/spaces.js`) and is a different thing (his ruling: File is the open editor whatever the kind). */
export const KIND_ICON = {
  editor: 'pen-nib',
  labs: 'keyframe',
  randomiser: 'refresh',
  morph: 'swap',
  monitor: 'rack-h',
  write: 'file-text',
  type: 'type',
  tune: 'drafting-compass',
  deck: 'presentation',
}
/* a type with no entry is drawn as a design */
export const kindIcon = (type) => KIND_ICON[type] ?? KIND_ICON.editor

/* THE KIND'S COLOUR (plan 90 3.8, 2026-12-03): the fill of a file's tile, a key of KOL's palette (`IconFrame color`).
   Mine to pick, on his word; eight kinds, eight fills, a randomiser file with motion.
   Plan 91 3.1 (his word 2026-12-03: "make 'file' blue and make new type the currnet 'file' color and new deck the current
   'type' color"): type takes `blue` (the grey green kolbox draws for it), deck takes `red`, and the design file is blue. */
export const KIND_COLOR = {
  editor: 'blue',
  labs: 'purple',
  randomiser: 'purple',
  morph: 'teal',
  monitor: 'green',
  write: 'neutral',
  type: 'blue',
  tune: 'orange',
  deck: 'red',
}
/* kolbox's palette has no blue to give the design file: its `blue` key is the grey green (#83a598 dark, #076678 light,
   kol-color.css), so the tile takes fxr's own blue, the accent and the ink on it (kolbox.css: #0c8ce9 dark, #0d99ff
   light, white on both) through IconFrame's fill and ink variables. ponytail: inline until KOL's kolbox palette carries a
   true blue key; then KIND_COLOR.editor takes that key and this goes */
const KIND_FILL = { editor: { '--kol-icon-frame-fill': 'var(--kol-accent-primary)', '--kol-icon-frame-ink': 'var(--kol-accent-on-primary)' } }
/* the props of a kind's tile, KOL's IconFrame at its 16 rung: `<IconFrame {...kindTile(type)} />` */
export const kindTile = (type) => ({ size: '3xs', color: KIND_COLOR[type] ?? KIND_COLOR.editor, style: KIND_FILL[type in KIND_COLOR ? type : 'editor'], name: kindIcon(type) })
