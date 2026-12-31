/* DECKS, A SCREEN IN FXR (plan 89, 2026-12-03). #/deck opens a new deck, #/deck/<id> an open one. Built as Type's screen
   is (typelab/TypeScreen.jsx), aimed at Figma Slides, on fxr's frame: ChassisEditor; the left rail the slides (2.1: the
   deck's name as the project split button with its menu and the saved line, New slide (a menu of the starter layouts,
   ./layouts.js) and a plus, the slides as numbered thumbnails, sections that fold, a drag to reorder, the slide on
   screen ringed); the canvas the slide fitted at its centre, or every slide as a tile in the grid view, and the dock at
   its foot (2.2: Select, Shape, Text, Image, the slide and grid views); the right rail under RightRailTop with Present,
   Design and Animate (Animate not built: dimmed, plan 89 2.5) and the zoom (2.3, ./DeckSections.jsx); presenter notes
   in a rail under the canvas, its top edge dragged (2.4). The editing is kol-deck's (./DeckStage.jsx), undo is
   ./useDeckHistory.js over `{ deck, active, selectedIds }`. A deck is a library file of kind deck (./deckFiles.js):
   autosaved a second after the last change; a new deck is not a file until its first change, and the address then
   names it. Present (./Present.jsx) and the exports (./exportRows.js) are plan 89 W3's.
   THE FRAME IS KOL's `DeckScreenChrome` (kol-shell): the rails' heads, the slides list with its menu and drag, the stage,
   the notes and the dock. This file keeps the deck, its history, the keys, the menus and the windows, and hands them in.
   fxr's own frame is in `_local/retired/102-fxr-48-to-kol/`. */
import { DeckScreenChrome, DECK_TOOLS } from '@kolkrabbi/kol-shell'
import { useCallback, useEffect, useRef, useState } from 'react'
import { Menu } from '@kolkrabbi/kol-component'
import RightRail, { RailTop } from '../editor/ui/RightRail.jsx'
import { adoptAddress, useSaveOnLeave } from '../editor/tabs/tabs.js'
import { RailResize, useRailResize } from '@kolkrabbi/kol-component'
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
import { mainMenus, ago } from '@kolkrabbi/kol-folio'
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
/* the slide's room on the stage: 32 round it (p-8, Figma Slides' measured margin, plan 91 10.1); the notes and the dock
   sit under the stage's slide area, not over it */
const PAD = 32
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
  const tools = [...DECK_TOOLS.map((x) => [x.label, () => setTool(x.id), x.kbd ?? '', tool === x.id])]
  const menus = [
    ['File', projectRows],
    ['Edit', [['Undo', history.undo, '⌘Z'], ['Redo', history.redo, '⇧⌘Z'], '-', ['Duplicate', selectedIds.length ? duplicatePicked : null, '⌘D'], ['Copy', selectedIds.length ? copyPicked : null, '⌘C'], ['Paste', paste, '⌘V'], ['Delete', selectedIds.length ? removePicked : null, '⌫']]],
    ['View', [['Slide view', () => setView('slide'), '', view === 'slide'], ['Grid view', () => setView('grid'), '', view === 'grid'], '-', ['Left rail', () => setLeft((v) => !v), '[', left], ['Right rail', () => setRight((v) => !v), ']', right]]],
    ['Tools', tools],
  ]
  const sheet = [{
    section: 'Deck',
    items: [...DECK_TOOLS.filter((x) => x.kbd).map((x) => [x.label, x.kbd]), ['Left rail', '['], ['Right rail', ']'], ['Undo', '⌘Z'], ['Redo', '⇧⌘Z'], ['Duplicate', '⌘D'], ['Delete', '⌫']]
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
    const t = DECK_TOOLS.find((x) => x.kbd?.toLowerCase() === k)
    if (t) { e.preventDefault(); setTool(t.id) }
  }
  useEffect(() => {
    const onKey = (e) => onKeyRef.current(e)
    const onSheet = (e) => { e.preventDefault(); setKeysOpen((o) => !o) }
    window.addEventListener('keydown', onKey)
    window.addEventListener('kol:show-shortcuts', onSheet)
    return () => { window.removeEventListener('keydown', onKey); window.removeEventListener('kol:show-shortcuts', onSheet) }
  }, [])

  const fileAt = useRef(null)
  const [fileOpen, setFileOpen] = useState(false)
  const notesResize = useRailResize('kol-kolbox-notes', 'bottom')
  const [exportAt, setExportAt] = useState(null)
  const ed = {
    deck, slide, layers: picked, setSlide, setDoc, patchLayers, pickImage,
    recolor: (from, to) => setDoc(recolorLayers(slide.doc, selectedIds, from, to)),
    recolorAll: (from, to) => setDeck((d) => recolorDeck(d, from, to)),
    setFont: (which, family) => setDeck((d) => setDeckFont(d, which, family)),
    openTemplate: () => setTemplateOpen(true),
  }

  return (
    <DeckScreenChrome
      name={deck.name} onRename={(text) => { const n = text.trim(); if (n) setDeck((d) => ({ ...d, name: n })) }} failed={failed} savedAgo={saved ? ago(saved) : null}
      projectMenuRef={fileAt} projectMenuOpen={fileOpen} onProjectMenu={() => setFileOpen((o) => !o)}
      view={view} onView={setView} left={left} right={right} tool={tool} onTool={setTool}
      panel={panel} onPanel={setPanel} panelContent={<RailDeckInserts which={panel} onPlace={(item) => place(item)} />}
      newSlideOpen={newOpen} onNewSlide={() => setNewOpen((o) => !o)} onAddBlank={addPlus}
      newSlideWindow={<WindowNewSlide onPick={pickSlide} onSaveSet={saveSet} onClose={() => setNewOpen(false)} />}
      slides={deck.slides} rows={railRows(deck.slides, folded)} active={active} onGo={go} onFold={fold} onRenameSection={renameSection}
      onMoveSlide={moveAt} onDuplicateSlide={duplicateAt} onDeleteSlide={removeAt} onAddSection={addSection}
      onRemoveSection={(i) => setSlides((s) => patchSlide(s, i, { section: undefined }))}
      renderThumb={(doc) => <SlideThumb doc={doc} />}
      zoom={z} zoomMenu={(m) => <MenuZoom {...m} zoom={z} onZoom={zoomSet} rows={zoomRows} under select />}
      rightRail={(row) => (
        /* the slide's name as the rail's title (plan 91 10.1, Figma Slides' "Slide 1"); a double press renames it */
        <RailTop.Provider value={<RightRailTop row={row} preview="Present" onPreview={() => setPresentAt(active)} onExport={(e) => setExportAt(e.currentTarget)} />}>
          <RightRail title={<span onDoubleClick={renameSlide} data-slide-title>{slide.name || `Slide ${active + 1}`}</span>}>
            <DeckSections ed={ed} />
          </RightRail>
        </RailTop.Provider>
      )}
      stage={<DeckStage doc={slide.doc} fonts={fonts} onChange={setDoc} selectedIds={selectedIds} onSelect={select} z={z} tool={tool}
        onEditStart={history.begin} onEditEnd={history.end} onAdd={addLayer} onImage={placeImage}
        editing={editing} onEditing={(id) => (id ? startEdit(id) : endEdit())} />}
      stageRef={stageBox}
      stageProps={{ onDragOver: (e) => { if (e.dataTransfer.types.includes('application/x-deck-insert')) e.preventDefault() }, onDrop: onDropInsert }}
      onStageDown={() => { endEdit(); select([]) }}
      notes={slide.notes ?? ''} onNotes={(t) => setSlide({ notes: t || undefined })} onNotesFocus={history.begin} onNotesBlur={history.end}
      notesWidth={SLIDE_W * fitZ} notesHeight="var(--kol-kolbox-notes-h)" notesResize={notesResize}
      wrapLeft={(rail) => <RailResize token="kol-kolbox-rail-left" side="left">{rail}</RailResize>}
      wrapRight={(rail) => <RailResize token="kol-kolbox-rail-right" side="right">{rail}</RailResize>}>
      <MainMenu menus={menus} />
      <ModalSearchHost mode="deck" shortcuts={sheet} menus={[...mainMenus(menus), { label: 'FXR', groups: [appRows({ mode: 'deck' })] }]} />
      {keysOpen && <WindowShortcuts sections={sheet} onClose={() => setKeysOpen(false)} />}
      {templateOpen && <TemplateWindow ed={ed} onClose={() => setTemplateOpen(false)} />}
      {presentAt != null && <Present deck={deck} start={presentAt} onExit={(i) => { setPresentAt(null); go(i) }} />}
      <MenuFile anchor={fileAt} open={fileOpen} onClose={() => setFileOpen(false)} groups={mainMenus([['File', projectRows]])[0].groups} />
      <Menu aria-label="Export" anchor={exportAt} open={!!exportAt} onClose={() => setExportAt(null)} onSelect={(row) => row.run?.()}
        groups={[exports.map(([label, run]) => ({ label, run }))]} />
      <input ref={fileField} type="file" accept="image/*" hidden
        onChange={async (e) => { const f = e.target.files?.[0]; e.target.value = ''; if (!f) return; const { src, w, h } = await readImage(f); onPicked.current?.(src, w, h) }} />
      {/* File › Version history…: the versions saveDeck keeps; Restore puts one back, which autosave writes */}
      <VersionsHost fileId={saved ? deck.id : null} onRestore={(v) => set(() => ({ deck: deckOf(v.item), active: 0, selectedIds: [] }))} />
    </DeckScreenChrome>
  )
}
