/* TYPE'S TOOLS AND KEYS (plan 91 12.16), as data: the screen's key routing, the dock, the Tools menu and the keys sheet
 * read them from here. Glyphs' toolbar, grouped as Glyphs groups it, less what does not come (the plan's 12.16 lists
 * why): Select with Lasso; Type; Draw with Pencil; Knife with Rotate and Scale; Rectangle and Circle; Hand with Zoom and
 * Measurement. fxr's own Node, Add point and Knot stay, in the group they belong to. Keys are Glyphs' where fxr's Type
 * screen has no clash; where Glyphs' key is taken the nearest free one (plan 94 3.2): Lasso Q (V is Select's). Rotate is
 * R and Scale S, as he approved and as Glyphs has them (plan 95 3.3); Rectangle takes F, Glyphs' key for its primitives,
 * and the keys sheet opens on ? in Type. The screen's routing reads `toolForKey`. */

export const T = {
  select: { id: 'select', icon: 'pointer', label: 'Select', kbd: 'V' },
  lasso: { id: 'lasso', icon: 'lasso-select', label: 'Lasso', kbd: 'Q' },
  node: { id: 'node', icon: 'pointer-node', label: 'Node', kbd: 'N' },
  /* Text, as the plan and the File screen's dock name it (audit 2026-12-03, 12.16); Draw and Circle, his words (plan 94 3.2) */
  type: { id: 'type', icon: 'tool-text', label: 'Text', kbd: 'T' },
  pen: { id: 'pen', icon: 'pen-nib', label: 'Draw', kbd: 'P' },
  pencil: { id: 'pencil', icon: 'pencil-plain', label: 'Pencil', kbd: 'B' },
  add: { id: 'add', icon: 'plus', label: 'Add point', kbd: 'A' },
  /* Ink (plan 108 3.1): LTTR/INK's variable stroke, the Knot tool folded in */
  ink: { id: 'ink', icon: 'bezier', label: 'Ink', kbd: 'I' },
  knife: { id: 'knife', icon: 'cut', label: 'Knife', kbd: 'E' },
  rotate: { id: 'rotate', icon: 'rotate-object', label: 'Rotate', kbd: 'R' },
  scale: { id: 'scale', icon: 'expand', label: 'Scale', kbd: 'S' },
  rect: { id: 'rect', icon: 'square', label: 'Rectangle', kbd: 'F' },
  ellipse: { id: 'ellipse', icon: 'circle', label: 'Circle', kbd: 'O' },
  hand: { id: 'hand', icon: 'hand', label: 'Hand', kbd: 'H' },
  zoom: { id: 'zoom', icon: 'search-zoom', label: 'Zoom', kbd: 'Z' },
  measure: { id: 'measure', icon: 'ruler', label: 'Measurement', kbd: 'L' },
}

/* the dock's six groups, in Glyphs' order */
export const GROUPS = [
  [T.select, T.lasso, T.node],
  [T.type],
  [T.pen, T.pencil, T.add, T.ink],
  [T.knife, T.rotate, T.scale],
  [T.rect, T.ellipse],
  [T.hand, T.zoom, T.measure],
]

export const TOOLS = GROUPS.flat()

/* the tool a key picks (a letter, either case), or null */
export const toolForKey = (key) => TOOLS.find((x) => x.kbd && x.kbd.toLowerCase() === String(key).toLowerCase()) ?? null

/* the tools that work on the letter's points, inside it: picked on the string they go into the letter in work */
export const LETTER_TOOLS = ['lasso', 'pencil', 'knife', 'rotate', 'scale', 'hand', 'zoom', 'measure']
