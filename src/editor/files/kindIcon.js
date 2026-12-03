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
   Mine to pick, on his word; eight kinds, eight fills, a randomiser file with motion. */
export const KIND_COLOR = {
  editor: 'blue',
  labs: 'purple',
  randomiser: 'purple',
  morph: 'teal',
  monitor: 'green',
  write: 'neutral',
  type: 'red',
  tune: 'orange',
  deck: 'yellow',
}
/* the props of a kind's tile, KOL's IconFrame at its 16 rung: `<IconFrame {...kindTile(type)} />` */
export const kindTile = (type) => ({ size: '3xs', color: KIND_COLOR[type] ?? KIND_COLOR.editor, name: kindIcon(type) })
