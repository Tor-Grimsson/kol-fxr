/* THE ONE LIST OF FILE KIND ICONS (plan 90 3.9, 2026-12-03). A file's icon is its kind's, keyed by the file's type (the
   screen that made it): Home's rows, cards, places, Create menus and search rows, a document tab, and the Library's
   marks all read it. Home had its own copy, which had drifted from the switcher's list; a screen's icon is the
   switcher's (`nav/spaces.js`) and is a different thing (his ruling: File is the open editor whatever the kind). */
export const KIND_ICON = {
  editor: 'pen-nib',
  labs: 'keyframe',
  /* one kind, Labs (plan 115 2.3): a randomiser or morph file is a Labs file, its tile Labs' */
  randomiser: 'keyframe',
  morph: 'keyframe',
  monitor: 'rack-h',
  write: 'file-text',
  type: 'type',
  tune: 'drafting-compass',
  fx: 'sparkles',
  deck: 'presentation',
  /* LYR (plan 113 1.1): a set-size document of layers */
  lyr: 'layers',
}
/* a type with no entry is drawn as a design */
export const kindIcon = (type) => KIND_ICON[type] ?? KIND_ICON.editor

/* THE KIND'S COLOUR (plan 90 3.8, 2026-12-03): the fill of a file's tile, a key of KOL's palette (`IconFrame color`).
   Mine to pick, on his word; eight kinds, eight fills, a randomiser file with motion.
   Plan 91 3.1 (his word 2026-12-03: "make 'file' blue and make new type the currnet 'file' color and new deck the current
   'type' color"): deck takes `red` and the design file is blue. Type took `blue` while kolbox drew it grey green; since
   kol-theme 0.252.0 that key is Figma's blue, the design file's, so Type takes `yellow`, the one key no kind used (plan 95 3.1). */
export const KIND_COLOR = {
  editor: 'blue',
  labs: 'purple',
  randomiser: 'purple',
  morph: 'purple',
  monitor: 'green',
  write: 'neutral',
  type: 'yellow',
  tune: 'orange',
  /* FX (plan 110 1.1): the one key two kinds share, the effect beside its picture (labs and randomiser share purple) */
  fx: 'teal',
  deck: 'red',
  /* LYR (plan 113 1.1; its own colour, plan 115 2.3): the tuned form's orange, free since tune files became LYR */
  lyr: 'orange',
}
/* the props of a kind's tile, KOL's IconFrame at its 16 rung: `<IconFrame {...kindTile(type)} />` */
export const kindTile = (type) => ({ size: '3xs', color: KIND_COLOR[type] ?? KIND_COLOR.editor, name: kindIcon(type) })
