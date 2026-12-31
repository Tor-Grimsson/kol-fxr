/**
 * Editor keymap — single source of truth for keyboard shortcuts.
 *
 * Each entry is `{ id, combo, label, section, hidden?, views?, needs? }`. The canvas key
 * handler uses `matchAny(event)` to look up the matching shortcut by combo;
 * the ShortcutsOverlay reads SHORTCUTS to render the cheat sheet (skipping
 * `hidden: true` entries).
 *
 * `views` — WHICH CHROME THE KEY IS TRUE IN (added 2026-08-15). Omit it and the
 * shortcut is universal, which is what every pre-existing entry means, so
 * nothing had to be re-declared.
 *
 * It exists because this file was quietly LYING. `R` is the Rectangle tool in
 * the editor, but in labs `labs/useLabsKeys.js` binds `R` to reset
 * and `Shift+R` to reroll in its own window listener — and the cheat sheet,
 * reading only this file, showed the editor's answer in both chromes. That gap
 * is also why labs kept a second hand-maintained key list of its own: there was
 * no way to say "this one is labs'".
 *
 * `needs` is WHAT THE KEY ACTS ON (review 2026-12-29 P32): a fact the screen sets (setKeyFacts; the Editor's are
 * state/keyFacts.js). While it is false the lists leave the entry out; a screen that sets no facts lists it.
 *
 * A key that genuinely differs per chrome is TWO entries with different `views`,
 * not one entry with a vague label.
 *
 * Combo grammar: `Mod+Shift+Alt+Key`. `Mod` = ⌘ on Mac, Ctrl elsewhere.
 * Keys are either a single character (case-insensitive for letters) or a
 * named key like `ArrowLeft`, `Escape`, `Space`, `Backspace`, `Delete`,
 * `Tab`, `Enter`.
 */

export const SHORTCUTS = [
  /* Edit */
  { id: 'undo',        combo: 'Mod+Z',       label: 'Undo',                     section: 'Edit', views: ['editor'] },
  { id: 'redo',        combo: 'Mod+Shift+Z', label: 'Redo',                     section: 'Edit', views: ['editor'] },
  { id: 'redo-alt',    combo: 'Mod+Y',       label: 'Redo',                     section: 'Edit', hidden: true, views: ['editor'] },
  { id: 'duplicate',   combo: 'Mod+D',       label: 'Duplicate selection',      section: 'Edit', views: ['editor'], needs: 'unlocked' },
  { id: 'select-all',  combo: 'Mod+A',       label: 'Select all layers',        section: 'Edit', views: ['editor'] },
  { id: 'select-inverse', combo: 'Mod+Shift+A', label: 'Invert selection',      section: 'Edit', views: ['editor'] },
  { id: 'delete-back', combo: 'Backspace',   label: 'Delete selection',         section: 'Edit', views: ['editor'], needs: 'unlocked' },
  { id: 'delete-fwd',  combo: 'Delete',      label: 'Delete selection',         section: 'Edit', hidden: true, views: ['editor'], needs: 'unlocked' },

  /* Selection */
  { id: 'deselect',    combo: 'Escape',      label: 'Deselect',                 section: 'Selection', views: ['editor'], needs: 'any' },
  { id: 'group',       combo: 'Mod+G',       label: 'Group selection',          section: 'Selection', views: ['editor'], needs: 'layer' },
  { id: 'ungroup',     combo: 'Mod+Shift+G', label: 'Ungroup',                  section: 'Selection', views: ['editor'], needs: 'ungroup' },
  { id: 'auto-layout', combo: 'Shift+A',     label: 'Add auto layout',          section: 'Selection', views: ['editor'], needs: 'layer' },

  { id: 'frame-selection', combo: 'Mod+Alt+G', label: 'Frame selection',        section: 'Selection', views: ['editor'], needs: 'layer' },

  /* Figma's align keys (plan 106 7.1), on the keys' places since Option rewrites the letters */
  { id: 'align-h-start',   combo: 'Alt+A', label: 'Align left',               section: 'Selection', views: ['editor'], needs: 'placed' },
  { id: 'align-h-end',     combo: 'Alt+D', label: 'Align right',              section: 'Selection', views: ['editor'], needs: 'placed' },
  { id: 'align-v-start',   combo: 'Alt+W', label: 'Align top',                section: 'Selection', views: ['editor'], needs: 'placed' },
  { id: 'align-v-end',     combo: 'Alt+S', label: 'Align bottom',             section: 'Selection', views: ['editor'], needs: 'placed' },
  { id: 'align-h-center',  combo: 'Alt+H', label: 'Align horizontal centers', section: 'Selection', views: ['editor'], needs: 'placed' },
  { id: 'align-v-center',  combo: 'Alt+V', label: 'Align vertical centers',   section: 'Selection', views: ['editor'], needs: 'placed' },
  /* Figma's distribute keys (plan 109 3.2), the Position row's More actions */
  { id: 'distribute-h',    combo: 'Ctrl+Alt+H', label: 'Distribute horizontal spacing', section: 'Selection', views: ['editor'], needs: 'three' },
  { id: 'distribute-v',    combo: 'Ctrl+Alt+V', label: 'Distribute vertical spacing',   section: 'Selection', views: ['editor'], needs: 'three' },

  /* Layer */
  { id: 'toggle-lock',       combo: 'Mod+Shift+L',        label: 'Toggle lock',          section: 'Layer', views: ['editor'], needs: 'layer' },
  { id: 'toggle-visibility', combo: 'Mod+Shift+H',        label: 'Toggle visibility',    section: 'Layer', views: ['editor'], needs: 'layer' },
  { id: 'flip-h',            combo: 'Shift+H',            label: 'Flip horizontal',      section: 'Layer', views: ['editor'], needs: 'placed' },
  { id: 'flip-v',            combo: 'Shift+V',            label: 'Flip vertical',        section: 'Layer', views: ['editor'], needs: 'placed' },
  /* Illustrator's Create Outlines chord (the user's 6): a shape (or a boolean) becomes an editable path */
  { id: 'convert-path',      combo: 'Mod+Shift+O',        label: 'Convert to path',      section: 'Layer', views: ['editor'], needs: 'convert' },
  { id: 'flatten',           combo: 'Mod+E',              label: 'Flatten',              section: 'Layer', views: ['editor'], needs: 'flatten' },
  /* Cmd+R: the selected row's name in Layers, bound in shell/layers/LayersList.jsx; with nothing selected the browser keeps it */
  { id: 'rename',            combo: 'Mod+R',              label: 'Rename',               section: 'Layer', passive: true, views: ['editor'], needs: 'one' },
  { id: 'nudge-left',        combo: 'ArrowLeft',          label: 'Nudge ← 1px',          section: 'Layer', views: ['editor'], needs: 'placed' },
  { id: 'nudge-right',       combo: 'ArrowRight',         label: 'Nudge → 1px',          section: 'Layer', views: ['editor'], needs: 'placed' },
  { id: 'nudge-up',          combo: 'ArrowUp',            label: 'Nudge ↑ 1px',          section: 'Layer', views: ['editor'], needs: 'placed' },
  { id: 'nudge-down',        combo: 'ArrowDown',          label: 'Nudge ↓ 1px',          section: 'Layer', views: ['editor'], needs: 'placed' },
  { id: 'nudge-left-10',     combo: 'Shift+ArrowLeft',    label: 'Nudge ← 10px',         section: 'Layer', hidden: true, views: ['editor'], needs: 'placed' },
  { id: 'nudge-right-10',    combo: 'Shift+ArrowRight',   label: 'Nudge → 10px',         section: 'Layer', hidden: true, views: ['editor'], needs: 'placed' },
  { id: 'nudge-up-10',       combo: 'Shift+ArrowUp',      label: 'Nudge ↑ 10px',         section: 'Layer', hidden: true, views: ['editor'], needs: 'placed' },
  { id: 'nudge-down-10',     combo: 'Shift+ArrowDown',    label: 'Nudge ↓ 10px',         section: 'Layer', hidden: true, views: ['editor'], needs: 'placed' },
  /* Figma's arrange keys (plan-2026-11-20 W10), the selected layer's row in Layers; bound in ui/listMoves.js,
     which also takes the Swedish-Finnish Ä and Ö Figma lists for them */
  { id: 'bring-forward',     combo: 'Mod+]',              label: 'Bring forward',        section: 'Layer', passive: true, views: ['editor'], needs: 'one' },
  { id: 'send-backward',     combo: 'Mod+[',              label: 'Send backward',        section: 'Layer', passive: true, views: ['editor'], needs: 'one' },
  { id: 'bring-to-front',    combo: ']',                  label: 'Bring to front',       section: 'Layer', passive: true, views: ['editor'], needs: 'one' },
  { id: 'send-to-back',      combo: '[',                  label: 'Send to back',         section: 'Layer', passive: true, views: ['editor'], needs: 'one' },
  /* into a frame and out of it (plan 95 1.3, Figma's), bound in compose/CanvasArea.jsx with the Enter that opens a path
     or a text; a group and a boolean as a frame, and Tab along the layers beside one (plan 106 W2) */
  { id: 'enter-frame',       combo: 'Enter',              label: 'Select the layers inside', section: 'Layer', passive: true, views: ['editor'], needs: 'inside' },
  { id: 'leave-frame',       combo: 'Shift+Enter',        label: 'Select the parent', section: 'Layer', passive: true, views: ['editor'], needs: 'outside' },
  { id: 'next-sibling',      combo: 'Tab',                label: 'Select the next layer', section: 'Layer', passive: true, views: ['editor'], needs: 'beside' },
  { id: 'prev-sibling',      combo: 'Shift+Tab',          label: 'Select the previous layer', section: 'Layer', passive: true, views: ['editor'], needs: 'beside' },
  /* find and replace in the left rail (W12), bound in ui/Find.jsx */
  { id: 'find',              combo: 'Mod+F',              label: 'Find and replace',     section: 'Edit', passive: true, views: ['editor'] },

  /* Tools — the compositor's, so EDITOR ONLY. Labs has no canvas tools, and
     `R` in particular is reset there (see the Labs block below). */
  { id: 'tool-select',  combo: 'V', label: 'Select tool',       section: 'Tools', views: ['editor'] },
  { id: 'node-edit',    combo: 'A', label: 'Edit path nodes',   section: 'Tools', views: ['editor'], needs: 'nodes' },
  { id: 'tool-frame',   combo: 'F', label: 'Frame tool',        section: 'Tools', views: ['editor'], needs: 'frames' },
  { id: 'tool-text',    combo: 'T', label: 'Text tool',         section: 'Tools', views: ['editor'] },
  { id: 'tool-pen',     combo: 'P', label: 'Pen tool',          section: 'Tools', views: ['editor'] },
  { id: 'tool-rect',    combo: 'R', label: 'Rectangle tool',    section: 'Tools', views: ['editor'] },
  { id: 'tool-ellipse', combo: 'O', label: 'Ellipse tool',      section: 'Tools', views: ['editor'] },
  { id: 'tool-line',    combo: 'L', label: 'Line tool',         section: 'Tools', views: ['editor'] },
  { id: 'tool-hand',    combo: 'H', label: 'Hand tool',         section: 'Tools', views: ['editor'] },
  { id: 'insert-image', combo: 'Mod+Shift+K', label: 'Insert image', section: 'Tools', views: ['editor'] },
  { id: 'tool-zoom',    combo: 'Z', label: 'Zoom tool',         section: 'Tools', views: ['editor'] },
  { id: 'tool-orbit',   combo: 'C', label: 'Grab / orbit (Settings › Canvas › Grab)', section: 'Tools', views: ['editor', 'labs'], needs: 'orbit' },

  /* View */
  { id: 'toggle-grid',  combo: 'G', label: 'Show / hide grid',    section: 'View', views: ['editor'] },
  /* the kolbox shell's states (plan-2026-11-20 W2.1), Figma's keys on his keyboard; bound in app/chrome.js on the
     § key's place, which Shift rewrites, so passive here */
  { id: 'minimize-ui',  combo: 'Mod+Shift+§', label: 'Dock or undock',  section: 'View', passive: true, views: ['editor'] },
  { id: 'show-hide-ui', combo: '§',           label: 'Show / hide UI', section: 'View', passive: true, hidden: true, views: ['editor'] },
  /* the kolbox style's `\` (plan-2026-11-20 W1.3, his key): RailSwitcher on every screen (kolbox/KolboxView.jsx); the left
     rail's toggle is ⇧\ (pages/Editor.jsx, Labs.jsx, Home.jsx) */
  { id: 'kolbox-switcher',    combo: '\\',       label: 'Minimize left navigation bar', section: 'View', passive: true, views: ['editor', 'labs', 'morph', 'randomiser', 'page'] },
  { id: 'kolbox-toggle-rail', combo: 'Shift+\\', label: 'Show / hide rail',             section: 'View', passive: true, views: ['editor', 'labs', 'home'] },

  /* Color */
  { id: 'paint-default', combo: 'D',       label: 'Default fill + stroke (white / black)', section: 'Color', views: ['editor'] },
  { id: 'paint-toggle',  combo: 'X',       label: 'Toggle fill / stroke focus',            section: 'Color', views: ['editor'] },
  { id: 'paint-swap',    combo: 'Shift+X', label: 'Swap fill and stroke colors',           section: 'Color', views: ['editor'] },
  { id: 'paint-clear',   combo: 'N',       label: 'Clear focused paint (none)',            section: 'Color', views: ['editor'] },
  { id: 'paint-clear',   combo: '/',       label: 'Clear focused paint (none)',            section: 'Color', hidden: true, views: ['editor'] },

  /* Layer opacity — digits are handled bespoke in CanvasArea (a combo can't
   * express ranges or the double-0 chord); documented here for the cheat
   * sheet. */
  { id: 'opacity-digits', combo: '1–9',   label: 'Layer opacity 10–90%',    section: 'Layer', passive: true, views: ['editor'], needs: 'unlocked' },
  { id: 'opacity-full',   combo: '0',     label: 'Layer opacity 100%',      section: 'Layer', passive: true, views: ['editor'], needs: 'unlocked' },
  { id: 'opacity-zero',   combo: '00',    label: 'Layer opacity 0%',        section: 'Layer', passive: true, views: ['editor'], needs: 'unlocked' },

  /* View */
  { id: 'show-shortcuts', combo: 'S',     label: 'Show / hide shortcuts',   section: 'View' },
  { id: 'show-shortcuts', combo: '?',     label: 'Show / hide shortcuts',   section: 'View', hidden: true }, /* the convention everywhere else (audit A12) */
  /* Bound in app/SettingsHost.jsx (passive here, like `,`). Mod+O, not O: O is the Ellipse tool. */
  { id: 'open-files',     combo: 'Mod+O', label: 'Files',                   section: 'View', passive: true, views: ['editor', 'labs', 'morph', 'randomiser', 'page'] },
  { id: 'save',           combo: 'Mod+S', label: 'Save',                    section: 'View', passive: true, views: ['editor'] },
  { id: 'save-as',        combo: 'Mod+Shift+S', label: 'Save as…',          section: 'View', passive: true, views: ['editor'] },
  { id: 'save-patch',     combo: 'Mod+S', label: 'Save patch',              section: 'View', passive: true, views: ['labs', 'morph', 'randomiser'] },
  /* The settings DRAWER, not the `/settings` page (that is the rail's ⌥7).
   * Bound in `ChassisEditor.jsx`, where the drawer lives — `passive` here for the
   * same reason `fps` is: declared for the cheat sheet, dispatched at the
   * surface that owns it. EVERY chrome renders ChassisEditor, so it answers in
   * the editor, labs and the randomiser alike; the shell pages (home, library,
   * settings) render no chrome and never bind it. `,` because `S` is the
   * shortcuts overlay and every tool letter is spoken for. */
  { id: 'settings-drawer', combo: ',',    label: 'Show / hide settings',    section: 'View', passive: true },
  /* Shift+M since plan 120 2.5: M is a piece's own motion, below */
  { id: 'toggle-dots',    combo: 'Shift+M', label: 'Show / hide modulation dots', section: 'View', views: ['editor', 'labs', 'morph'], needs: 'generator' },
  /* a Penrose piece's own run, on or off, with the pointer still acting (plan 120 2.5, `motionFlip` below). The Editor's
     canvas handler runs it for the selected layer; Labs and the randomiser bind it in labs/useLabsKeys.js */
  { id: 'toggle-motion',  combo: 'M',     label: 'Motion on / off',             section: 'View', views: ['editor', 'labs', 'randomiser'], needs: 'motion' },
  /* Dispatched by state/useGlobalShortcuts.js onto the DS switch
   * (`usePlaceholders().toggle`, kol-component 0.46.0). No longer `passive`:
   * it was passive because components/Hint.jsx bound its own window listener,
   * and that duplicate listener is gone. */
  /* `I` is the eyedropper (the user's 17, 2026-10-09) — it was the placeholder-surface-on-primary dev toggle,
     which keeps a hidden chord so nothing is lost: Shift+Alt+I since the audit 2026-12-03, Shift+I being Figma's
     Inserts (plan 91 8.2, 10.4) */
  { id: 'eyedrop',        combo: 'I',         label: 'Eyedropper — sample a color from the canvas', section: 'Color', views: ['editor'] },
  { id: 'toggle-hints',   combo: 'Shift+Alt+I', label: 'Show / hide placeholder text', section: 'View', hidden: true },
  /* bound where they act, listed here for the sheet (audit 2026-12-03): Inserts in the switcher (ui/LeftRail.jsx, and the
     deck's own keys in deck/DeckScreen.jsx), Collapse layers (shell/layers/LayersList.jsx), Preview and Present
     (play/play.jsx) */
  { id: 'inserts',         combo: 'Shift+I',       label: 'Inserts',          section: 'View', passive: true, views: ['editor', 'labs'] },
  { id: 'collapse-layers', combo: 'Alt+L',         label: 'Collapse layers',  section: 'View', passive: true, views: ['editor'] },
  { id: 'play-preview',    combo: 'Shift+Space',   label: 'Preview',          section: 'View', passive: true, views: ['editor'] },
  { id: 'play-present',    combo: 'Mod+Alt+Enter', label: 'Present',          section: 'View', passive: true, views: ['editor'] },
  { id: 'toggle-rulers',  combo: 'Shift+R', label: 'Show / hide rulers',    section: 'View', views: ['editor'] },
  /* Affinity / InDesign's preview mode (the user's 2): the frame edge, its ratio label, rulers,
     guides and grid off — the composition alone */
  { id: 'view-preview',   combo: 'W',       label: 'Preview mode — hide frame edge, label, rulers, guides', section: 'View', views: ['editor'] },
  { id: 'play-pause',     combo: 'Space', label: 'Play / pause, hold and drag to pan', section: 'View', passive: true, views: ['editor'] },
  { id: 'play-pause-labs', combo: 'Space', label: 'Play / pause',              section: 'View', passive: true, views: ['labs', 'morph'] },
  /* Handled inside the canvas viewport (window keydown, input-guarded) —
   * documented here for the cheat sheet only. */
  { id: 'fps',            combo: 'Shift+F', label: 'Toggle fps readout',      section: 'View', passive: true, views: ['editor', 'labs'] },
  /* VIEW › ZOOM (plan 33; Affinity's rows and keys). ⌘= ⌘- ⌘0 are the DS viewport's own window keys
     (PanZoomViewport) — passive here so they are listed and run from the menu, never bound twice.
     ⌘1–⌘4 are real percentages (100% = one frame px per screen px). In a Chrome / Firefox TAB the
     browser keeps ⌘1–⌘8 for its tabs; the installed app window has none, so they reach the editor. */
  { id: 'zoom-in',        combo: 'Mod+=',       label: 'Zoom in',            section: 'View', passive: true, views: ['editor'] },
  { id: 'zoom-out',       combo: 'Mod+-',       label: 'Zoom out',           section: 'View', passive: true, views: ['editor'] },
  { id: 'zoom-fit',       combo: 'Mod+0',       label: 'Zoom to fit',        section: 'View', passive: true, views: ['editor'] },
  { id: 'zoom-width',     combo: 'Mod+Alt+0',   label: 'Zoom to width',      section: 'View', views: ['editor'] },
  { id: 'zoom-selection', combo: 'Mod+Shift+0', label: 'Zoom to selection',  section: 'View', views: ['editor'], needs: 'boxed' },
  { id: 'zoom-100',       combo: 'Mod+1',       label: 'Zoom 100%',          section: 'View', views: ['editor'] },
  /* Figma's own three beside them (plan 106 7.1) */
  { id: 'zoom-fit-2',       combo: 'Shift+1',   label: 'Zoom to fit',        section: 'View', views: ['editor'] },
  { id: 'zoom-selection-2', combo: 'Shift+2',   label: 'Zoom to selection',  section: 'View', views: ['editor'], needs: 'boxed' },
  { id: 'zoom-100-2',       combo: 'Shift+0',   label: 'Zoom 100%',          section: 'View', views: ['editor'] },
  /* bound in app/chrome.js, KolboxView.jsx and compose/CanvasArea.jsx */
  { id: 'show-hide-ui-2',   combo: 'Mod+\\',    label: 'Show / hide UI',       section: 'View', passive: true, views: ['editor'] },
  { id: 'search-2',         combo: 'Mod+/',     label: 'Search',             section: 'View', passive: true, views: ['editor'] },
  { id: 'export',           combo: 'Mod+Shift+E', label: 'Export',           section: 'View', views: ['editor'] },
  { id: 'zoom-200',       combo: 'Mod+2',       label: 'Zoom 200%',          section: 'View', views: ['editor'] },
  { id: 'zoom-400',       combo: 'Mod+3',       label: 'Zoom 400%',          section: 'View', views: ['editor'] },
  { id: 'zoom-800',       combo: 'Mod+4',       label: 'Zoom 800%',          section: 'View', views: ['editor'] },
  /* Labs — bound by labs/useLabsKeys.js, NOT by the canvas
     handler. Declared here so the cheat sheet stops showing the editor's
     answer for `R` while standing in labs. */
  { id: 'labs-reset',  combo: 'R',       label: 'Reset to defaults', section: 'Labs', views: ['labs', 'morph', 'randomiser'], needs: 'generator' },
  /* the stage's zoom — the −/100%/+ chips left the stage 2026-10-06 (LabsStage binds these) */
  { id: 'labs-zoom-in',  combo: 'Plus',  label: 'Zoom the stage in',  section: 'Labs', views: ['labs'], passive: true },
  { id: 'labs-zoom-out', combo: '-',     label: 'Zoom the stage out', section: 'Labs', views: ['labs'], passive: true },
  { id: 'labs-zoom-fit', combo: '0',     label: 'Fit the stage',      section: 'Labs', views: ['labs'], passive: true },
  /* previous / next (plan 49 2.3) — handled in LabsView (presetStep.js); passive here, listed for the sheet */
  { id: 'labs-zoom-lock',     combo: 'Z', label: 'Zoom lock (Settings › Canvas)', section: 'Labs', views: ['labs'], passive: true },
  { id: 'labs-preset-prev',   combo: 'H', label: 'Previous preset (or ←)',   section: 'Labs', views: ['labs'], passive: true },
  { id: 'labs-preset-next',   combo: 'L', label: 'Next preset (or →)',       section: 'Labs', views: ['labs'], passive: true },
  { id: 'labs-category-prev', combo: 'K', label: 'Previous category (or ↑)', section: 'Labs', views: ['labs'], passive: true },
  { id: 'labs-category-next', combo: 'J', label: 'Next category (or ↓)',     section: 'Labs', views: ['labs'], passive: true },
  { id: 'labs-reroll', combo: 'Shift+R', label: 'Reroll',            section: 'Labs', views: ['labs', 'morph', 'randomiser'], needs: 'generator' },
]

const KEY_LABELS = {
  Plus:       '+',
  Mod:        '⌘',
  Ctrl:       '⌃',
  Shift:      '⇧',
  Alt:        '⌥',
  Ctrl:       '⌃',
  ArrowLeft:  '←',
  ArrowRight: '→',
  ArrowUp:    '↑',
  ArrowDown:  '↓',
  Backspace:  '⌫',
  Delete:     'Del',
  Escape:     'Esc',
  Space:      'Space',
  Tab:        'Tab',
  Enter:      '⏎',
}

const isMac = () => typeof navigator !== 'undefined' && /Mac|iPod|iPhone|iPad/.test(navigator.platform)

/* Parse a combo string into its constituent parts. */
/* The `KeyboardEvent.code` for a single-character key — letters and digits by
 * rule, punctuation by name. Null for anything not listed, which falls back to
 * the `e.key` comparison. */
const PUNCT_CODE = {
  ',': 'Comma', '.': 'Period', '/': 'Slash', '\\': 'Backslash',
  ';': 'Semicolon', "'": 'Quote', '[': 'BracketLeft', ']': 'BracketRight',
  '-': 'Minus', '=': 'Equal', '`': 'Backquote',
}
function codeFor(key) {
  if (/^[a-z]$/i.test(key)) return `Key${key.toUpperCase()}`
  if (/^[0-9]$/.test(key)) return `Digit${key}`
  return PUNCT_CODE[key] ?? null
}

function parseCombo(combo) {
  const parts = combo.split('+')
  return {
    needsMod:   parts.includes('Mod'),
    needsShift: parts.includes('Shift'),
    needsAlt:   parts.includes('Alt'),
    /* ⌃ on a Mac, apart from ⌘ (plan 109 3.2: Figma's ⌃⌥H and ⌃⌥V distribute); elsewhere Ctrl is Mod */
    needsCtrl:  parts.includes('Ctrl'),
    key:        parts[parts.length - 1],
  }
}

/* Match a KeyboardEvent against a combo string. */
/* One entry by id — for a surface that binds its own key (a `passive` entry)
 * and must not re-type the combo the cheat sheet is showing. */
export function shortcutById(id) {
  return SHORTCUTS.find((s) => s.id === id)
}

export function matchCombo(event, combo) {
  const { needsMod: mod0, needsShift, needsAlt, needsCtrl, key } = parseCombo(combo)
  const mac = isMac()
  const modPressed = mac ? event.metaKey : event.ctrlKey
  const needsMod = mod0 || (!mac && needsCtrl)
  if (mac && needsCtrl !== event.ctrlKey) return false

  /* `?` is a shifted glyph on every layout — match the glyph itself, not the shift state */
  if (key === '?') return event.key === '?' && !modPressed && !event.altKey
  if (needsMod !== modPressed) return false
  if (needsShift !== event.shiftKey) return false
  if (needsAlt !== event.altKey) return false

  /* ALT REWRITES `e.key` ON macOS — ⌥, is `≤`, ⌥1 is `¡`. So an Alt combo is
   * matched on the PHYSICAL key (`e.code`), which Option does not touch; the
   * same reason AppLayout's ⌥-digit map reads `Digit1`… Non-Alt combos keep
   * matching `e.key`, which is what every existing entry means. */
  if (key.length === 1) {
    /* …and SHIFT rewrites a digit (⇧0 is `)`), so a Shift+digit combo is physical too (⇧⌘0, plan 33) */
    if (needsAlt || (needsShift && /^[0-9]$/.test(key))) {
      const code = codeFor(key)
      return code ? event.code === code : event.key.toLowerCase() === key.toLowerCase()
    }
    return event.key.toLowerCase() === key.toLowerCase()
  }
  if (key === 'Space') return event.code === 'Space'
  return event.key === key || event.code === key
}

/* Find the first SHORTCUTS entry that matches the given event. Skips
 * entries flagged `passive: true` (those are documented but handled
 * elsewhere — e.g. Space-pan in PanViewport). */
/* `view` scopes the lookup (2026-08-15). Without it `R` now matches two
 * entries — `tool-rect` (editor) and `labs-reset` (labs) — and the first in
 * array order wins, which would be the editor's answer while standing in labs.
 * No live caller was affected when this landed (the only dispatcher filters by
 * an id allow-list), but an unscoped lookup is a wrong answer waiting for its
 * second caller. */
export function matchAny(event, shortcuts = SHORTCUTS, view) {
  for (const s of shortcuts) {
    if (s.passive) continue
    if (!appliesToView(s, view)) continue
    if (matchCombo(event, s.combo)) return s
  }
  return null
}

/* Render a combo as glyphs for display: 'Mod+Shift+Z' → '⌘⇧Z'. */
export function comboLabel(combo) {
  return combo.split('+').map((p) => KEY_LABELS[p] ?? p).join('')
}

/* IS THE KEY THE FOCUSED ELEMENT'S, NOT A SHORTCUT? Text entry owns every key. A slider, switch or
 * swatch (`<input type="range">` and kin) owns only the keys it acts on — arrows, Home/End/Page,
 * Space, Enter — and lets the rest through. Every handler used to bail on ANY input, so a slider
 * that kept focus after a drag swallowed R, Shift+R and the rest (2026-10-09). */
const NON_TEXT = new Set(['range', 'checkbox', 'radio', 'button', 'submit', 'reset', 'color', 'file'])
const CONTROL_KEYS = /^(Arrow|Home$|End$|Page| $|Enter$)/
export function isTyping(e) {
  const t = e.target
  if (!t) return false
  if (t.isContentEditable || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT') return true
  if (t.tagName !== 'INPUT') return false
  return !NON_TEXT.has(t.type) || CONTROL_KEYS.test(e.key)
}

/* True when a shortcut applies in `view`. No `views` field = universal, which
 * is what every entry written before 2026-08-15 means. Passing no view at all
 * returns everything, so a caller that does not care is unaffected. */
export const appliesToView = (s, view) => !view || !s.views || s.views.includes(view)

/* WHAT M ACTS ON (plan 120 2.5): a layer whose loop has the Motion switch, which the Penrose host gives every one of its
 * pieces (loops/penrose/host.js, ids `penrose-…`) and no other family has. Returns the patch that flips it, or null. A
 * layer saved before the switch has no `motion` and is on. */
export const motionFlip = (layer) => (layer?.type === 'loop' && String(layer.loopId ?? '').startsWith('penrose-') ? { motion: layer.motion === false } : null)

/* what the mounted screen's keys can act on now, the facts `needs` names; null on a screen that sets none */
let keyFacts = null
export const setKeyFacts = (facts) => { keyFacts = facts }

/* Group SHORTCUTS by section, preserving SHORTCUTS order within each group.
 * Skips hidden entries, and entries that do not apply in `view`.
 *
 * `view` is 'editor' | 'labs' | 'morph' | 'randomiser' | 'home' | 'page' (every other page).
 * Omit it and you get the full map, the pre-2026-08-15 behaviour. */
export function shortcutsBySection(view) {
  const groups = new Map()
  for (const s of SHORTCUTS) {
    if (s.hidden) continue
    if (!appliesToView(s, view)) continue
    if (s.needs && keyFacts && !keyFacts[s.needs]) continue
    if (!groups.has(s.section)) groups.set(s.section, [])
    groups.get(s.section).push(s)
  }
  return [...groups.entries()].map(([section, items]) => ({ section, items }))
}
