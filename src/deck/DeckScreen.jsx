/* DECKS, A SCREEN IN FXR (plan 89, 2026-12-03). #/deck opens a new deck, #/deck/<id> an open one. Built as Type's screen
   is (typelab/TypeScreen.jsx), aimed at Figma Slides, on fxr's frame: EditorShell; the left rail the slides (2.1: the
   deck's name as the project split button with its menu and the saved line, New slide (a menu of the starter layouts,
   ./layouts.js) and a plus, the slides as numbered thumbnails, sections that fold, a drag to reorder, the slide on
   screen ringed); the canvas the slide fitted at its centre, or every slide as a tile in the grid view, and the dock at
   its foot (2.2: Select, Shape, Text, Image, the slide and grid views); the right rail under RightRailTop with Present,
   Design and Animate (Animate not built: dimmed, plan 89 2.5) and the zoom (2.3, ./DeckSections.jsx); presenter notes
   in a rail under the canvas, its top edge dragged (2.4). The editing is kol-deck's (./DeckStage.jsx), undo is
   ./useDeckHistory.js over `{ deck, active, selectedIds }`. A deck is a library file of kind deck (./deckFiles.js):
   autosaved a second after the last change; a new deck is not a file until its first change, and the address then
   names it. Present (./Present.jsx) and the exports (./exportRows.js) are plan 89 W3's. */
import { useCallback, useEffect, useRef, useState } from 'react'
import { Button, ButtonSplit, Dropdown, MediaTile, Menu, Textarea, TabsRow, ToolRailSlot, Tooltip } from '@kolkrabbi/kol-component'
import { SwitcherTools } from '../editor/nav/RailSwitcher.jsx'
import RightRail, { RailTop } from '../editor/ui/RightRail.jsx'
import { adoptAddress, useSaveOnLeave } from '../editor/tabs/tabs.js'
import EditorShell from '../editor/shell/frame/EditorShell.jsx'
import { ToolRail } from '../editor/shell/frame/ToolRail.jsx'
import Rail from '../editor/nav/Rail.jsx'
import RailHeader from '../editor/nav/RailHeader.jsx'
import RailResize, { useRailResize } from '../editor/app/RailResize.jsx'
import NavRow from '../editor/ui/NavRow.jsx'
import { RightRailTop } from '../editor/ui/RightRail.jsx'
import WindowNewSlide from './WindowNewSlide.jsx'
import RailDeckInserts, { INSERTS } from './RailDeckInserts.jsx'
import { DEFAULT_SET, findSet, plusSlide, touchRecent } from './sets.js'
import MenuZoom from '../editor/ui/MenuZoom.jsx'
import MenuFile from '../editor/ui/MenuFile.jsx'
import { appRows } from '../editor/ui/MenuMain.jsx'
import { useMainMenu } from '../editor/app/chrome.js'
import { askPrompt } from '../editor/ui/ask.js'
import { VersionsHost, openVersions } from '../editor/files/Autosave.jsx'
import ModalSearchHost from '../editor/search/ModalSearchHost.jsx'
import WindowShortcuts from '../editor/shell/windows/WindowShortcuts.jsx'
import { mainMenus } from '../writer/EditorChrome.jsx'
import { ago } from '../writer/settings.js'
import { Icon } from '../writer/parts.jsx'
import SlideThumb from './SlideThumb.jsx'
import DeckStage from './DeckStage.jsx'
import DeckSections, { TemplateWindow } from './DeckSections.jsx'
import Present from './Present.jsx'
import { exportRows } from './exportRows.js'
import useDeckHistory from './useDeckHistory.js'
import { countFiles, deckOf, findFile, newDeck, saveDeck } from './deckFiles.js'
import { SLIDE_H, SLIDE_W, newId } from './slideDoc.js'
import { duplicateLayers, duplicateSlide, pasteLayers } from './layerOps.js'
import { addSlide, fontsOf, moveSlide, patchSlide, railRows, recolorDeck, recolorLayers, removeSlide, setDeckFont } from './deckOps.js'

const idOf = () => { const m = /^#\/deck\/([^/?]+)/.exec(window.location.hash); return m ? decodeURIComponent(m[1]) : null }
/* the address names the file, and its tab is added or lit (plan 77 10.1) with the screen kept mounted */
const here = (id) => { window.history.replaceState(window.history.state, '', `${window.location.pathname}${window.location.search}#/deck/${encodeURIComponent(id)}`); adoptAddress() }
const openDeck = () => {
  const f = idOf() && findFile(idOf())
  return f ? { deck: deckOf(f), saved: f.updatedAt ?? f.savedAt } : { deck: newDeck(`Untitled ${countFiles() + 1}`), saved: null }
}

/* the dock (Figma Slides' Select, shapes, Text and image; a shape here is the deck's rule, a line or a box), then the
   slide and grid views after its rule */
const T = {
  select: { id: 'select', icon: 'pointer', label: 'Select', kbd: 'V' },
  rule: { id: 'rule', icon: 'square', label: 'Shape', kbd: 'R' },
  text: { id: 'text', icon: 'tool-text', label: 'Text', kbd: 'T' },
  image: { id: 'image', icon: 'image', label: 'Image' },
}
const TOOLS = Object.values(T)
/* the slide's room on the stage: 32 round it (p-8, Figma Slides' measured margin, plan 91 10.1); the notes and the dock
   sit under the stage's slide area, not over it */
const PAD = 32
/* the screen's own buttons in the switcher, under File (plan 91 10.4), each opening its panel in the left rail. Inserts
   is Shift+I, as Figma's (audit 2026-12-03: the hidden placeholder-text toggle moved to Shift+Alt+I, state/keymap.js) */
const SWITCHER_TOOLS = [
  { value: 'text', icon: 'tool-text', label: 'Text', shortcut: '⇧T' },
  { value: 'shapes', icon: 'square', label: 'Shapes', shortcut: '⇧R' },
  { value: 'inserts', icon: 'plus-square', label: 'Inserts', shortcut: '⇧I' },
]
/* the zoom's look in the rail's second row, lit while its menu is open (Type's RAIL_ZOOM_LIT) */
const RAIL_ZOOM_LIT = 'font-sans bg-transparent hover:bg-field [&_.kol-dd-caret--kolbox]:text-text aria-expanded:bg-(--fxr-accent-selected) aria-expanded:text-(--fxr-accent-on-selected) aria-expanded:[&_.kol-dd-caret--kolbox]:text-(--fxr-accent-on-selected)'

/* a picture from disk as a data URL, no wider than the slide (it lives in the file).
   ponytail: kept in the library's local storage; a deck of many large pictures can outgrow it, the media store then */
const readImage = (file) => new Promise((resolve, reject) => {
  const img = new Image()
  const url = URL.createObjectURL(file)
  img.onload = () => {
    const k = Math.min(1, SLIDE_W / img.naturalWidth)
    const c = Object.assign(document.createElement('canvas'), { width: Math.round(img.naturalWidth * k), height: Math.round(img.naturalHeight * k) })
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height)
    URL.revokeObjectURL(url)
    resolve({ src: c.toDataURL('image/webp', 0.85), w: c.width, h: c.height })
  }
  img.onerror = reject
  img.src = url
})

/* the screen's menus under the wave mark (MenuMain), as Type publishes its own */
function MainMenu({ menus }) {
  useMainMenu({ menus: mainMenus(menus), app: appRows({ mode: 'deck' }) })
  return null
}

/* PRESENTER NOTES (plan 89 2.4; plan 91 10.1, Figma Slides measured): a dark rounded block under the slide, the slide's
   width, no line round it, a grab bar above it (64 by 4, its middle 15 over the block) that drags the height, kept across
   reloads (kolbox.css `--kol-kolbox-notes-*`: the bar, the 13 under it and the block's 96); the notes are the slide's own */
function NotesBlock({ width, value, onChange, onFocus, onBlur }) {
  const { ref, handle } = useRailResize('kol-kolbox-notes', 'bottom')
  return (
    <div ref={ref} className="relative mx-auto flex h-(--kol-kolbox-notes-h) shrink-0 flex-col" style={{ width }} data-notes-rail>
      {handle}
      <span aria-hidden className="h-1 w-16 shrink-0 self-center rounded-full bg-(--kol-oq-32)" data-notes-grab />
      <Textarea variant="kolbox" aria-label="Presenter notes" placeholder="Add presenter notes..." value={value} data-notes
        className="mt-[13px] min-h-0 w-full flex-1 overflow-hidden border-0! rounded-[var(--kol-radius-8)] bg-(--kol-surface-tertiary) [&_textarea]:h-full [&_textarea]:resize-none! [&_textarea]:border-0 [&_textarea]:bg-transparent [&_textarea]:px-5 [&_textarea]:pt-[18px] [&_textarea]:pb-4 [&_textarea]:font-sans [&_textarea]:text-[13px] [&_textarea]:leading-5"
        onChange={(e) => onChange(e.target.value)} onFocus={onFocus} onBlur={onBlur} />
    </div>
  )
}

export default function DeckScreen() {
  const [opened] = useState(openDeck)
  /* the editor's value: the deck, the slide on screen and the picked layers ride together (useDeckHistory) */
  const history = useDeckHistory({ deck: opened.deck, active: 0, selectedIds: [] })
  const { deck, active, selectedIds } = history.value
  const set = history.set
  const slide = deck.slides[active] ?? deck.slides[0]
  const fonts = fontsOf(deck)

  /* AUTOSAVE: a second after the last change the deck is written to its file; ⌘S at once */
  const clean = useRef(deck)
  const [saved, setSaved] = useState(opened.saved)
  const [failed, setFailed] = useState(false)
  const changed = deck !== clean.current
  const saveNow = useCallback(async (d) => {
    clean.current = d
    try { await saveDeck(d); setFailed(false); setSaved(Date.now()); if (idOf() !== d.id) here(d.id) } catch { setFailed(true) }
  }, [])
  useEffect(() => {
    if (!changed) return undefined
    const t = setTimeout(() => saveNow(deck), 1000)
    return () => clearTimeout(t)
  }, [deck, changed, saveNow])
  /* a move to another tab writes it first (plan 77 10.1) */
  useSaveOnLeave(changed, () => saveNow(deck))
  const [, tick] = useState(0)
  useEffect(() => { const t = setInterval(() => tick((n) => n + 1), 30000); return () => clearInterval(t) }, [])
  /* another deck from the menu (New deck, Duplicate): the one on screen is written first, the new one at once */
  const switchTo = (d) => { if (changed) saveNow(deck); history.reset({ deck: d, active: 0, selectedIds: [] }); saveNow(d) }

  const [tool, setTool] = useState('select')
  const [view, setView] = useState('slide')
  const [left, setLeft] = useState(true)
  const [right, setRight] = useState(true)
  const [editing, setEditing] = useState(null)
  const [presentAt, setPresentAt] = useState(null)
  const [templateOpen, setTemplateOpen] = useState(false)
  const [keysOpen, setKeysOpen] = useState(false)
  /* the left rail's panel from the switcher (plan 91 10.4): null for the slides, else 'text', 'shapes' or 'inserts';
     the lit File in the switcher brings the slides back (KolboxView's `fxr:switcher-file`) */
  const [panel, setPanel] = useState(null)
  useEffect(() => {
    const back = () => setPanel(null)
    window.addEventListener('fxr:switcher-file', back)
    return () => window.removeEventListener('fxr:switcher-file', back)
  }, [])

  /* THE EDITS: each one undo step (useDeckHistory); a drag, typing on the slide and typing notes one step each */
  const setDeck = (fn) => set((v) => ({ ...v, deck: fn(v.deck) }))
  const setSlides = (fn) => setDeck((d) => ({ ...d, slides: fn(d.slides) }))
  const setDoc = (doc) => set((v) => ({ ...v, deck: { ...v.deck, slides: patchSlide(v.deck.slides, v.active, { doc }) } }))
  const setSlide = (patch) => setSlides((s) => patchSlide(s, active, patch))
  const select = (ids) => set((v) => ({ ...v, selectedIds: ids }))
  const go = (i) => { endEdit(); set((v) => ({ ...v, active: Math.max(0, Math.min(i, v.deck.slides.length - 1)), selectedIds: [] })) }
  const picked = slide.doc.layers.filter((l) => selectedIds.includes(l.id))
  const patchLayers = (part) => setDoc({ ...slide.doc, layers: slide.doc.layers.map((l) => (selectedIds.includes(l.id) ? { ...l, ...part } : l)) })

  /* typing on the slide: one undo step from opening to closing; a text left empty goes */
  const editRef = useRef(null)
  editRef.current = editing
  const startEdit = (id) => { history.begin(); setEditing(id) }
  function endEdit() {
    const id = editRef.current
    if (!id) return
    editRef.current = null
    set((v) => {
      const s = v.deck.slides[v.active]
      const l = s?.doc.layers.find((x) => x.id === id)
      if (!l || l.text.trim()) return v
      return { ...v, selectedIds: [], deck: { ...v.deck, slides: patchSlide(v.deck.slides, v.active, { doc: { ...s.doc, layers: s.doc.layers.filter((x) => x.id !== id) } }) } }
    })
    history.end()
    setEditing(null)
  }
  const addLayer = (l) => {
    set((v) => { const s = v.deck.slides[v.active]; return { ...v, selectedIds: [l.id], deck: { ...v.deck, slides: patchSlide(v.deck.slides, v.active, { doc: { ...s.doc, layers: [...s.doc.layers, l] } }) } } })
    setTool('select')
    if (l.type === 'text') startEdit(l.id)
  }

  /* a picture from disk (the Image tool, Background's image): a hidden file field, its answer to `then` */
  const fileField = useRef(null)
  const onPicked = useRef(null)
  const pickImage = (then) => { onPicked.current = then; fileField.current?.click() }
  const placeImage = (p) => pickImage((src, w, h) => {
    const W = 600, H = Math.round((600 * h) / w)
    addLayer({ id: newId('image'), type: 'image', fit: 'cover', visible: true, src, x: p.x - W / 2, y: p.y - H / 2, w: W, h: H })
  })
  /* an insert from the left rail's panel (plan 91 10.4): at the slide's centre, or where a drag drops it */
  const place = (item, p = { x: SLIDE_W / 2, y: SLIDE_H / 2 }) => {
    if (view !== 'slide') setView('slide')
    if (item.id === 'image') placeImage(p)
    else addLayer(item.make(p.x, p.y))
  }
  const onDropInsert = (e) => {
    const item = INSERTS.find((x) => x.id === e.dataTransfer.getData('application/x-deck-insert'))
    const r = e.currentTarget.querySelector('[data-deck-slide]')?.getBoundingClientRect()
    if (!item || !r) return
    e.preventDefault()
    place(item, { x: Math.round((e.clientX - r.left) / z), y: Math.round((e.clientY - r.top) / z) })
  }

  /* SLIDES (2.1; plan 91 10.2): a slide picked in New slide's window lands after the slide on screen and makes its set
     the deck's own (`from`, a Recent); the plus adds the current set's blank at once (./sets.js). A section starts at a
     slide */
  const addFrom = (layout, from) => { endEdit(); set((v) => ({ ...v, deck: { ...v.deck, ...(from ? { from } : {}), slides: addSlide(v.deck.slides, v.active, layout) }, active: v.active + 1, selectedIds: [] })) }
  const [newOpen, setNewOpen] = useState(false)
  const pickSlide = (s, slide) => { touchRecent(s.id); addFrom(slide, s.id); setNewOpen(false) }
  const addPlus = () => addFrom(plusSlide(findSet(deck.from) ?? findSet(DEFAULT_SET)))
  /* SAVE AS A SET (plan 91 10.3, Figma's Publish template): the open deck written as a new deck file flagged `set`, so it
     is stored and synced as every deck is and lists under its own group in the window */
  const saveSet = () => saveDeck({ ...structuredClone(deck), id: newId('deck'), set: true, from: undefined })
  const removeAt = (i) => set((v) => (v.deck.slides.length < 2 ? v : { ...v, deck: { ...v.deck, slides: removeSlide(v.deck.slides, i) }, active: Math.max(0, v.active >= i && v.active > 0 ? v.active - 1 : v.active), selectedIds: [] }))
  const duplicateAt = (i) => set((v) => ({ ...v, deck: { ...v.deck, slides: duplicateSlide(v.deck.slides, i) }, active: i + 1, selectedIds: [] }))
  const moveAt = (from, to) => set((v) => {
    if (from === to) return v
    const id = v.deck.slides[v.active].id
    const slides = moveSlide(v.deck.slides, from, to)
    return { ...v, deck: { ...v.deck, slides }, active: slides.findIndex((s) => s.id === id) }
  })
  const [folded, setFolded] = useState(() => new Set())
  const fold = (id) => setFolded((f) => { const n = new Set(f); if (n.has(id)) n.delete(id); else n.add(id); return n })
  const addSection = async (i) => { const name = (await askPrompt({ title: 'Add section', value: 'Section', action: 'Add' }))?.trim(); if (name) setSlides((s) => patchSlide(s, i, { section: name })) }
  const renameSection = async (i) => { const name = (await askPrompt({ title: 'Rename', value: deck.slides[i].section, action: 'Rename' }))?.trim(); if (name) setSlides((s) => patchSlide(s, i, { section: name })) }
  const [drag, setDrag] = useState(null)
  const [ctx, setCtx] = useState(null)

  /* LAYERS: delete, duplicate, copy and paste (kol-deck's keys) */
  const clip = useRef([])
  const removePicked = () => { if (selectedIds.length) set((v) => { const s = v.deck.slides[v.active]; return { ...v, selectedIds: [], deck: { ...v.deck, slides: patchSlide(v.deck.slides, v.active, { doc: { ...s.doc, layers: s.doc.layers.filter((l) => !v.selectedIds.includes(l.id)) } }) } } }) }
  const duplicatePicked = () => { if (!selectedIds.length) return; const [doc, ids] = duplicateLayers(slide.doc, selectedIds); set((v) => ({ ...v, selectedIds: ids, deck: { ...v.deck, slides: patchSlide(v.deck.slides, v.active, { doc }) } })) }
  const copyPicked = () => { clip.current = picked.map((l) => ({ ...l })) }
  const paste = () => { if (!clip.current.length) return; const [doc, ids] = pasteLayers(slide.doc, clip.current); set((v) => ({ ...v, selectedIds: ids, deck: { ...v.deck, slides: patchSlide(v.deck.slides, v.active, { doc }) } })) }
  const nudge = (dx, dy) => setDoc({ ...slide.doc, layers: slide.doc.layers.map((l) => (selectedIds.includes(l.id) ? { ...l, x: l.x + dx, y: l.y + dy } : l)) })

  /* THE ZOOM (2.2): fitted until a zoom is asked for; Zoom to fit goes back to fitted (Type's six rows) */
  const stageBox = useRef(null)
  const [room, setRoom] = useState({ w: 0, h: 0 })
  useEffect(() => {
    const el = stageBox.current
    if (!el) return undefined
    const ro = new ResizeObserver(([e]) => setRoom({ w: e.contentRect.width, h: e.contentRect.height }))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  const fitZ = Math.max(0.05, Math.min((room.w - 2 * PAD) / SLIDE_W, (room.h - 2 * PAD) / SLIDE_H))
  const [zoomed, setZoomed] = useState(null)
  const z = zoomed ?? fitZ
  const zoomSet = (n) => setZoomed(Math.max(0.05, Math.min(8, n)))
  const zoomRows = [
    { label: 'Zoom in', shortcut: '⌘+', run: () => zoomSet(z * 1.2) },
    { label: 'Zoom out', shortcut: '⌘−', run: () => zoomSet(z / 1.2) },
    { label: 'Zoom to fit', shortcut: '⇧1', run: () => setZoomed(null) },
    { label: 'Zoom to 50%', run: () => zoomSet(0.5) },
    { label: 'Zoom to 100%', run: () => zoomSet(1) },
    { label: 'Zoom to 200%', run: () => zoomSet(2) },
  ]

  /* THE PROJECT'S MENU (the left rail header's split button, and File under the wave mark) */
  const renameSlide = async () => { const n = (await askPrompt({ title: 'Rename', value: slide.name || `Slide ${active + 1}`, placeholder: 'Slide name', action: 'Rename' }))?.trim(); if (n) setSlide({ name: n }) }
  const rename = async () => { const n = (await askPrompt({ title: 'Rename', value: deck.name, placeholder: 'Deck name', action: 'Rename' }))?.trim(); if (n) setDeck((d) => ({ ...d, name: n })) }
  const exports = exportRows(deck, { active })
  const projectRows = [
    ['New deck', () => switchTo(newDeck(`Untitled ${countFiles() + 1}`))], ['Rename…', rename], ['Duplicate', () => switchTo({ ...structuredClone(deck), id: newId('deck'), name: `${deck.name} copy` })],
    '-', ...exports,
    '-', ['Version history…', saved ? openVersions : null],
    '-', ['Back to library', () => { window.location.hash = '#/library' }],
  ]
  const tools = [...TOOLS.map((x) => [x.label, () => setTool(x.id), x.kbd ?? '', tool === x.id])]
  const menus = [
    ['File', projectRows],
    ['Edit', [['Undo', history.undo, '⌘Z'], ['Redo', history.redo, '⇧⌘Z'], '-', ['Duplicate', selectedIds.length ? duplicatePicked : null, '⌘D'], ['Copy', selectedIds.length ? copyPicked : null, '⌘C'], ['Paste', paste, '⌘V'], ['Delete', selectedIds.length ? removePicked : null, '⌫']]],
    ['View', [['Slide view', () => setView('slide'), '', view === 'slide'], ['Grid view', () => setView('grid'), '', view === 'grid'], '-', ['Left rail', () => setLeft((v) => !v), '[', left], ['Right rail', () => setRight((v) => !v), ']', right]]],
    ['Tools', tools],
  ]
  const sheet = [{
    section: 'Deck',
    items: [...TOOLS.filter((x) => x.kbd).map((x) => [x.label, x.kbd]), ['Left rail', '['], ['Right rail', ']'], ['Undo', '⌘Z'], ['Redo', '⇧⌘Z'], ['Duplicate', '⌘D'], ['Delete', '⌫']]
      .map(([label, key], i) => ({ id: `deck-${i}`, label, combo: key, keys: key })),
  }]

  /* KEYS (kol-deck's, as Type takes its lab's): one listener for the screen's life, reading the latest handler */
  const onKeyRef = useRef(null)
  onKeyRef.current = (e) => {
    if (presentAt != null) return
    const typing = e.target.closest?.('input, textarea, select, [contenteditable]')
    const mod = e.metaKey || e.ctrlKey
    const k = e.key.toLowerCase()
    if (mod && k === 's') { e.preventDefault(); saveNow(deck); return }
    if (mod && k === 'k' && !typing) { e.preventDefault(); window.dispatchEvent(new CustomEvent('kolbox:search')); return }
    if (typing || e.target.closest?.('[role=dialog], [role=menu]')) return
    if (mod && k === 'z') { e.preventDefault(); if (e.shiftKey) history.redo(); else history.undo(); return }
    if (mod && k === 'd') { e.preventDefault(); duplicatePicked(); return }
    if (mod && k === 'c') { copyPicked(); return }
    if (mod && k === 'v') { e.preventDefault(); paste(); return }
    if (mod && !e.altKey && (e.key === '=' || e.key === '+' || e.key === '-')) { e.preventDefault(); zoomSet(e.key === '-' ? z / 1.2 : z * 1.2); return }
    if (e.shiftKey && !mod && e.code === 'Digit1') { e.preventDefault(); setZoomed(null); return }
    if (mod || e.altKey) return
    if ((e.key === 'Backspace' || e.key === 'Delete') && selectedIds.length) { e.preventDefault(); removePicked(); return }
    if (e.key.startsWith('Arrow') && selectedIds.length) {
      e.preventDefault()
      const n = e.shiftKey ? 10 : 1
      nudge(e.key === 'ArrowLeft' ? -n : e.key === 'ArrowRight' ? n : 0, e.key === 'ArrowUp' ? -n : e.key === 'ArrowDown' ? n : 0)
      return
    }
    if (e.key === 'Escape') { if (tool !== 'select') setTool('select'); else select([]); return }
    if (e.code === 'BracketLeft') { e.preventDefault(); setLeft((v) => !v); return }
    if (e.code === 'BracketRight') { e.preventDefault(); setRight((v) => !v); return }
    if (e.shiftKey && (e.code === 'KeyT' || e.code === 'KeyR' || e.code === 'KeyI')) { e.preventDefault(); const p = { KeyT: 'text', KeyR: 'shapes', KeyI: 'inserts' }[e.code]; setPanel((x) => (x === p ? null : p)); return }
    if (e.code === 'KeyS') { e.preventDefault(); setKeysOpen((o) => !o); return }
    const t = TOOLS.find((x) => x.kbd?.toLowerCase() === k)
    if (t) { e.preventDefault(); setTool(t.id) }
  }
  useEffect(() => {
    const onKey = (e) => onKeyRef.current(e)
    const onSheet = (e) => { e.preventDefault(); setKeysOpen((o) => !o) }
    window.addEventListener('keydown', onKey)
    window.addEventListener('kol:show-shortcuts', onSheet)
    return () => { window.removeEventListener('keydown', onKey); window.removeEventListener('kol:show-shortcuts', onSheet) }
  }, [])

  /* THE LEFT RAIL'S HEAD: the project split button and the saved line, as Type's */
  const fileAt = useRef(null)
  const [fileOpen, setFileOpen] = useState(false)
  const header = (
    <RailHeader size="sm"
      title={(
        <span ref={fileAt} className="-my-px -ml-1.5 flex min-w-0 max-w-[calc(100%+0.375rem)]">
          <ButtonSplit variant="kolbox" tone="ghost" menuLabel="Project menu" aria-expanded={fileOpen}
            onClick={() => setFileOpen((o) => !o)} onMenu={() => setFileOpen((o) => !o)}
            className={`min-w-0 [&>button]:px-[5px]! [&>button:first-child]:min-w-0 ${fileOpen ? 'is-open' : ''}`}>
            <span className="truncate">{deck.name}</span>
          </ButtonSplit>
        </span>
      )}
      subtitle={<span role="status" className="flex items-center gap-1">{failed ? 'Not saved' : saved ? <><Icon name="check" size={14} />Saved {ago(saved)}</> : 'Not saved yet'}</span>}
      /* plan 94 2.4 (his ruling), plan 95 3.2: the grid view toggle takes the head's end place, as Figma Slides'; the rail
         hides with [ and View › Left rail, as Figma Slides has no button for it */
      actions={<Tooltip label="Grid view" triggerClassName="mt-1 mr-2 inline-flex"><Button variant="kolbox" iconOnly="grid-two-by-two" aria-label="Grid view" pressed={view === 'grid'} onClick={() => setView((v) => (v === 'grid' ? 'slide' : 'grid'))} iconSize={16} data-head-grid /></Tooltip>} />
  )

  /* THE SLIDES (plan 91 10.1, Figma Slides measured): a section's head (a press folds it, a double press renames it),
     then its slides, each a row 8 in from the rail's edges: the number in a 28 column at the thumbnail's left (the UI
     sans at 13), the thumbnail 188 wide, the row 8 round it; the slide on screen sits on a grey rounded backing (8) */
  const rows = railRows(deck.slides, folded)
  const slidesList = (
    <div className="flex flex-col px-2 pb-4" data-slides>
      {rows.map((r) => (r.kind === 'section'
        ? <NavRow key={`sec-${r.id}`} size="xs" icon={r.folded ? 'chevron-right' : 'chevron-down'} label={r.name} aria-expanded={!r.folded}
            onClick={() => fold(r.id)} onDoubleClick={() => renameSection(r.at)} data-section={r.name} />
        : (
          <div key={r.id} className={`flex items-start rounded-[var(--kol-radius-8)] py-2 pr-2 ${r.at === active ? 'bg-(--kol-oq-40)' : ''} ${drag === r.at ? 'opacity-40' : ''}`} data-slide-row={r.at}
            draggable onDragStart={(e) => { e.dataTransfer.effectAllowed = 'move'; setDrag(r.at) }} onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => { e.preventDefault(); if (drag != null) moveAt(drag, r.at); setDrag(null) }} onDragEnd={() => setDrag(null)}>
            <span className={`w-7 shrink-0 text-center text-[13px] leading-4 font-normal tabular-nums ${r.at === active ? 'text-text' : 'text-(--kol-oq-72)'}`} data-slide-number>{r.at + 1}</span>
            <MediaTile variant="pick" aspect="16/9" aria-label={`Slide ${r.at + 1}`} aria-current={r.at === active || undefined} onClick={() => go(r.at)}
              onContextMenu={(e) => { e.preventDefault(); setCtx({ i: r.at, x: e.clientX, y: e.clientY }) }}
              className="min-w-0 flex-1 p-0!" data-slide-thumb={r.at} preview={<SlideThumb doc={deck.slides[r.at].doc} />} />
          </div>
        )))}
    </div>
  )
  const ctxRows = ctx ? [[
    { label: 'Duplicate slide', run: () => duplicateAt(ctx.i) },
    { label: 'Delete slide', run: () => removeAt(ctx.i), disabled: deck.slides.length < 2 },
  ], [deck.slides[ctx.i]?.section != null
    ? { label: 'Remove section', run: () => setSlides((s) => patchSlide(s, ctx.i, { section: undefined })) }
    : { label: 'Add section', run: () => addSection(ctx.i) }]] : []
  const ctxAnchor = ctx && { getBoundingClientRect: () => ({ left: ctx.x, right: ctx.x, top: ctx.y, bottom: ctx.y, width: 0, height: 0 }), contains: () => false }

  /* THE DOCK (2.2): the Editor's ToolRail, the views in its end group */
  const dock = (
    <ToolRail variant="kolbox" tools={TOOLS} value={tool} onChange={(id) => { setTool(id); setView('slide') }}
      end={<>
        <ToolRailSlot icon="rectangle" label="Slide view" lit={view === 'slide'} onClick={() => setView('slide')} data-view="slide" />
        <ToolRailSlot icon="grid-two-by-two" label="Grid view" lit={view === 'grid'} onClick={() => setView('grid')} data-view="grid" />
      </>} />
  )

  /* the right rail's second row: Design, Animate dimmed (plan 89 2.5 PARKED), the zoom */
  const railRow = <>
    <TabsRow variant="kolbox" size="md" tabs={[{ value: 'design', label: 'Design' }, { value: 'animate', label: 'Animate', disabled: true }]} value="design" className="bg-transparent!" />
    <span className="flex-1" />
    <Dropdown variant="kolbox" tone="grey" ariaLabel="Zoom" value={`${Math.round(z * 100)}%`}
      menu={(m) => <MenuZoom {...m} zoom={z} onZoom={zoomSet} rows={zoomRows} under select />}
      className={`${RAIL_ZOOM_LIT} shrink-0 pl-1!`} />
  </>
  const [exportAt, setExportAt] = useState(null)
  const ed = {
    deck, slide, layers: picked, setSlide, setDoc, patchLayers, pickImage,
    recolor: (from, to) => setDoc(recolorLayers(slide.doc, selectedIds, from, to)),
    recolorAll: (from, to) => setDeck((d) => recolorDeck(d, from, to)),
    setFont: (which, family) => setDeck((d) => setDeckFont(d, which, family)),
    openTemplate: () => setTemplateOpen(true),
  }

  return (
    <div className="h-full overflow-hidden" data-deck-screen>
      <MainMenu menus={menus} />
      <ModalSearchHost mode="deck" shortcuts={sheet} menus={[...mainMenus(menus), { label: 'FXR', groups: [appRows({ mode: 'deck' })] }]} />
      {keysOpen && <WindowShortcuts sections={sheet} onClose={() => setKeysOpen(false)} />}
      {templateOpen && <TemplateWindow ed={ed} onClose={() => setTemplateOpen(false)} />}
      {presentAt != null && <Present deck={deck} start={presentAt} onExit={(i) => { setPresentAt(null); go(i) }} />}
      <MenuFile anchor={fileAt} open={fileOpen} onClose={() => setFileOpen(false)} groups={mainMenus([['File', projectRows]])[0].groups} />
      <Menu variant="kolbox" aria-label="Export" anchor={exportAt} open={!!exportAt} onClose={() => setExportAt(null)} onSelect={(row) => row.run?.()}
        groups={[exports.map(([label, run]) => ({ label, run }))]} />
      <SwitcherTools items={SWITCHER_TOOLS} value={panel} onSelect={(r) => setPanel((p) => (p === r.value ? null : r.value))} />
      <Menu variant="kolbox" aria-label="Slide" anchor={ctxAnchor} open={!!ctx} onClose={() => setCtx(null)} onSelect={(row) => row.run?.()} groups={ctxRows} />
      <input ref={fileField} type="file" accept="image/*" hidden
        onChange={async (e) => { const f = e.target.files?.[0]; e.target.value = ''; if (!f) return; const { src, w, h } = await readImage(f); onPicked.current?.(src, w, h) }} />
      {/* File › Version history…: the versions saveDeck keeps; Restore puts one back, which autosave writes */}
      <VersionsHost fileId={saved ? deck.id : null} onRestore={(v) => set(() => ({ deck: deckOf(v.item), active: 0, selectedIds: [] }))} />
      <EditorShell
        left={left && (
          <RailResize token="kol-kolbox-rail-left" side="left">
            <Rail side="left" aria-label="Slides" header={<>
              {header}
              {/* NEW SLIDE (plan 91 10.1, Figma Slides measured): one outlined control the rail's width less 16 a side, 24
                  high, 16 under the head; New slide opens its window (10.2), the plus at its end adds the current set's
                  blank at once. KOL has no outlined split of two actions: two KOL Buttons in one 1 line. Its label in the full ink,
                  as Figma's (audit 2026-12-03; ghost's is oq-64) */}
              {!panel && (
                <div className="mx-4 mt-4 mb-4 flex h-6 overflow-hidden rounded-[var(--kol-radius-5)] border border-(--kol-kolbox-line)" data-new-slide>
                  <Button variant="kolbox" tone="ghost" iconRight="chevron-down" className="h-full! min-w-0 flex-1 rounded-none! [--kol-btn-ghost-fg:var(--kol-surface-on-primary)]" aria-expanded={newOpen} onClick={() => setNewOpen((o) => !o)}>New slide</Button>
                  <span aria-hidden className="w-px shrink-0 bg-(--kol-kolbox-line)" />
                  <Button variant="kolbox" tone="ghost" iconOnly="plus" aria-label="Add a blank slide" className="h-full! w-6! shrink-0 rounded-none!" onClick={addPlus} data-add-slide />
                </div>
              )}
            </>}>
              {panel ? <RailDeckInserts which={panel} onPlace={(item) => place(item)} /> : slidesList}
            </Rail>
          </RailResize>
        )}
        right={right && (
          <RailResize token="kol-kolbox-rail-right" side="right">
            {/* the slide's name as the rail's title (plan 91 10.1, Figma Slides' "Slide 1"); a double press renames it */}
            <RailTop.Provider value={<RightRailTop row={railRow} preview="Present" onPreview={() => setPresentAt(active)} onExport={(e) => setExportAt(e.currentTarget)} />}>
              <RightRail title={<span onDoubleClick={renameSlide} data-slide-title>{slide.name || `Slide ${active + 1}`}</span>}>
                <DeckSections ed={ed} />
              </RightRail>
            </RailTop.Provider>
          </RailResize>
        )}>
        {/* THE STAGE (plan 91 10.1, Figma Slides measured): a ground darker than the rails; the slide fitted 32 in, its
            corners rounded; under it the notes at the slide's width, then the dock at the bottom centre, 12 over the
            notes and 12 off the bottom. New slide's window stands over its left (10.2) */}
        <div className="relative flex h-full flex-col bg-(--kol-surface-primary)" data-deck-ground>
          <div ref={stageBox} className="relative min-h-0 flex-1" onDragOver={(e) => { if (e.dataTransfer.types.includes('application/x-deck-insert')) e.preventDefault() }} onDrop={onDropInsert}>
            {view === 'slide' ? (
              <div className="absolute inset-0 flex overflow-auto p-8" data-deck-stage onPointerDown={(e) => { if (e.target === e.currentTarget) { endEdit(); select([]) } }}>
                <div className="m-auto shrink-0">
                  <DeckStage doc={slide.doc} fonts={fonts} onChange={setDoc} selectedIds={selectedIds} onSelect={select} z={z} tool={tool}
                    onEditStart={history.begin} onEditEnd={history.end} onAdd={addLayer} onImage={placeImage}
                    editing={editing} onEditing={(id) => (id ? startEdit(id) : endEdit())} />
                </div>
              </div>
            ) : (
              /* THE GRID VIEW: every slide as a tile, a press opens it */
              <div className="absolute inset-0 overflow-auto p-8" data-deck-grid>
                <div className="grid grid-cols-[repeat(auto-fill,minmax(240px,1fr))] gap-6">
                  {deck.slides.map((s, i) => (
                    <MediaTile variant="pick" key={s.id} aspect="16/9" aria-label={`Slide ${i + 1}`} selected={i === active} onClick={() => { go(i); setView('slide') }} data-grid-tile={i}
                      preview={<SlideThumb doc={s.doc} />} name={i + 1} />
                  ))}
                </div>
              </div>
            )}
          </div>
          <NotesBlock width={SLIDE_W * fitZ} value={slide.notes ?? ''} onChange={(t) => setSlide({ notes: t || undefined })} onFocus={history.begin} onBlur={history.end} />
          <div className="flex shrink-0 justify-center py-3" data-toolbar>{dock}</div>
          {newOpen && <WindowNewSlide onPick={pickSlide} onSaveSet={saveSet} onClose={() => setNewOpen(false)} />}
        </div>
      </EditorShell>
    </div>
  )
}
