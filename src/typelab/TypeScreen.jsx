/* THE TYPE LAB, A SCREEN IN FXR (plan 68 2.1, 2026-11-28). The foundry's type lab (kol-foundry tools/kol-typelab), its
   engine and canvas copied into src/typelab/ (1.1), laid out again on the Editor's frame as Write was (plans 65, 66): its
   Workspace's own frame, laid out for a frame fxr does not draw, stayed behind. #/type opens a new project, #/type/<id> an open one.
   The frame: ChassisEditor; the left rail the Editor's (the project's name as a ghost split button with its menu, the
   saved line, the rail's toggle; Letters and Glyphs as Pages and Layers are); the right rail under the Editor's own
   RightRailTop with Design and Animate as the second row's tabs and the zoom with the Editor's MenuZoom; the stage the
   Editor's canvas ground, nothing over it, the tools in the Editor's dock at its foot (ToolRail, as ToolDockEditor feeds it).
   ONE CANVAS AT TWO DEPTHS (plan 70): the string, and inside a letter (a double-click on it, or its row in the left rail;
   Escape or a click on the ground goes back out, as the Editor leaves a path edit). Inside a letter a point tool (Node,
   Pen, Add point, Rectangle, Ellipse) turns on the points canvas. Animate opens the timeline under the canvas; Code is a
   panel at the canvas's right edge. The state below is the lab's Workspace's, carried over.
   A project is a library file of kind type (plan 68 3.1, typeFiles.js): autosaved a second after the last change, with
   versions, on Home and in the account as any file.
   THE FRAME IS KOL's `TypeScreenChrome` (kol-component 0.424.0): the rails, the tabs, the ruler,
   the timeline's place. This file keeps the project, the engines, the keys, the menus and every window, and hands them
   in. fxr's own frame is in `_local/retired/102-fxr-48-to-kol/`. */
import { Transport } from '@kolkrabbi/kol-shell'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { adoptAddress, useSaveOnLeave } from '../editor/tabs/tabs.js'
import { Output, OverlayCaret, toast, ToolSplit, TypeScreenChrome, useRailResize } from '@kolkrabbi/kol-component'
import { TOOLS, toolForKey } from './tools.js'
import TypeDock from './TypeDock.jsx'
import LayersPanel, { addLayer } from './LayersPanel.jsx'
import { folderOf, placeOf, usePlaces } from '../editor/files/places.js'
import { RightRailTop } from '../editor/ui/RightRail.jsx'
import MenuZoom from '../editor/ui/MenuZoom.jsx'
import MenuFile from '../editor/ui/MenuFile.jsx'
import { appRows } from '../editor/ui/MenuMain.jsx'
import { useMainMenu } from '../editor/app/chrome.js'
import { askConfirm, askPrompt } from '../editor/ui/ask.js'
import { mainMenus, ago } from '@kolkrabbi/kol-folio'
import { PARAMS, defaults, clampParam, randomParams } from './params.js'
import { buildGlyph, canDraw, letterNib, emptyGlyph, uniteNib, glyphName, letterKind, centreLine, strokesOf, spaceAdvance } from './engine/index.js'
import { uniteContours } from './unite.js'
import { layoutText, findItem, paramsFor, caretAt } from './layout.js'
import { splineOverride, outlineOverride, nibAt, setKnotNibs, setKnotProp, applyNamedNib, detachNamedNib } from './edit.js'
import { stringToSVG, downloadSVG } from './exportSvg.js'
import { clipOf } from './clip.js'
import WindowClip from '../editor/shell/export/WindowClip.jsx'
import { recipeFor } from './recipe.js'
import { writeGlyphsText } from './glyphsFile.js'
import { pairsAt, setKern } from './kern.js'
import { key as nodeKey, rounded } from './glyph.js'
import { newMotion, paramsAt, setKey } from './motion.js'
import { newProject, drawnOverrides, LAYERS, fontGlyphs, addGlyphs, FONT_TAB, tabsOf, setTabText, selectTab, openTab, closeTab, moveTab } from './project.js'
import { countFiles, findFile, findSample, findSketch, listSketches, projectOf, saveProject, saveSketch } from './typeFiles.js'
import { VersionsHost, openVersions } from '../editor/files/Autosave.jsx'
import CodeEditor from './views/CodeEditor.jsx'
import Editor from './views/Editor.jsx'
import Proof, { PROOF_TEXT } from './views/Proof.jsx'
import RailSections, { ProofSections } from './RailSections.jsx'
import { EditBar, FontBar, narrow } from './LeftBar.jsx'
import FontView from './views/FontView.jsx'
import FontWindow from './FontWindow.jsx'
import { layersOf, stateOf, duplicateLayer, activateLayer, removeLayer, renameLayer, toggleGhost, ghostsOf, transformContours, transformStrokes, alignContours } from './letterState.js'
import ModalSearchHost from '../editor/search/ModalSearchHost.jsx'
import WindowShortcuts from '../editor/shell/windows/WindowShortcuts.jsx'
import { createTuneStore } from '../tune/tune.js'
import TunePopover from './TunePopover.jsx'
import GenerateLetter from './GenerateLetter.jsx'
import InkBar from './InkBar.jsx'
import { DEFAULT_NIB, expandInk, inkedPaths, inkOn, isInked, pathsOf, toMixed } from './ink.js'
import { resultOf } from '../tune/tune.js'
import { letterForm, tunedContours } from './tuneLetter.js'

/* THE TUNE MODE ON A LETTER (plan 72 3.2): the screen's own visit of src/tune/'s mode, fed by Type as the Editor feeds a
   layer's (./tuneLetter.js). `owner` is the letter */
const tune = createTuneStore()

/* the tools and their keys, the dock's six groups (plan 91 12.16): tools.js; the dock: TypeDock.jsx */
/* Code's key: the lab's 3 (it was Code's view key; nothing else wants it now) */
const CODE_KEY = '3'
const PROOF_TAB = 'proof'
/* the canvas's 7 layers and the rulers (the lab's LAYER_LIST, word for word): the zoom menu's show and hide rows (plan 68 2.3) */
const LAYER_LIST = [['rulers', 'Rulers', '⇧R'], ['grid', 'Grid', 'G'], ['metrics', 'Metrics', 'M'], ['fill', 'Fill'], ['outline', 'Outline'], ['skeleton', 'Skeleton'], ['sections', 'Cross-sections'], ['handles', 'Handles']]


/* the project on the address: #/type/<id>, a file of kind type or one of the Library's samples (ship:type:<slug>). A
   sample, the bare #/type and an unknown id open a project that is not a file yet: its first change makes it one (a
   sample's under its own name) and the address names it, as a new document in Write is made on its first save */
const idOf = () => { const m = /^#\/type\/([^/?]+)/.exec(window.location.hash); return m ? decodeURIComponent(m[1]) : null }
const freshId = () => `t-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`
let PENDING = null
function openProject() {
  const id = idOf()
  const file = id && findFile(id)
  if (file) return { project: projectOf(file), stored: true }
  /* a sketch (plan 109 5.5) opens a new file with the Generate window on it; the window stays on that file while the
     first save re-addresses the screen (PENDING) */
  const sketch = id && findSketch(id)
  if (sketch) { const project = newProject(`Untitled ${countFiles() + 1}`, { id: freshId(), blank: true }); PENDING = { id: project.id, sketch: sketch.sketch }; return { project, stored: false, sketch: sketch.sketch } }
  const sample = id && findSample(id)
  if (sample) return { project: { ...structuredClone(sample), id: freshId(), created: Date.now(), updated: Date.now() }, stored: false }
  return { project: newProject(`Untitled ${countFiles() + 1}`, { id: freshId(), blank: true }), stored: false }
}
/* the address names the file, and its tab is added or lit (plan 77 10.1) with the screen kept mounted */
const here = (id) => { window.history.replaceState(window.history.state, '', `${window.location.pathname}${window.location.search}#/type/${encodeURIComponent(id)}`); adoptAddress() }

/* the canvas's 7 layers are this viewer's, not the project's: kept in this browser, with the construction's opacity
   beside them (plan 73 5.2: `construction`, 0 to 100). Fill starts off: the live letter is an outline among filled ones */
const LAYERS_KEY = 'kol-typelab-layers'
const readLayers = () => { try { return { ...LAYERS, fill: false, rulers: true, construction: 100, ...JSON.parse(localStorage.getItem(LAYERS_KEY) ?? '{}') } } catch { return { ...LAYERS, fill: false, rulers: true, construction: 100 } } }

/* the screen's menus under the wave mark (MenuMain), as Write publishes its own */
function MainMenu({ menus }) {
  useMainMenu({ menus: mainMenus(menus), app: appRows({ mode: 'type' }) })
  return null
}

/* THE RULER (2.1): the Editor's own (CanvasRuler, both bars) over a view that has measures, in font units: its frame is
   an em (1000 units) wide from the letter's origin, its zero on the baseline. `font` { z, x, y } is the view's
   transform. The view sits inside the bars (18, CanvasView's RULER), so nothing it draws runs under them. Decided for
   review: the zero on the origin and the baseline, as Glyphs measures */
const RULER = 18 /* KOL's TypeScreenChrome draws the ruler (TypeRuler); the view's fit reads its bars here */
/* the info boxes' foot above the canvas's bottom: 8 over the dock, which is 48 high and 12 off the foot (plan 91 12.10) */
const INFO_BOTTOM = 68

export default function TypeScreen() {
  const [opened] = useState(openProject)
  const [project, setProject] = useState(opened.project)
  const update = useCallback((fn) => setProject((p) => ({ ...fn(p), updated: Date.now() })), [])
  const [layers, setLayersState] = useState(readLayers)
  const setLayers = useCallback((fn) => setLayersState((l) => { const next = fn(l); try { localStorage.setItem(LAYERS_KEY, JSON.stringify(next)) } catch { /* storage blocked: the session keeps it */ } return next }), [])
  /* AUTOSAVE (3.1): a second after the last change the project is written to its file (made on the first save, the
     address then naming it), as Write's autosave; ⌘S writes at once. `clean` is the project as last stored */
  const clean = useRef(opened.stored ? opened.project : null)
  const [saved, setSaved] = useState(opened.stored ? project.updated ?? Date.now() : null)
  usePlaces()
  const [failed, setFailed] = useState(false)
  const saveNow = useCallback(async (p) => {
    if (p === clean.current) return
    const first = !findFile(p.id)
    clean.current = p
    try { await saveProject(p); setFailed(false); setSaved(Date.now()); if (first || idOf() !== p.id) here(p.id) } catch { setFailed(true) }
  }, [])
  useEffect(() => {
    if (project === clean.current || (!opened.stored && project === opened.project)) return undefined
    const t = setTimeout(() => saveNow(project), 1000)
    return () => clearTimeout(t)
  }, [project, saveNow, opened])
  /* a move to another tab writes it first (plan 77 10.1) */
  useSaveOnLeave(project !== clean.current && !(!opened.stored && project === opened.project), () => saveNow(project))
  const [, tick] = useState(0)
  useEffect(() => { const t = setInterval(() => tick((n) => n + 1), 30000); return () => clearInterval(t) }, [])
  /* A FONT READ IN SAYS WHAT IT LEFT OUT (plan 77 W1: the glyphs with no character or no outline went silently), once:
     the project then keeps that it was told */
  useEffect(() => {
    const n = project.source?.skipped
    if (!n || project.source.told) return
    toast({ message: `${n} of ${project.source.glyphs} glyphs left out: they have no character or no outline` })
    update((p) => ({ ...p, source: { ...p.source, told: true } }))
  }, [project.source, update])
  /* another project from the menu (New project…, Duplicate): the one on screen is written first, the new one at once */
  const switchTo = (p) => { if (project !== clean.current && (opened.stored || project !== opened.project)) saveNow(project); setProject(p); saveNow(p) }

  const { text, locks, overrides: storedOverrides, focus } = project
  /* EFFECTS (plan 107 7.2): a tuned letter whose Tune eye is off draws as it was before Tune; the result stays kept */
  const overrides = useMemo(() => {
    const o = storedOverrides || {}
    const shown = Object.values(o).some((v) => v?.tune && v.tuneOff)
      ? Object.fromEntries(Object.entries(o).flatMap(([k, v]) => (v?.tune && v.tuneOff ? (v.prev ? [[k, v.prev]] : []) : [[k, v]])))
      : o
    return drawnOverrides(project, shown)
  }, [storedOverrides, project.blank, project.glyphs]) // eslint-disable-line react-hooks/exhaustive-deps
  /* THE TABS (plan 91 12.14): the Font tab, the overview, then the edit tabs, each a string (project.js) */
  const { tabs, tab } = tabsOf(project)
  const inFont = tab === FONT_TAB
  /* THE PROOF (plan 105 2.6, views/Proof.jsx): a tab beside Font, the whole font as it reads. It stands in the Font tab's
     place, so every key and tool is as still as there; any other tab, or its cross, leaves it */
  const [proofOn, setProofOn] = useState(false), [proofTab, setProofTab] = useState(true)
  const proof = proofOn && inFont
  const openProof = () => { setPropTab('design'); setFontSel(null); setProofTab(true); setProofOn(true); update((p) => selectTab(p, FONT_TAB)) }
  const toTab = (v) => { if (v === PROOF_TAB) return openProof(); setProofOn(false); update((p) => selectTab(p, v)) }
  /* the letters' own values (plan 87 3.2): side-bearings and any Shape value a letter holds apart from the font's */
  const own = useMemo(() => project.own || {}, [project.own])
  const kern = useMemo(() => project.kern || {}, [project.kern])
  /* a project saved before a parameter existed reads that parameter's default (plan 71 2.1: the nib's numbers); the
     project itself is not rewritten */
  const baseParams = useMemo(() => ({ ...defaults(), ...project.params }), [project.params])
  const motion = project.motion || newMotion()
  const set = useCallback((k) => (v) => update((p) => ({ ...p, [k]: typeof v === 'function' ? v(p[k]) : v })), [update])
  const setText = (v) => update((p) => setTabText(p, typeof v === 'function' ? v(p.text) : v))
  const setParams = set('params'), setLocks = set('locks'), setOverrides = set('overrides'), setFocus = set('focus'), setMotion = set('motion')

  /* ONE STAGE (plan 91 12.14, audit 2026-12-03): every tab but Font draws the edit view (views/Editor.jsx), whatever the
     tool, Knot and Animate included; the string's old canvas and its mono card are retired.
     Code's panel beside the canvas (plan 70 1.4) */
  const [codeOn, setCodeOn] = useState(false)
  const [left, setLeft] = useState(true)
  const [right, setRight] = useState(true)
  const [tool, setTool] = useState(text ? 'select' : 'type')
  const [caret, setCaret] = useState(text.length)
  /* the caret shows once the Text tool is placed in the string by a press (plan 91 12.14): only then do letters type */
  const [caretOn, setCaretOn] = useState(false)
  const [propTab, setPropTab] = useState('design')
  const [zoom, setZoom] = useState(1)
  const [font, setFont] = useState(null)
  const [fitKey, setFitKey] = useState(0)
  const [zoomTo, setZoomTo] = useState(null)
  /* SPACE HELD (plan 73 5.2, Glyphs' preview): in Design the letters alone, filled, until the key is let go */
  const [held, setHeld] = useState(false)
  const pressed = useRef(false), heldRef = useRef(false)
  heldRef.current = held
  useEffect(() => {
    const down = () => { pressed.current = true }, up = () => { pressed.current = false }
    const keyUp = (e) => { if (e.key === ' ' && heldRef.current) { e.preventDefault(); setHeld(false) } }
    const lost = () => setHeld(false)
    window.addEventListener('pointerdown', down, true)
    window.addEventListener('pointerup', up, true)
    window.addEventListener('pointercancel', up, true)
    window.addEventListener('keyup', keyUp)
    window.addEventListener('blur', lost)
    return () => {
      window.removeEventListener('pointerdown', down, true); window.removeEventListener('pointerup', up, true); window.removeEventListener('pointercancel', up, true)
      window.removeEventListener('keyup', keyUp); window.removeEventListener('blur', lost)
    }
  }, [])

  /* MOTION: the clock (0 to 1 of the duration); in Animate (plan 70 1.3) the canvas draws with the parameters at t */
  const [t, setT] = useState(0)
  const [playing, setPlaying] = useState(false)
  const inMotion = propTab === 'animate'
  const params = useMemo(() => (inMotion ? paramsAt(baseParams, motion, t) : baseParams), [inMotion, baseParams, motion, t])
  const clock = useRef({ last: 0 })
  useEffect(() => {
    if (!playing || !inMotion) return undefined
    let raf
    clock.current.last = performance.now()
    const step = (now) => {
      const dt = (now - clock.current.last) / 1000 / motion.duration
      clock.current.last = now
      setT((v) => {
        const n = v + dt
        if (n < 1) return n
        if (motion.loop) return n % 1
        setPlaying(false)
        return 1
      })
      raf = requestAnimationFrame(step)
    }
    raf = requestAnimationFrame(step)
    return () => cancelAnimationFrame(raf)
  }, [playing, inMotion, motion.duration, motion.loop])
  const widest = useMemo(() => (inMotion && motion.tracks.length
    ? Math.round(Math.max(...Array.from({ length: 17 }, (_, i) => Math.max(...layoutText(text, paramsAt(baseParams, motion, i / 16), locks, overrides, own, kern).lines.map((l) => l.width)))))
    : undefined), [inMotion, motion, baseParams, text, locks, overrides, own, kern])
  const keyed = (k) => motion.tracks.some((x) => x.id === k)
  const keyParam = (k, v = params[k]) => setMotion((m) => setKey(m || newMotion(), k, PARAMS[k].label, Math.round(t * 1000) / 1000, v))

  /* the string and the letter in work */
  const layout = useMemo(() => layoutText(text, params, locks, overrides, own, kern), [text, params, locks, overrides, own, kern])
  const glyphOf = (ch) => (ch && (canDraw(ch) || overrides[ch]) ? buildGlyph(ch, paramsFor(ch, params, locks, own), overrides[ch]) : null)

  /* INTO a letter and back OUT to the string (plan 70 1.2). Plan 83: the letter is gone into where it stands in its word,
     at the string's own zoom and place, the word drawn round it (`inPlace`), `all` with its paths selected; back out the
     letter stays picked */
  const [inPlace, setInPlace] = useState(null)
  /* the Font tab's selected cell (the left bar's foot and the right rail read it) */
  const [fontSel, setFontSel] = useState(null)
  /* WHAT THE RIGHT RAIL AND THE INFO BOXES DESCRIBE (plan 91 12.10, 12.13, audit 2026-12-03): the selected cell in the Font
     tab, the live glyph in an edit tab, else nothing */
  const liveCh = inFont ? fontSel : inPlace?.ch === focus ? focus : null
  /* OUT OF THE LETTER (plan 109 1.1, 1.2): a press on the ground or Esc with nothing picked, or the Text tool, shows the
     string as plain text and no letter is in work; a press on a letter or a point tool goes back in */
  const [out, setOut] = useState(false)
  const target = out || tool === 'type' ? null : liveCh
  /* ONE EDIT VIEW (plan 91 12.14): a glyph is always made live where it stands in its tab's string, the string drawn round
     it; never alone in another view. From the letter already live the view keeps its zoom and moves to the new one;
     from the string canvas it opens at the string's own place; else the string is fitted to the stage (`fitWord`) */
  const stageRef = useRef(null)
  /* THE SECOND VIEW (Glyphs' lower view): the tab's string plain, black on white, in a strip at the stage's foot, in
     Design. The eye at the canvas's foot shows and hides it; its height is dragged on its top edge and kept in this browser
     by KOL's resize, on KOL's sizes for a block under a stage (the Deck's notes have the same). `liveInk` is the live letter
     while a drag is not committed (Editor.jsx `onLive`) */
  const [previewOn, setPreviewOn] = useState(false)
  const [liveInk, setLiveInk] = useState(null)
  const previewSize = useRailResize('kol-kolbox-notes', 'bottom')
  const strip = previewOn && !inMotion
  const stripH = () => previewSize.ref.current?.offsetHeight ?? 0
  const fitWord = (it) => {
    const r = stageRef.current?.getBoundingClientRect()
    if (!r) return null
    const w = r.width - RULER, h = r.height - RULER - stripH()
    const line = layout.lines.find((l) => l.items.includes(it)) ?? layout.lines[0]
    const em = baseParams.ascender - baseParams.descender
    /* ascender to descender in the height left above the info boxes and the advance's dimension (INFO_BOTTOM, the
       boxes' 60 and 48 more), 24 under the tabs; the line 48 in from either side */
    const z = Math.min((h - INFO_BOTTOM - 108 - 24) / em, (w - 96) / Math.max(line.width, 1))
    return { z, x: (w - line.width * z) / 2 + it.x * z, y: 24 + baseParams.ascender * z }
  }
  /* the live glyph is always fully on screen (audit 2026-12-03, 12.12): kept where the view put it when it is, else the
     view pans to centre it at the same zoom, else the string is fitted */
  const inView = (at, it) => {
    const r = stageRef.current?.getBoundingClientRect()
    if (!r || !at) return at
    const w = r.width - RULER, h = r.height - RULER - stripH() - INFO_BOTTOM - 108
    const gw = (it.advance ?? 0) * at.z, top = at.y - baseParams.ascender * at.z, bottom = at.y - baseParams.descender * at.z
    if (at.x >= 0 && at.x + gw <= w && top >= 0 && bottom <= h) return at
    if (gw <= w && bottom - top <= h) return { ...at, x: (w - gw) / 2, y: at.y + (h - (bottom - top)) / 2 - top }
    return fitWord(it)
  }
  const goIn = (ch, opts = {}) => {
    if (!ch) return
    const items = layout.lines.flatMap((l) => l.items)
    const it = opts.i != null ? findItem(layout, opts.i) : items.find((x) => x.kind === 'glyph' && x.ch === ch)
    const cur = inPlace && font ? findItem(layout, inPlace.i) : null
    const at = !it ? null
      : cur ? inView({ z: font.z, x: font.x + (it.x - cur.x) * font.z, y: font.y - (it.y - cur.y) * font.z }, it)
        : fitWord(it)
    setInPlace(it && at ? { i: it.i, ch, fitKey, ...at } : null)
    setFocus(ch)
    setOut(false)
    const g = opts.all ? glyphOf(ch) : null
    setEdSel(g ? g.contours.flatMap((c, ci) => c.map((_, ni) => nodeKey(ci, ni))) : [])
    setZoomTo(null)
    /* a letter the engine has no centre line for opens empty with the pen, to be drawn (plan 87 1.2) */
    if (((!canDraw(ch) && !overrides[ch]) || (overrides[ch]?.blank && !overrides[ch].contours.length)) && tool !== 'type') setTool('pen')
  }
  /* a glyph made live after the string changes (a tab opened, a glyph put in from the rail): by its index, once the
     layout holds it */
  const goInRef = useRef(goIn)
  goInRef.current = goIn
  const [pendingLive, setPendingLive] = useState(null)
  useEffect(() => {
    if (pendingLive == null) return
    setPendingLive(null)
    const first = layout.lines.flatMap((l) => l.items).find((x) => x.kind === 'glyph' || x.kind === 'box')
    const at = pendingLive === 'first' ? null : findItem(layout, pendingLive)
    const it = at && at.kind !== 'space' ? at : first
    if (it) goInRef.current(it.ch, { i: it.i })
    else { setTool('type'); setCaret(text.length); setCaretOn(true) }
  }, [pendingLive, layout, text.length])
  /* a tab selected: its first glyph live (a new, empty tab: the Text tool with its caret, to type) */
  const tabSeen = useRef(null)
  useEffect(() => {
    if (inFont || tabSeen.current === tab) return
    tabSeen.current = tab
    setCaret(text.length); setCaretOn(false); setInPlace(null); setEdSel([])
    setPendingLive('first')
  }, [tab, inFont, text.length])

  /* the glyph a tool or a command acts on: the live one (none in the Font tab or an empty tab) */
  const ensureTarget = () => (inFont ? null : liveCh)
  /* KNOT keeps a spline override and picks knots on the edit view's centre line (the right rail's Knot section sets
     their nibs); NODE edits the letter's live line, a stroke letter's centre line or an outline's points, and freezes
     nothing (plan 91 12.6). Every tool stays in the edit view (audit 2026-12-03: K swapped to the string's canvas) */
  const pickTool = async (id) => {
    /* the tools are design tools: one picked in Animate goes back to Design, where the dock is (plan 71 1.1) */
    if (inMotion) setPropTab('design')
    /* Text (plan 91 12.14): the tool only; the view stays, and the caret shows when a press places it in the string (in
       an empty tab at once) */
    if (id === 'type') { setTool('type'); setCaret(text.length); setCaretOn(true); setEdSel([]); return }
    if (id === 'select') { setTool('select'); setCaretOn(false); return }
    setOut(false)
    const ch = ensureTarget()
    if (!ch) return
    /* INK (plan 108 3.1): the letter becomes one of paths and shapes, and the paths picked take Ink */
    if (id === 'ink') inkPicked(ch, edSel, true)
    setTool(id)
  }
  /* Reset to spline and Reset to generated are one undo step each (plan 77 W1), as History's Generated is */
  const resetTo = (ch, kind) => {
    setHist((h) => ({ ...h, [ch]: { past: [...(h[ch]?.past || []), overrides[ch] ?? null], future: [] } }))
    setOverrides((o) => {
      const rest = { ...o }
      if (kind === 'spline' && o[ch]?.prev) rest[ch] = o[ch].prev
      else delete rest[ch]
      return rest
    })
    setTool('select')
  }
  /* EVERY EDIT of the letter in work from the rail's Knot section comes through here, and each is an undo step */
  /* Ink on the paths `sel` touches (plan 108 3.1), the letter made mixed first; one undo step, and none when nothing changes */
  const inkPicked = (ch, sel, convert) => {
    const ov = overrides[ch]
    if (!convert && !ov?.mixed) return
    const g = glyphOf(ch) ?? emptyGlyph(paramsFor(ch, params, locks, own))
    const mixed = toMixed(ov, g, paramsFor(ch, params, locks, own))
    const ss = pathsOf(mixed, sel).filter((s) => !isInked(mixed, s))
    const next = ss.length ? inkOn(mixed, ss) : mixed
    if (next === ov) return
    setHist((h) => ({ ...h, [ch]: { past: [...(h[ch]?.past || []), project.overrides?.[ch] ?? null], future: [] } }))
    setOverrides((o) => ({ ...o, [ch]: next }))
  }
  const editOv = (fn) => {
    if (!target) return
    pushHist()
    setOverrides((o) => ({ ...o, [target]: fn(o[target]) }))
  }
  const toggleLayer = (k) => setLayers((l) => ({ ...l, [k]: !l[k] }))

  /* PARAMETERS (the right rail's sections, 2.2): in Motion a keyed parameter writes a key at the playhead */
  const setParam = (k, v) => (inMotion && keyed(k) ? keyParam(k, clampParam(k, v)) : setParams((p) => ({ ...p, [k]: clampParam(k, v) })))
  /* the nib's numbers roll only while the nib is on (plan 77 W1, params.js randomParams) */
  const randomise = () => setParams((p) => randomParams(p, paramLocks))
  const resetParams = () => setParams(defaults())
  /* a row's lock (plan 68 2.2): a locked parameter keeps its value on Randomise; kept in the project as `paramLocks` */
  const paramLocks = project.paramLocks || {}
  const toggleParamLock = (k) => update((p) => { const rest = { ...(p.paramLocks || {}) }; if (rest[k]) delete rest[k]; else rest[k] = true; return { ...p, paramLocks: rest } })
  const lockOn = !!(target && locks[target])
  const toggleLock = (on) => target && setLocks((l) => { const rest = { ...l }; delete rest[target]; return on ? { ...rest, [target]: { ...params } } : rest })

  /* THE EDITOR VIEW (plan 91 12.6): the letter's live line. A stroke letter is edited on its centre line (its knots as
     points with handles, the pen's sweep drawn under it); an outline letter on its outline. No edit freezes anything:
     a commit writes the same kind back, a stroke letter's as its centre line (a 'spline' override), one undo step */
  const [edSel, setEdSel] = useState([])
  /* with the Ink tool a bare path picked takes Ink at once (plan 108 3.1) */
  useEffect(() => { if (tool === 'ink' && target && !inFont && edSel.length) inkPicked(target, edSel, false) }, [tool, edSel]) // eslint-disable-line react-hooks/exhaustive-deps
  /* the path the pen is drawing, not yet in the letter: the rail counts it (plan 91 12.15) */
  const [edPen, setEdPen] = useState(null)
  const [hist, setHist] = useState({})
  /* the glyph the edit view draws: the live one, none in a tab with no glyph yet; drawn with the parameters as they
     stand, at the playhead in Animate */
  const edCh = inFont ? focus : liveCh ?? ''
  const edOv = overrides[edCh]
  const edGlyph = useMemo(() => {
    const p = paramsFor(edCh, params, locks, own)
    const g = buildGlyph(edCh, p, edOv) ?? emptyGlyph(p)
    const kind = letterKind(edCh, edOv)
    return { kind, glyph: g, p, contours: kind === 'stroke' ? centreLine(g, p) : rounded(g.contours), advance: g.advance }
  }, [edOv, edCh, params, locks, own])
  /* the ink under the line while it is dragged: a stroke letter's sweep from the line as it stands, moved back by any
     change in its place (the engine sets the ink on the side-bearing) */
  const edInk = useCallback((contours) => {
    const { glyph, p } = edGlyph
    const g = buildGlyph(edCh, p, { kind: 'spline', strokes: strokesOf(contours, glyph, p), ...(edOv?.mixed && { mixed: true, inkOff: edOv.inkOff }) })
    return { d: g?.d ?? '', dx: glyph.skeletonShift - (g?.skeletonShift ?? glyph.skeletonShift) }
  }, [edGlyph, edCh, edOv?.mixed, edOv?.inkOff])
  const edCommit = (value) => {
    if (!edCh) return
    const { kind, glyph, p } = edGlyph
    /* a stroke letter's side-bearing dragged is its own side-bearing; the ink stays where the engine sets it */
    if (kind === 'stroke' && value.bearing) {
      const by = Math.round(value.advance - glyph.advance)
      setOwnOf(focus, value.bearing === 'lsb' ? { sbL: glyph.lsb + by } : { sbR: glyph.rsb + by })
      return
    }
    setHist((h) => ({ ...h, [focus]: { past: [...(h[focus]?.past || []), edOv ?? null], future: [] } }))
    if (kind === 'stroke') setOverrides((o) => ({ ...o, [focus]: { ...(o[focus]?.mixed && { mixed: true, inkOff: o[focus].inkOff, prev: o[focus].prev ?? null }), kind: 'spline', strokes: strokesOf(value.contours, glyph, p), shift: glyph.skeletonShift, advance: glyph.advance } }))
    else setOverrides((o) => ({ ...o, [focus]: { kind: 'outline', contours: value.contours, advance: value.advance, prev: o[focus]?.kind === 'outline' ? o[focus].prev ?? null : o[focus] ?? null } }))
  }
  /* undo and redo step the letter in work's history: inside a letter the letter, on the string the one picked there
     (plan 71 2.2: a nib dragged on the string's letter is undone there) */
  const hk = target ?? focus
  const hOv = overrides[hk]
  const edRestore = (ov) => setOverrides((o) => { const rest = { ...o }; if (ov) rest[hk] = ov; else delete rest[hk]; return rest })
  const [batch, setBatch] = useState(null)
  /* A LAYER REMOVED (audit 2026-12-03, 12.2): what the letter's layers, drawing and own values were, undone by the next
     undo while no other step of that letter came after it */
  const [removed, setRemoved] = useState(null)
  const removedLive = !!removed && removed.ch === hk && (hist[hk]?.past.length || 0) === removed.len
  const putBack = (o, k, v) => { const all = { ...(o || {}) }; if (v === undefined || v === null) delete all[k]; else all[k] = v; return all }
  const batchLive = !!batch && batch.chs.every((ch) => hist[ch]?.past.length === batch.at[ch])
  const [redoBatch, setRedoBatch] = useState(null)
  const redoLive = !!redoBatch && redoBatch.chs.every((ch) => hist[ch]?.future.length === redoBatch.at[ch])
  const edUndo = () => {
    if (removedLive) {
      const r = removed
      update((p) => ({ ...p, layers: putBack(p.layers, r.ch, r.layers), overrides: putBack(p.overrides, r.ch, r.ov), own: putBack(p.own, r.ch, r.own) }))
      setRemoved(null); setEdSel([])
      return
    }
    if (batchLive) {
      setOverrides((o) => { const rest = { ...o }; batch.chs.forEach((ch) => { const ov = hist[ch].past.at(-1); if (ov) rest[ch] = ov; else delete rest[ch] }); return rest })
      setHist((x) => ({ ...x, ...Object.fromEntries(batch.chs.map((ch) => [ch, { past: x[ch].past.slice(0, -1), future: [storedOverrides?.[ch] ?? null, ...x[ch].future] }])) }))
      /* and one redo brings the lot back (plan 109 5.3) */
      setRedoBatch({ chs: batch.chs, at: Object.fromEntries(batch.chs.map((ch) => [ch, (hist[ch]?.future.length || 0) + 1])) })
      setBatch(null); setEdSel([])
      return
    }
    const h = hist[hk]
    if (!h?.past.length) return
    edRestore(h.past[h.past.length - 1]); setEdSel([])
    setHist((x) => ({ ...x, [hk]: { past: h.past.slice(0, -1), future: [hOv ?? null, ...h.future] } }))
  }
  const edRedo = () => {
    if (redoLive) {
      const rb = redoBatch
      setOverrides((o) => { const rest = { ...o }; rb.chs.forEach((ch) => { const ov = hist[ch].future[0]; if (ov) rest[ch] = ov; else delete rest[ch] }); return rest })
      setHist((x) => ({ ...x, ...Object.fromEntries(rb.chs.map((ch) => [ch, { past: [...x[ch].past, storedOverrides?.[ch] ?? null], future: x[ch].future.slice(1) }])) }))
      setBatch({ chs: rb.chs, at: Object.fromEntries(rb.chs.map((ch) => [ch, (hist[ch]?.past.length || 0) + 1])) })
      setRedoBatch(null); setEdSel([])
      return
    }
    const h = hist[hk]
    if (!h?.future.length) return
    edRestore(h.future[0]); setEdSel([])
    setHist((x) => ({ ...x, [hk]: { past: [...h.past, hOv ?? null], future: h.future.slice(1) } }))
  }
  /* one step for one gesture (a nib's drag): the letter as it was before it */
  const pushHist = () => setHist((h) => ({ ...h, [hk]: { past: [...(h[hk]?.past || []), hOv ?? null], future: [] } }))
  /* History's Generated (the lab's): back to the generated letter, as a step undo walks back */
  const edGenerated = edOv && !edOv.blank && canDraw(focus) && !project.source
    ? () => { setHist((h) => ({ ...h, [focus]: { past: [...(h[focus]?.past || []), edOv], future: [] } })); edRestore(null); setEdSel([]) }
    : null

  /* THE PICKED LETTER'S OWN (plan 87 3.2, 3.2b): on the string the letter picked there, inside a letter that letter */
  const letterCh = target
  const setOwnOf = (ch, patch) => update((p) => {
    const cur = { ...((p.own || {})[ch] || {}), ...patch }
    Object.keys(cur).forEach((k) => cur[k] == null && delete cur[k])
    const all = { ...(p.own || {}) }
    if (Object.keys(cur).length) all[ch] = cur; else delete all[ch]
    return { ...p, own: all }
  })
  /* a glyph with no shape yet reads the font's side-bearings round its empty box (plan 91 12.13) */
  const letterGlyph = glyphOf(letterCh) ?? (letterCh ? emptyGlyph(paramsFor(letterCh, params, locks, own)) : null)
  const letterNums = letterGlyph ? {
    lsb: letterGlyph.lsb, rsb: letterGlyph.rsb, width: letterGlyph.advance, own: own[letterCh] || {},
    setLsb: (v) => setOwnOf(letterCh, { sbL: Math.round(v) }),
    setRsb: (v) => setOwnOf(letterCh, { sbR: Math.round(v) }),
    setWidth: (v) => setOwnOf(letterCh, { sbR: Math.round(v - letterGlyph.advance + letterGlyph.rsb) }),
    setShape: (k, v) => setOwnOf(letterCh, { [k]: v == null ? null : clampParam(k, v) }),
  } : null
  /* a pair's kerning set, or moved by an amount (plan 105 2.2) */
  const kernOf = ([a, b], v) => update((p) => setKern(p, a, b, v))
  const kernBy = ([a, b], by) => update((p) => setKern(p, a, b, (p.kern?.[a + b] ?? 0) + by))
  /* the pair the Text tool's caret stands between, else null: Option and an arrow kerns it, and the letter's info box holds its field */
  const caretPair = (tool === 'type' && caretOn && !inFont && caret > 0 && text[caret - 1] !== '\n' && pairsAt(layout, caret)[0]) || null
  /* TRANSFORM: inside a letter with points selected, those points (about their centre); else the whole letter: a drawn
     one's outline, a live one's centre lines (it stays live, its edits kept as knots); one undo step each */
  const stepHist = (ch) => setHist((h) => ({ ...h, [ch]: { past: [...(h[ch]?.past || []), overrides[ch] ?? null], future: [] } }))
  const transform = (m, k = 1) => {
    const ch = letterCh
    if (!ch) return
    if (!inFont && edSel.length) { edCommit({ contours: transformContours(edGlyph.contours, m, edSel), advance: edGlyph.advance }); return }
    const ov = overrides[ch], g = glyphOf(ch)
    if (!g || (!g.contours.length && !ov)) return
    stepHist(ch)
    if (ov?.kind === 'outline') setOverrides((o) => ({ ...o, [ch]: { ...ov, contours: transformContours(ov.contours, m) } }))
    else {
      const base = ov?.kind === 'spline' ? ov : splineOverride(g)
      setOverrides((o) => ({ ...o, [ch]: { ...base, strokes: transformStrokes(base.strokes, m, k) } }))
      /* a Scale scales the pen with the line: the letter's own weight (and its nib's size) */
      if (k !== 1) { const q = paramsFor(ch, params, locks, own); setOwnOf(ch, { weight: clampParam('weight', q.weight * k), ...(q.nib && { nibW: clampParam('nibW', q.nibW * k), nibH: clampParam('nibH', q.nibH * k) }) }) }
    }
  }
  const align = !inFont && edSel.length > 1 ? (how) => edCommit({ contours: alignContours(edGlyph.contours, edSel, how), advance: edGlyph.advance }) : null
  /* THE LETTER'S LAYERS (Glyphs' layers): versions of the picked letter, the active one drawn and exported */
  const letterLayers = letterCh ? layersOf(project, letterCh) : null
  const layerOps = letterCh ? {
    list: letterLayers.list.map((l) => ({ ...l, active: l.id === letterLayers.active, state: stateOf(l.id === letterLayers.active ? overrides[letterCh] : l.override) })),
    duplicate: () => update((p) => duplicateLayer(p, letterCh)),
    activate: (id) => { update((p) => activateLayer(p, letterCh, id)); setEdSel([]) },
    ghost: (id) => update((p) => toggleGhost(p, letterCh, id)),
    rename: async (id) => { const l = letterLayers.list.find((x) => x.id === id); const n = (await askPrompt({ title: 'Rename layer', value: l.name, placeholder: 'Layer name', action: 'Rename' }))?.trim(); if (n) update((p) => renameLayer(p, letterCh, id, n)) },
    /* removed with no window: one ⌘Z brings it back (audit 2026-12-03, 12.2) */
    remove: (id) => {
      const ch = letterCh
      setRemoved({ ch, layers: project.layers?.[ch], ov: overrides[ch], own: own[ch], len: hist[ch]?.past.length || 0 })
      update((p) => removeLayer(p, ch, id))
    },
  } : null
  /* the layers shown behind their letter, drawn as they would be: { ch: [d] } */
  const ghosts = useMemo(() => {
    const out = {}
    ghostsOf(project).forEach((g) => {
      if (!canDraw(g.ch) && !g.override) return
      const gl = buildGlyph(g.ch, paramsFor(g.ch, params, locks, g.own ? { [g.ch]: g.own } : {}), g.override ?? undefined)
      if (gl) (out[g.ch] ||= []).push(gl.d)
    })
    return out
  }, [project, params, locks])
  const [fontOpen, setFontOpen] = useState(false)
  /* GENERATE (plan 108 W2, plan 109 W5): the window on the letter in work, or on none (a sketch). Each entry it hands
     back `{ target, src, p }` places the generator's `src` drawn at `p` into glyph `target`, beside what it holds, as
     Paths (centre lines, inked: a stroke letter) or Forms (closed outlines). Live preview writes them with no history,
     `genSnap` keeping each letter as it was; Apply writes them as one undo step (several letters: `batch`); Cancel, or
     Live preview turned off, puts the letters back */
  const [gen, setGen] = useState(() => {
    const sketch = opened.sketch ?? (PENDING?.id === opened.project.id ? PENDING.sketch : null)
    return sketch ? { ch: null, start: { ...defaults(), ...opened.project.params }, sketch } : null
  })
  const genSnap = useRef(null)
  const openGenerate = () => { const ch = ensureTarget(); setGen({ ch: ch ?? null, start: paramsFor(ch ?? 'a', baseParams, locks, own) }) }
  /* `given` (plan 109 9.2): an estimate's outline ({ contours, advance }), placed as it is */
  const placeOne = (ch, src, pw, ov, stored, given) => {
    const pl = paramsFor(ch, baseParams, locks, own)
    const gl = (canDraw(ch) || ov ? buildGlyph(ch, pl, ov) : null) ?? emptyGlyph(pl)
    const gw0 = given ? { contours: given.contours, advance: given.advance, d: given.contours.length ? 'given' : '' } : buildGlyph(src, pw)
    if (!gw0?.d) return null
    /* forms are placed as one clean outline, the generator's overlapping strokes united */
    const gw = pw.placeAs === 'Forms' ? { ...gw0, contours: uniteNib(gw0.contours) } : gw0
    const empty = !gl.contours?.some((c) => c.length)
    const advance = empty ? gw.advance : gl.advance
    const stroke = letterKind(ch, ov) === 'stroke'
    if ((pw.placeAs === 'Forms' || !gw.strokes) && !stroke) {
      return { next: { kind: 'outline', contours: [...(empty ? [] : gl.contours), ...gw.contours], advance, prev: stored?.kind === 'outline' ? stored.prev ?? null : stored } }
    }
    /* into a stroke letter: what it holds as centre lines (an outline's closed paths filled, its open ones bare), then
       the placed lines (inked, the window's nib on each knot) or forms (filled) */
    const flag = (c) => c.map((n, i) => (i ? n : { ...n, ...(c[0]?.open ? { bare: true } : { fill: true }) }))
    const held = empty ? [] : stroke ? centreLine(gl, pl) : gl.contours.map(flag)
    const nib = pw.nib ? { w: pw.nibW, h: pw.nibH, a: pw.nibA } : null
    const placed = pw.placeAs === 'Forms' || !gw.strokes ? gw.contours.map(flag) : centreLine(gw, pw).map((c) => c.map((n) => ({ ...n, ...(nib && { nib }) })))
    const base = stroke ? gl : { skeletonShift: 0 }
    return {
      next: { kind: 'spline', strokes: strokesOf([...held, ...placed], base, pl), shift: base.skeletonShift || 0, advance },
      own: pw.placeAs === 'Paths' && gw.strokes && !nib ? { weight: pw.weight, contrast: pw.contrast } : null,
    }
  }
  const genWrite = (list, history) => {
    const snap = genSnap.current || {}
    const was = (t) => snap[t] ?? { stored: storedOverrides?.[t] ?? null, ov: overrides[t] }
    const placed = list.flatMap(({ target, src, p, g }) => { const w = was(target); const r = placeOne(target, src, p, w.ov, w.stored, g); return r ? [{ target, ...r }] : [] })
    const back = Object.keys(snap).filter((t) => !placed.some((x) => x.target === t))
    setOverrides((o) => {
      const n = { ...(o || {}) }
      back.forEach((t) => { if (snap[t].stored) n[t] = snap[t].stored; else delete n[t] })
      placed.forEach((x) => { n[x.target] = x.next })
      return n
    })
    if (!history) {
      genSnap.current = Object.fromEntries(placed.map((x) => [x.target, was(x.target)]))
      return
    }
    genSnap.current = null
    if (!placed.length) return
    setHist((h) => ({ ...h, ...Object.fromEntries(placed.map((x) => [x.target, { past: [...(h[x.target]?.past || []), was(x.target).stored], future: [] }])) }))
    setBatch(placed.length > 1 ? { chs: placed.map((x) => x.target), at: Object.fromEntries(placed.map((x) => [x.target, (hist[x.target]?.past.length || 0) + 1])) } : null)
    placed.forEach((x) => x.own && setOwnOf(x.target, x.own))
  }
  const genPreview = (list) => { if (list) genWrite(list, false); else if (genSnap.current) genWrite([], false) }
  const genClose = () => { if (genSnap.current) genWrite([], false); genSnap.current = null; PENDING = null; setGen(null) }

  /* EXPAND STROKE (plan 73 7.1): the letter's outline as the engine draws it (with a nib, the nib's united sweep) written
     as its drawn outline, with points to edit; one undo step, `prev` what it was, so Reset to generated (or Reset to
     spline) brings the stroke back. The Node tool's confirm writes through here too. Several letters at once (Expand
     all) are one undo step for the lot: `batch` keeps which letters and how deep their histories stood */
  const expandable = (ch) => !!ch && overrides[ch]?.kind !== 'outline' && (canDraw(ch) || !!overrides[ch])
  const expandLetters = (chs) => {
    const todo = chs.filter(expandable)
    if (!todo.length) return 0
    const next = Object.fromEntries(todo.map((ch) => [ch, { ...outlineOverride(glyphOf(ch)), prev: overrides[ch] ?? null }]))
    setHist((h) => ({ ...h, ...Object.fromEntries(todo.map((ch) => [ch, { past: [...(h[ch]?.past || []), overrides[ch] ?? null], future: [] }])) }))
    setOverrides((o) => ({ ...o, ...next }))
    setBatch(todo.length > 1 ? { chs: todo, at: Object.fromEntries(todo.map((ch) => [ch, (hist[ch]?.past.length || 0) + 1])) } : null)
    return todo.length
  }
  const expandStroke = () => { const ch = ensureTarget(); if (!ch) return; if (overrides[ch]?.mixed) expandInkOf(ch, edSel); else expandLetters([ch]) }
  /* every letter of the project's string not drawn already, behind a confirm naming how many */
  const expandAll = async () => {
    const todo = [...new Set([...text].filter((c) => c.trim()))].filter(expandable)
    if (!todo.length) return
    const n = todo.length
    const ok = await askConfirm({ title: `Expand ${n} ${n === 1 ? 'letter' : 'letters'}?`, message: `${todo.join(', ')} ${n === 1 ? 'is' : 'are'} frozen as drawn outlines: the parameters stop moving ${n === 1 ? 'it' : 'them'}. Undo brings ${n === 1 ? 'it' : 'them all'} back.`, action: `Expand ${n}` })
    if (ok) expandLetters(todo)
  }

  /* TUNE (plan 72 3.2): the mode in place on the letter in work (on the string it goes into that letter first), on the
     outline the letter had before it was last tuned, the settings where they were left (kept on the letter as `tune`).
     A letter never tuned opens in Modify, its own outline the source (decided for review). Done bakes: the tuned
     outline becomes the letter's drawn outline, one undo step, its advance unchanged, `prev` what it was before (Reset
     to generated, or Reset to spline, brings that back); Cancel or Escape writes nothing */
  const tuning = !!tune.use()
  useEffect(() => () => tune.end(), [])
  /* plan 107 4.1: the letter as it was when Tune opened (its undo step) */
  const tuneFrom = useRef(null)
  const tuneBase = (ch) => {
    const cur = overrides[ch]
    const base = cur?.tune ? cur.prev : cur
    const g = canDraw(ch) || base ? buildGlyph(ch, paramsFor(ch, baseParams, locks, own), base ?? undefined) : null
    return { cur, base, g: g?.contours.length ? g : null }
  }
  const openTune = () => {
    const ch = ensureTarget()
    const { cur, g } = ch ? tuneBase(ch) : {}
    if (!g) return
    if (inMotion) setPropTab('design')
    const t = cur?.tune
    tuneFrom.current = { ch, cur: cur ?? null }
    tune.open({ mode: t?.mode ?? 'modify', settings: t?.settings, amount: t?.amount ?? 100, form: letterForm(g), source: t?.source?.kind === 'file' ? t.source : { kind: 'letter' }, owner: { ch } })
  }
  /* the result on the letter while the popover is open, written live without an undo step */
  const tuneState = tune.use()
  useEffect(() => {
    const ch = tuneState?.owner?.ch
    if (!ch) return
    const { base, g } = tuneBase(ch)
    const r = resultOf(tuneState)
    const contours = g && tunedContours(r, g)
    if (!contours?.length) return
    setOverrides((o) => ({ ...o, [ch]: { kind: 'outline', contours, advance: g.advance, prev: base ?? null, tune: { mode: r.mode, settings: r.settings, amount: r.amount, ...(r.source?.kind === 'file' ? { source: r.source } : {}) } } }))
  }, [tuneState]) // eslint-disable-line react-hooks/exhaustive-deps
  /* a letter's drawing written as one undo step */
  const putOv = (ch, next) => { setHist((h) => ({ ...h, [ch]: { past: [...(h[ch]?.past || []), project.overrides?.[ch] ?? null], future: [] } })); setOverrides((o) => ({ ...o, [ch]: next })) }
  /* EXPAND (plan 108 3.5): the picked inked paths (else every one) to shapes, the rest of the letter as it is */
  const expandInkOf = (ch, sel = []) => {
    const ov = overrides[ch]
    if (!ov?.mixed) return
    const picked = pathsOf(ov, sel).filter((s) => isInked(ov, s))
    const next = expandInk(ov, paramsFor(ch, params, locks, own), picked.length ? picked : inkedPaths(ov))
    if (next !== ov) { putOv(ch, next); setEdSel([]) }
  }
  /* closing keeps what is drawn: one undo step back to the letter as Tune found it */
  const tuneClose = () => {
    const from = tuneFrom.current
    tuneFrom.current = null
    if (from && tune.get()?.dirty) setHist((h) => ({ ...h, [from.ch]: { past: [...(h[from.ch]?.past || []), from.cur], future: [] } }))
    else if (from) setOverrides((o) => { const n = { ...o }; if (from.cur) n[from.ch] = from.cur; else delete n[from.ch]; return n })
    tune.end()
  }
  /* every glyph of the font (plan 91 12.13: Dylgjur's, then what the project took in, project.js fontGlyphs) */
  const glyphs = useMemo(() => fontGlyphs({ glyphs: project.glyphs, overrides }), [project.glyphs, overrides])
  const glyphList = useMemo(() => glyphs.map((g) => g.char), [glyphs])
  /* the cells' drawings, from the parameters as set (not Animate's clock): { ch: { c, d, advance, name } } */
  const tiles = useMemo(() => Object.fromEntries(glyphs.map(({ char: c, name }) => {
    const ov = overrides[c]
    const g = canDraw(c) || ov ? buildGlyph(c, paramsFor(c, baseParams, locks, own), ov) : null
    return [c, { c, name, d: g?.d ?? '', advance: g?.advance || emptyGlyph(baseParams).advance }]
  })), [glyphs, overrides, baseParams, locks, own])
  /* THE LEFT BAR'S PICK AND SEARCH, shared by both tabs, and the Font tab's selected cell; this browser's, not the file's */
  const [barPick, setBarPick] = useState({ kind: 'all' })
  const [barSearch, setBarSearch] = useState('')
  const [barView, setBarView] = useState('grid')
  const [cellSize, setCellSize] = useState(1)
  /* A GLYPH PRESSED IN THE LEFT BAR in an edit tab (plan 91 12.14, his ruling 2; audit 2026-12-03): one already in the
     tab's string is made live where it stands (the live one first, else its first place) and the string is left as it
     is; only a glyph not in it is put in, at the caret (at the end with no caret showing) and made live. The view never
     changes; it pans or fits so the live glyph is on screen (goIn) */
  const putGlyph = (c) => {
    const there = layout.lines.flatMap((l) => l.items).filter((x) => (x.kind === 'glyph' || x.kind === 'box') && x.ch === c)
    if (there.length) { if (!there.some((x) => x.i === inPlace?.i)) goIn(c, { i: there[0].i }); return }
    const at = tool === 'type' && caretOn ? caret : text.length
    setText((x) => x.slice(0, at) + c + x.slice(at))
    update((p) => addGlyphs(p, c))
    if (inPlace && at <= inPlace.i) setInPlace((v) => v && { ...v, i: v.i + c.length })
    setCaret(at + c.length)
    setPendingLive(at)
  }
  /* the Font tab: a double press opens a new edit tab holding the glyph (his ruling 2) */
  const openGlyph = (c) => { update((p) => openTab(p, c)) }
  /* FONT HOME (plan 91 8.4): the switcher's button under File selects the Font tab and is lit while it shows; from it,
     File (its lit press, KolboxView's `fxr:switcher-file`) goes back to the last edit tab, or opens one with the word */
  const backToEdit = (p) => { const { lastTab } = tabsOf(p); return lastTab ? selectTab(p, lastTab) : openTab(p, p.settings?.defaultString ?? 'hello') }
  useEffect(() => {
    const back = () => update((p) => (tabsOf(p).tab === FONT_TAB ? backToEdit(p) : p))
    window.addEventListener('fxr:switcher-file', back)
    return () => window.removeEventListener('fxr:switcher-file', back)
  }, [update])
  /* the colour labels (plan 91 12.9), kept in the file: { ch: palette key } */
  const labels = project.labels || {}
  const setLabel = (c, k) => update((p) => { const all = { ...(p.labels || {}) }; if (k) all[c] = k; else delete all[c]; return { ...p, labels: all } })
  const addGlyph = async () => {
    const c = [...((await askPrompt({ title: 'Add a glyph', value: '', placeholder: 'type a character', action: 'Add' })) ?? '')].pop()
    if (!c || !c.trim()) return
    update((p) => addGlyphs(p, c))
    if (inFont) setFontSel(c); else putGlyph(c)
  }
  /* a glyph the file took in (not one of Dylgjur's) can be removed from the font, with its drawing */
  const removable = (c) => !!c && (project.glyphs || []).some((g) => g.char === c)
  const removeGlyph = (c) => { update((p) => { const ov = { ...p.overrides }; delete ov[c]; return { ...p, glyphs: (p.glyphs || []).filter((g) => g.char !== c), overrides: ov } }); setFontSel(null) }

  /* THE PROJECT'S MENU (the left rail header's split button, and File under the wave mark) */
  const exportSvg = () => downloadSVG(stringToSVG(layout, params), `${project.name.replace(/[^\w-]+/g, '-')}.svg`)
  /* THE ANIMATION AS A FILE (plan 105 2.4): MP4 or GIF at the clip's length, in the window the Tuner's moving form uses.
     In Animate, with a key set, the rail's Export is this one */
  const [clip, setClip] = useState(null)
  const exportClip = motion.tracks.length && text.trim() ? () => { setPlaying(false); setClip(() => clipOf({ text, params: baseParams, motion, locks, overrides, own, kern })) } : null
  const onExport = inMotion && exportClip ? exportClip : exportSvg
  /* an imported font writes back its own glyphs (plan 68 3.2: the export opens again with the same count); a project
     drawn here writes every letter it draws */
  const outGlyphs = () => (project.source ? Object.keys(overrides) : glyphList).map((c) => {
    const ov = overrides[c]
    const g = canDraw(c) || ov ? buildGlyph(c, paramsFor(c, baseParams, locks, own), ov) : null
    /* a glyph with no shape yet is written too, empty (plan 91 12.13) */
    return { name: project.source?.names?.[c] ?? glyphName(c), char: c, advance: c === ' ' ? spaceAdvance(baseParams) : (g ?? emptyGlyph(baseParams)).advance, contours: g?.contours ?? [] }
  })
  const outMetrics = { ascender: baseParams.ascender, capHeight: baseParams.capHeight, xHeight: baseParams.xHeight, descender: baseParams.descender }
  const download = (data, type, ext) => {
    const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(new Blob([data], { type })), download: `${project.name.replace(/[^\w-]+/g, '-')}.${ext}` })
    a.click()
    setTimeout(() => URL.revokeObjectURL(a.href), 1000)
  }
  const exportGlyphs = () => download(writeGlyphsText({ family: project.name, upm: 1000, metrics: outMetrics, glyphs: outGlyphs(), kern }), 'text/plain', 'glyphs')
  /* a font to install (plan 105 2.1): every glyph's ink united, so no two strokes of a letter overlap in it */
  const exportOTF = async () => {
    const { fontToOTF } = await import('./exportFont.js')
    const glyphs = outGlyphs().map((g) => ({ ...g, contours: uniteContours(g.contours.filter((c) => !c[0]?.open)) }))
    download(fontToOTF({ family: project.name, metrics: outMetrics, glyphs, space: spaceAdvance(baseParams), kern }), 'font/otf', 'otf')
  }
  const openNew = () => switchTo(newProject(`Untitled ${countFiles() + 1}`, { id: freshId(), blank: true }))
  const rename = async () => { const n = (await askPrompt({ title: 'Rename', value: project.name, placeholder: 'Project name', action: 'Rename' }))?.trim(); if (n) update((p) => ({ ...p, name: n })) }
  const duplicate = () => switchTo(newProject(`${project.name} copy`, { ...structuredClone(project), id: freshId(), name: `${project.name} copy`, pinned: false, created: Date.now(), updated: Date.now() }))
  const projectRows = [['New project…', openNew], ['Rename…', rename], ['Duplicate', duplicate], '-', ['Font settings…', () => setFontOpen(true)], '-', ['Export SVG', exportSvg], ['Export animation…', exportClip], ['Export Glyphs file', exportGlyphs], ['Export font (OTF)', exportOTF], '-', ['Version history…', saved ? openVersions : null], '-', ['Back to library', () => { window.location.hash = '#/library' }]]

  /* UNDO and REDO: the letter in work's point history (the lab has no other), on their keys and in the Edit menu, as
     the Editor has them; the points canvas answers the keys itself while it is on */
  const canUndo = removedLive || batchLive || !!hist[hk]?.past.length
  const canRedo = redoLive || !!hist[hk]?.future.length

  /* KEYS (the lab's, less what fxr holds: \ is fxr's switcher, ⌘K its search, ⌘, its Settings, ? its sheet on S); the
     rails on [ and ] (as Write's). One listener for the screen's life, reading the latest handler: a listener added again
     on every render missed Escape whenever the points canvas's own listener (a child's, so registered first) set state
     during the same key press (plan 70) */
  const onKeyRef = useRef(null)
  /* a paste while typing goes into the string at the caret (plan 91 12.13) */
  const pasteRef = useRef(null)
  useEffect(() => {
    const onPaste = (e) => pasteRef.current?.(e)
    window.addEventListener('paste', onPaste)
    return () => window.removeEventListener('paste', onPaste)
  }, [])
  useEffect(() => {
    const onKey = (e) => onKeyRef.current(e)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])
  {
    /* every character typed or pasted is a glyph of the font (plan 91 12.13); typed before the live glyph, the live one
       keeps its place in the string (plan 91 12.14) */
    const shiftLive = (at, by) => { if (inPlace && at <= inPlace.i) setInPlace((v) => v && { ...v, i: v.i + by }) }
    /* typed into a tab with no glyph live yet, the first one typed is made live */
    const insert = (s) => { setText((x) => x.slice(0, caret) + s + x.slice(caret)); update((p) => addGlyphs(p, s)); shiftLive(caret, s.length); setCaret(caret + s.length); if (!liveCh) setPendingLive(caret) }
    /* letters type only with the Text tool on and its caret showing (plan 91 12.14); with any other tool a letter key is
       that tool's shortcut or nothing */
    const typing = tool === 'type' && caretOn && !inFont
    pasteRef.current = typing ? (e) => { if (e.target.closest?.('input, textarea, [contenteditable]')) return; const s = e.clipboardData?.getData('text/plain')?.replace(/\r\n?/g, '\n'); if (s) { e.preventDefault(); insert(s) } } : null
    onKeyRef.current = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 's') { e.preventDefault(); saveNow(project); return }
      /* ⌘Z and ⇧⌘Z: the edit view has its own; in the Font tab they step the selected glyph's history */
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z' && inFont && !e.target.closest?.('input, textarea, [contenteditable]')) { e.preventDefault(); if (e.shiftKey) edRedo(); else edUndo(); return }
      if (inMotion && e.key === ' ' && !e.target.closest?.('input:not([type=range]), textarea, [contenteditable]')) { e.preventDefault(); setPlaying((p) => !p); return }
      if (e.target.closest?.('input, textarea, select, [contenteditable], [role=dialog], [role=menu]')) return
      /* the zoom menu's keys (plan 77 W1: printed and never answered): ⌘+ and ⌘− in and out, ⇧1 to fit */
      if ((e.metaKey || e.ctrlKey) && !e.altKey && (e.key === '=' || e.key === '+' || e.key === '-')) { e.preventDefault(); zoomSet(e.key === '-' ? zoom / 1.2 : zoom * 1.2); return }
      if (e.shiftKey && !e.metaKey && !e.ctrlKey && !e.altKey && e.code === 'Digit1') { e.preventDefault(); setFitKey((k) => k + 1); return }
      /* Option and an arrow at the caret kerns the pair round it, as type setting does: 10, with Shift 50 (plan 105 2.2) */
      if (typing && e.altKey && !e.metaKey && !e.ctrlKey && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) {
        e.preventDefault()
        if (caretPair) kernBy(caretPair, (e.key === 'ArrowLeft' ? -1 : 1) * (e.shiftKey ? 50 : 10))
        return
      }
      if (e.metaKey || e.ctrlKey || e.altKey) return
      if (tool === 'type' && e.key === 'Escape') { e.preventDefault(); setTool('select'); setCaretOn(false); setOut(true); return }
      if (typing) {
        /* the caret steps a code point at a time (a character past U+FFFF is two units) */
        const step = (dir) => (dir < 0 ? (caret > 1 && text.codePointAt(caret - 2) > 0xffff ? 2 : 1) : text.codePointAt(caret) > 0xffff ? 2 : 1)
        if (e.key === 'Enter') { e.preventDefault(); insert('\n'); return }
        if (e.key === 'Backspace') { e.preventDefault(); if (caret > 0) { const n = step(-1), at = caret - n; setText((s) => s.slice(0, at) + s.slice(caret)); if (inPlace && at === inPlace.i) setPendingLive(at); else if (inPlace && at < inPlace.i) shiftLive(at, -n); setCaret(at) } return }
        if (e.key === 'ArrowLeft') { setCaret(Math.max(0, caret - step(-1))); return }
        if (e.key === 'ArrowRight') { setCaret(Math.min(text.length, caret + step(1))); return }
        if (e.key.length === 1 || [...e.key].length === 1) { e.preventDefault(); insert(e.key) }
        return
      }
      /* Space held (Design): ignored while a pointer is down (a drag goes on as it was), in the tune mode and with a menu open */
      if (e.key === ' ') {
        e.preventDefault()
        if (!pressed.current && !tuning && !document.querySelector('[role=menu]')) setHeld(true)
        return
      }
      if (e.key === '?') { e.preventDefault(); setKeysOpen((o) => !o); return }
      if (e.code === 'BracketLeft') { e.preventDefault(); setLeft((v) => !v); return }
      if (e.code === 'BracketRight') { e.preventDefault(); setRight((v) => !v); return }
      const k = e.key.toLowerCase()
      if (k === 'r' && e.shiftKey && !e.metaKey && !e.ctrlKey && !e.altKey) { e.preventDefault(); toggleLayer('rulers'); return }
      const tl = toolForKey(k)
      if (tl) { e.preventDefault(); pickTool(tl.id) }
      else if (k === CODE_KEY) setCodeOn((o) => !o)
      else if (k === 'g') toggleLayer('grid')
      else if (k === 'm') toggleLayer('metrics')
      /* Escape steps out: a point tool back to Select (the plain letter), then out of the letter, then the string's
         letter in work let go (as the Editor leaves a path edit, then the selection) */
      /* Escape steps a point tool back to Select; the view stays (plan 91 12.14: the tabs are how views are flipped) */
      else if (k === 'escape') {
        if (tool !== 'select') setTool('select')
      }
    }
  }

  /* ⌘K: fxr's search modal with the lab's commands (plan 68 2.4), sent as Home sends it; ?: fxr's sheet with the
     screen's keys under their own heading (the key above; the app's own ask, kol:show-shortcuts, answered here as Write
     answers it) */
  const [keysOpen, setKeysOpen] = useState(false)
  useEffect(() => {
    const onK = (e) => {
      if (!(e.metaKey || e.ctrlKey) || e.key.toLowerCase() !== 'k' || e.target.closest?.('input, textarea, [contenteditable]')) return
      e.preventDefault()
      window.dispatchEvent(new CustomEvent('kolbox:search'))
    }
    const onSheet = (e) => { e.preventDefault(); setKeysOpen((o) => !o) }
    window.addEventListener('keydown', onK)
    window.addEventListener('kol:show-shortcuts', onSheet)
    return () => { window.removeEventListener('keydown', onK); window.removeEventListener('kol:show-shortcuts', onSheet) }
  }, [])

  /* CANVAS: shared by the views */
  const onView = useCallback((v) => { setZoom(v.z); setFont(v.font) }, [])
  /* THE KNOTS PICKED with the Knot tool (plan 71 2.3, 2.4): the centre line's points picked in the edit view (a point
     ci:ni is stroke ci's knot ni, engine centreLine), their nibs as drawn, for the right rail's Knot section; a
     number typed sets that one number on every picked knot (a nib of its own each, the other two kept), a named nib
     picked gives them its numbers and its id, Reset nib gives them back to the letter's nib */
  const knotOv = tool === 'ink' && target && !inFont ? overrides[target] : null
  const knotGlyph = knotOv?.kind === 'spline' ? glyphOf(target) : null
  const picks = knotGlyph ? edSel.map((k) => k.split(':').map(Number)).filter(([s, k]) => knotOv.strokes[s]?.knots[k] && !knotOv.strokes[s].knots[0]?.fill && (!knotOv.mixed || isInked(knotOv, s))) : []
  /* each change from the rail is ONE undo step, as a drag is (editOv opens it) */
  const knotNib = (knot, s, k) => nibAt(knot, knotGlyph.sections[s][k], letterNib(paramsFor(target, params, locks, own)))
  /* the picked knots that end an open stroke take an end, the inner corner knots a join (plan 71 3.1, 3.2) */
  const isEnd = ([s, k]) => !knotOv.strokes[s].closed && (k === 0 || k === knotOv.strokes[s].knots.length - 1)
  const isCorner = ([s, k]) => knotOv.strokes[s].knots[k].type === 'corner' && !isEnd([s, k])
  const endPicks = picks.filter(isEnd), cornerPicks = picks.filter(isCorner)
  const pickedParams = knotOv ? paramsFor(target, params, locks, own) : null
  const knotPick = picks.length ? {
    picks,
    knots: picks.map(([s, k]) => knotOv.strokes[s].knots[k]),
    nibs: picks.map(([s, k]) => knotNib(knotOv.strokes[s].knots[k], s, k)),
    setNum: (key, v) => { if (picks.every(([s, k]) => knotNib(knotOv.strokes[s].knots[k], s, k)[key] === v)) return; editOv((o) => setKnotNibs(o, picks, (knot, s, k) => { const { w, h, a } = knotNib(knot, s, k); return { w, h, a, [key]: key === 'a' ? v : Math.max(0, v) } })) },
    give: (id) => { const nb = (project.nibs || []).find((x) => x.id === id); if (nb) { editOv((o) => setKnotNibs(o, picks, () => ({ w: nb.w, h: nb.h, a: nb.a, id }))) } },
    /* the bar's style (plan 108 3.3): Reset to the style's nib, else the default; Create a style of the first knot's nib
       for every picked knot; Detach keeps the numbers */
    reset: () => { editOv((o) => setKnotNibs(o, picks, (knot) => { const nb = (project.nibs || []).find((x) => x.id === knot.nib?.id); return nb ? { w: nb.w, h: nb.h, a: nb.a, id: nb.id } : knotOv.mixed ? { ...DEFAULT_NIB } : null })) },
    create: () => {
      const { w, h, a } = knotNib(knotOv.strokes[picks[0][0]].knots[picks[0][1]], ...picks[0])
      const nid = `nib-${Date.now().toString(36)}`
      update((p) => ({ ...p, nibs: [...(p.nibs || []), { id: nid, name: `Style ${(p.nibs || []).length + 1}`, w, h, a }] }))
      editOv((o) => setKnotNibs(o, picks, () => ({ w, h, a, id: nid })))
    },
    detach: () => { editOv((o) => setKnotNibs(o, picks, (knot, s, k) => { const { w, h, a } = knotNib(knot, s, k); return { w, h, a } })) },
    /* the end each picked end knot draws with: its own, the letter's, else the nib's own outline or the flat cut */
    ends: endPicks.map(([s, k]) => { const kn = knotOv.strokes[s].knots[k]; return kn.end ?? pickedParams.ends ?? (kn.nib || pickedParams.nib ? 'round' : 'flat') }),
    setEnd: (v) => { editOv((o) => setKnotProp(o, endPicks, 'end', v)) },
    joins: cornerPicks.map(([s, k]) => knotOv.strokes[s].knots[k].join ?? 'miter'),
    setJoin: (v) => { editOv((o) => setKnotProp(o, cornerPicks, 'join', v === 'miter' ? null : v)) },
  } : null
  /* THE NIBS ON THE CANVAS (plan 108 3.2): every knot of the inked paths, its nib as drawn and, at an open end, its end;
     a drag on one is one undo step, a press on an end's triangle the next end */
  const ENDS_CYCLE = ['flat', 'round', 'square']
  const canvasNibs = knotGlyph ? knotOv.strokes.flatMap((st, s) => (st.knots[0]?.fill || (knotOv.mixed && !isInked(knotOv, s)) ? [] : st.knots.map((kn, k) => {
    const end = isEnd([s, k]) ? kn.end ?? pickedParams.ends ?? (kn.nib || pickedParams.nib ? 'round' : 'flat') : null
    return { key: `${s}:${k}`, ...knotNib(kn, s, k), end }
  }))) : []
  const onNib = (key, nib) => { const [s, k] = key.split(':').map(Number); editOv((o) => setKnotNibs(o, [[s, k]], () => ({ w: Math.max(0, Math.round(nib.w)), h: Math.max(0, Math.round(nib.h)), a: Math.round(nib.a) }))) }
  const onEnd = (key) => { const [s, k] = key.split(':').map(Number); const cur = canvasNibs.find((x) => x.key === key)?.end; editOv((o) => setKnotProp(o, [[s, k]], 'end', ENDS_CYCLE[(ENDS_CYCLE.indexOf(cur) + 1) % 3])) }
  /* THE NAMED NIBS (plan 71 2.4): the project's short list; a change to one reaches every knot that has it, in every letter */
  const nibs = project.nibs || []
  const addNib = () => update((p) => ({ ...p, nibs: [...(p.nibs || []), { id: `nib-${Date.now().toString(36)}`, name: `Nib ${(p.nibs || []).length + 1}`, w: 30, h: 15, a: 45 }] }))
  const setNamed = (id, patch) => update((p) => {
    const list = (p.nibs || []).map((x) => (x.id === id ? { ...x, ...patch } : x))
    const nb = list.find((x) => x.id === id)
    return { ...p, nibs: list, overrides: 'name' in patch ? p.overrides : applyNamedNib(p.overrides, nb) }
  })
  /* a named nib removed (plan 77 W1): its knots keep its numbers as their own */
  const removeNib = (id) => update((p) => ({ ...p, nibs: (p.nibs || []).filter((x) => x.id !== id), overrides: detachNamedNib(p.overrides, id) }))

  /* Code's recipe is the letter in work's: inside a letter the letter, on the string the one picked there */
  const codeCh = target ?? focus
  const targetGlyph = glyphOf(codeCh)
  const recipe = targetGlyph ? recipeFor(codeCh, paramsFor(codeCh, params, locks, own), targetGlyph) : `// ${codeCh} is not drawn yet`
  /* INSIDE A LETTER: the points canvas (the lab's Editor view: V and Node select there). Plan 83: gone into from the
     word it opens where the letter stood, the word round it; Zoom to fit gives the letter alone (the old single-letter
     view, now a zoom asked for) */
  const ctxItem = inPlace?.ch === focus ? findItem(layout, inPlace.i) : null
  const context = ctxItem ? layout.lines.flatMap((l) => l.items).filter((x) => x.kind === 'glyph' && x.i !== ctxItem.i).map((x) => ({ d: x.glyph.d, x: x.x - ctxItem.x, y: x.y - ctxItem.y })) : []
  /* THE STRING ROUND THE LIVE GLYPH, read under the pointer (plan 91 12.14): a point of the edit view in the string's own
     units, and the item under it; the Text tool's press places the caret there; a double press on another glyph with
     Select, or on any glyph with Text, makes it the live one and the tool Select */
  const edBox = useRef(null)
  const strAt = (e) => {
    const r = edBox.current.getBoundingClientRect()
    return { x: (e.clientX - r.left - font.x) / font.z + ctxItem.x, y: (font.y - (e.clientY - r.top)) / font.z + ctxItem.y }
  }
  const lineAt = (y) => layout.lines.reduce((best, l) => (Math.abs(l.y - y + (baseParams.xHeight / 2)) < Math.abs(best.y - y + (baseParams.xHeight / 2)) ? l : best), layout.lines[0])
  const placeCaret = (e) => {
    if (!font || !ctxItem) return
    const p = strAt(e), l = lineAt(p.y)
    const it = l.items.find((x) => p.x < x.x + x.advance / 2)
    setCaret(it ? it.i : l.end); setCaretOn(true)
  }
  const liveAt = (e) => {
    /* a double press in an info box is its field's */
    if (e.target.closest?.('[data-info-box]')) return
    if ((tool !== 'select' && tool !== 'type') || !font || !ctxItem) return
    const p = strAt(e), l = lineAt(p.y)
    const it = l.items.find((x) => p.x >= x.x && p.x < x.x + x.advance)
    if (!it || (tool === 'select' && it.i === ctxItem.i) || (it.kind !== 'glyph' && it.kind !== 'box')) return
    e.stopPropagation()
    goIn(it.ch, { i: it.i })
    if (tool === 'type') { setTool('select'); setCaretOn(false) }
  }
  const caretMark = tool === 'type' && caretOn && font && ctxItem ? (() => {
    const c = caretAt(layout, caret), z = font.z
    const x = font.x + (c.x - ctxItem.x) * z, y0 = font.y - (baseParams.ascender + c.y - ctxItem.y) * z, y1 = font.y - (baseParams.descender + c.y - ctxItem.y) * z
    return <OverlayCaret variant="type" x={x} y={y0} height={y1 - y0} />
  })() : null
  /* THE ONE STAGE (plan 91 12.14): the edit view for every tool (Node and Knot pick points as Select does) and in Animate,
     where it draws at the playhead; a tab with no glyph yet draws it empty, its caret waiting */
  /* out of the letter: the string's glyphs, the live one with them, drawn plain; a press on one goes into it */
  const plain = !inFont && ctxItem && (out || tool === 'type') ? layout.lines.flatMap((l) => l.items).filter((x) => x.kind === 'glyph').map((x) => ({ d: x.glyph.d, x: x.x - ctxItem.x, y: x.y - ctxItem.y, advance: x.advance, lsb: x.glyph.lsb, rsb: x.glyph.rsb })) : null
  const enterAt = (e) => {
    if (!out || tool !== 'select' || !font || !ctxItem) return
    const p = strAt(e), l = lineAt(p.y)
    const it = l?.items.find((x) => p.x >= x.x && p.x < x.x + x.advance)
    if (!it || (it.kind !== 'glyph' && it.kind !== 'box')) return
    e.stopPropagation()
    goIn(it.ch, { i: it.i })
  }
  /* the second view's picture: the whole string fitted to the strip, a path a letter, the live one as it is dragged */
  const stringW = Math.max(1, ...layout.lines.map((l) => l.width))
  const stringH = baseParams.ascender - baseParams.descender + (layout.lines.length - 1) * layout.lh
  const secondView = strip && (
    <div ref={previewSize.ref} className="absolute inset-x-0 bottom-0 z-20 h-(--kol-kolbox-notes-h)" data-type-preview>
      <div className="h-full text-surface-on-primary" data-theme="light" data-theme-variant="kolbox">
        <Output aspect={null} radius={0} inset>
          <svg viewBox={`0 ${-baseParams.ascender} ${stringW} ${stringH}`} className="visible! block size-full overflow-visible" role="img" aria-label={text}>
            {layout.lines.flatMap((l) => l.items).filter((x) => x.kind === 'glyph').map((x) => {
              const ink = liveInk && x.ch === edCh ? liveInk : { d: x.glyph.d, dx: 0 }
              return <path key={x.i} data-preview-glyph={x.i} d={ink.d} transform={`translate(${x.x + ink.dx} ${-x.y}) scale(1 -1)`} fill="currentColor" fillRule="nonzero" />
            })}
          </svg>
        </Output>
      </div>
      {previewSize.handle}
    </div>
  )
  const stage = <><div className={`absolute inset-x-0 top-0 ${strip ? 'bottom-(--kol-kolbox-notes-h)' : 'bottom-0'}`}><div ref={edBox} className="absolute inset-0 top-4.5 left-4.5" onDoubleClickCapture={liveAt} onPointerDownCapture={enterAt}>
    <Editor key={`${tab}/${inPlace?.i ?? ''}`} ch={edCh} kind={edGlyph.kind} ink={edGlyph.kind === 'stroke' ? edInk : null} bearings={[edGlyph.glyph.lsb, edGlyph.glyph.rsb]} contours={edGlyph.contours} advance={edGlyph.advance} params={params} tool={tool === 'node' || tool === 'ink' || !edCh ? 'select' : tool} sel={edSel} onSel={setEdSel}
      onCommit={edCommit} onUndo={edUndo} onRedo={edRedo} fitKey={fitKey} zoomTo={zoomTo} onView={onView} start={inPlace} context={context} ghosts={ghosts[edCh]} onPen={setEdPen} infoBottom={INFO_BOTTOM} numbers={letterNums} {...(caretPair && { pair: caretPair.map((c) => (c === ' ' ? 'space' : c)).join(' '), kern: kern[caretPair.join('')] ?? 0, onKern: (v) => kernOf(caretPair, v) })} plain={plain} metrics={!!layers.metrics} fill={!!layers.fill} onLive={strip ? setLiveInk : undefined} onGround={() => { setOut(true); setEdSel([]) }}
      {...(knotGlyph && { nibs: canvasNibs, onNib, onEnd, bar: <InkBar pick={knotPick} styles={nibs} /> })} />
    {/* the Text tool over the edit view: a press places the caret in the string */}
    {tool === 'type' && <div className="absolute inset-0 cursor-text" data-text-layer onPointerDown={placeCaret}>{caretMark}</div>}
  </div>
    {!inMotion && <span className="absolute bottom-2 left-[30px] z-20" data-edit-bar="preview"><ToolSplit size="xs" icon={previewOn ? 'eye-on' : 'eye-off'} label="Preview" lit={previewOn} tooltipPlacement="top" onClick={() => setPreviewOn((v) => !v)} /></span>}
  </div>{secondView}</>

  /* the zoom (the rail's second row): the canvas's own at either depth, through the Editor's zoom menu, under its button */
  const zoomSet = (z) => setZoomTo((v) => ({ n: (v?.n || 0) + 1, z }))
  const zoomRows = [
    { label: 'Zoom in', shortcut: '⌘+', run: () => zoomSet(zoom * 1.2) },
    { label: 'Zoom out', shortcut: '⌘−', run: () => zoomSet(zoom / 1.2) },
    { label: 'Zoom to fit', shortcut: '⇧1', run: () => setFitKey((k) => k + 1) },
    { label: 'Zoom to 50%', run: () => zoomSet(0.5) },
    { label: 'Zoom to 100%', run: () => zoomSet(1) },
    { label: 'Zoom to 200%', run: () => zoomSet(2) },
  ]
  /* the 7 layers under the zoom rows, with their ticks, as Write's show and hide rows; then Code's panel (plan 70 1.4) */
  const layerRows = LAYER_LIST.map(([k, label, key]) => ({ label, shortcut: key, check: !!layers[k], run: () => toggleLayer(k) }))
  const showRows = [...layerRows, { label: 'Code', shortcut: CODE_KEY, check: codeOn, run: () => setCodeOn((o) => !o) }]
  /* CONSTRUCTION (plan 73 5.2, moved here from the rail by plan 87 3.3): every construction mark's opacity, the viewer's own */
  const constructionRows = [100, 50, 25, 0].map((v) => ({ label: v ? `Construction ${v}%` : 'Construction off', check: (layers.construction ?? 100) === v, run: () => setLayers((l) => ({ ...l, construction: v })) }))
  const zoomMenu = (z) => <MenuZoom {...z} zoom={zoom} onZoom={zoomSet} rows={zoomRows} groups={[showRows, constructionRows]} under select />

  /* ANIMATE'S TIMELINE (plan 68 2.3, plan 70 1.3): fxr's timeline dock under the canvas, the lab's tracks on it (a track a
     parameter, its keys in seconds), and fxr's transport with the lab's To the start, Stop and Loop on its top edge at
     the left, where the Editor stands its transport over its timeline. The dock's panel button closes it, as Design does */
  const dur = motion.duration
  const setLoop = (on) => setMotion((m) => ({ ...(m || newMotion()), loop: on }))
  const writeKeys = (id, keys) => setMotion((m) => ({ ...m, tracks: m.tracks.map((x) => (x.id === id ? { ...x, keys } : x)) }))
  const transport = (
    <Transport playing={playing} time={t * dur} loop={motion.loop} length={dur}
      before={<><ToolSplit icon="rewind" label="To the start" onClick={() => setT(0)} /><ToolSplit icon="stop" label="Stop" onClick={() => { setPlaying(false); setT(0) }} /></>}
      onPlay={setPlaying} onLoop={setLoop}
      onLength={(n) => n >= 1 && n <= 60 && setMotion((m) => ({ ...(m || newMotion()), duration: n }))} />
  )
  const timeline = {
    title: project.name, time: t * dur, duration: dur, playing, loop: motion.loop,
    tracks: motion.tracks.map((x) => ({ id: x.id, name: x.label, keyframes: x.keys.map((k) => k.t * dur) })),
    onSeek: (s) => setT(Math.min(1, Math.max(0, s / dur))), onPlay: setPlaying, onLoop: setLoop,
    onKeyMove: (tr, i, s) => writeKeys(tr.id, motion.tracks.find((x) => x.id === tr.id).keys.map((k, j) => (j === i ? { ...k, t: Math.round(Math.min(1, Math.max(0, s / dur)) * 1000) / 1000 } : k)).sort((a, b) => a.t - b.t)),
    onKeyDelete: (tr, i) => writeKeys(tr.id, motion.tracks.find((x) => x.id === tr.id).keys.filter((_, j) => j !== i)),
    onClose: () => setPropTab('design'),
  }

  /* THE DOCK (plan 91 12.16): Glyphs' six groups, TypeDock.jsx; it stands over the second view while that shows */
  const dock = <div className={strip ? 'mb-(--kol-kolbox-notes-h) mobile:mb-0' : undefined}><TypeDock tool={tool} onPick={pickTool} /></div>

  /* the lab's commands (its palette's rows, word for word), fxr's search's while the screen is on; Home, Settings and
     Shortcuts are fxr's own there already; the tools, Code and Animate come in by their menus */
  const commands = [
    ['Randomise parameters', randomise],
    ['Reset parameters', resetParams],
    ['Export SVG', exportSvg],
    ...(exportClip ? [['Export animation…', exportClip]] : []),
    ['Export font (OTF)', exportOTF],
  ]
  /* the screen's keys in the sheet, under their own heading, as Write hands the sheet its own (the lab's tools, Code,
     fxr's rails, with G, M and Space) */
  const sheet = [{
    section: 'Type',
    items: [
      ...TOOLS.filter((x) => x.kbd).map((x) => [x.label, x.kbd]),
      ['Code', CODE_KEY],
      ['Left rail', '['], ['Right rail', ']'],
      ['Grid', 'G'], ['Metrics', 'M'], ['Play and pause (Animate)', 'Space'],
    ].map(([label, key], i) => ({ id: `type-${i}`, label, combo: key, keys: key })),
  }]

  /* the live glyph's own drawing, when it has one (plan 91 12.13: an emptied or new glyph has none) */
  const drawnOv = target && overrides[target] && (overrides[target].kind === 'outline' ? overrides[target].contours.length > 0 : overrides[target].strokes?.length > 0) ? overrides[target] : null
  /* the menus under the wave mark: View holds Code, Animate, the rails and the layers; Tools the dock's eight */
  const menus = [
    ['File', projectRows],
    ['Edit', [['Undo', canUndo ? edUndo : null, '⌘Z'], ['Redo', canRedo ? edRedo : null, '⇧⌘Z']]],
    ['View', [
      ['Proof', proof ? () => toTab(tabs[0]?.id ?? FONT_TAB) : openProof, '', proof], ['Code', () => setCodeOn((o) => !o), CODE_KEY, codeOn], ['Animate', () => setPropTab((p) => (p === 'animate' ? 'design' : 'animate')), '', inMotion],
      '-', ['Left rail', () => setLeft((v) => !v), '[', left], ['Right rail', () => setRight((v) => !v), ']', right],
      '-', ...LAYER_LIST.map(([k, label, key]) => [label, () => toggleLayer(k), key ?? '', !!layers[k]]),
    ]],
    ['Tools', [...TOOLS.map((x) => [x.label, () => pickTool(x.id), x.kbd, tool === x.id]), '-', ['Generate…', openGenerate], ['Tune', openTune], '-', ['Expand stroke', expandable(target) ? expandStroke : null], ['Expand all', [...text].some((c) => c.trim() && expandable(c)) ? expandAll : null],
      /* the resets the rail's "<letter> is drawn" section held (audit 2026-12-03: the rail holds the glyph's panels only) */
      '-', ['Reset to spline', drawnOv?.kind === 'outline' && drawnOv.prev ? () => resetTo(target, 'spline') : null], ['Reset to generated', drawnOv ? () => resetTo(target, 'generated') : null]]],
  ]
  const fileAt = useRef(null)
  const [fileOpen, setFileOpen] = useState(false)
  /* the Font tab's selected glyph's numbers, for the left bar's foot (as letterNums is for the letter in work) */
  const fontGlyph = fontSel ? glyphOf(fontSel) ?? emptyGlyph(paramsFor(fontSel, params, locks, own)) : null
  const fontNums = fontGlyph ? {
    lsb: fontGlyph.lsb, rsb: fontGlyph.rsb, width: fontGlyph.advance,
    setLsb: (v) => setOwnOf(fontSel, { sbL: Math.round(v) }),
    setRsb: (v) => setOwnOf(fontSel, { sbR: Math.round(v) }),
    setWidth: (v) => setOwnOf(fontSel, { sbR: Math.round(v - fontGlyph.advance + fontGlyph.rsb) }),
  } : null
  const preview = () => window.open(URL.createObjectURL(new Blob([stringToSVG(layout, params)], { type: 'image/svg+xml' })), '_blank', 'noopener')
  return (
    <TypeScreenChrome
      projectName={project.name} onRename={(text) => { const n = text.trim(); if (n) update((p) => ({ ...p, name: n })) }} projectMenuOpen={fileOpen} onProjectMenu={() => setFileOpen((o) => !o)} projectMenuRef={fileAt}
      place={failed || !saved ? 'Not saved' : folderOf(placeOf(project.id)).name}
      left={left} onLeft={setLeft} right={right}
      leftBar={inFont
        ? <FontBar list={glyphs} pick={barPick} onPick={setBarPick} search={barSearch} onSearch={setBarSearch}
          glyph={glyphs.find((g) => g.char === fontSel)} nums={fontNums} label={labels[fontSel]} onLabel={(k) => fontSel && setLabel(fontSel, k)} />
        : <EditBar list={glyphs} tiles={tiles} params={baseParams} pick={barPick} search={barSearch} onSearch={setBarSearch}
          view={barView} onView={setBarView} live={liveCh} onPress={putGlyph}
          layers={layerOps && <LayersPanel ch={letterCh} ops={layerOps} onAdd={() => update((p) => addLayer(p, letterCh))} />} />}
      rightTop={(row) => <RightRailTop row={row} onPreview={preview} onExport={onExport} />}
      rightRail={proof ? (
        <ProofSections text={project.settings?.proof ?? PROOF_TEXT} onText={(v) => update((p) => ({ ...p, settings: { ...p.settings, proof: v } }))}
          lab={{ params: baseParams, setParam, setNib: (on) => setParams((p) => ({ ...p, nib: on })), setEnds: (v) => setParams((p) => ({ ...p, ends: v })) }} />
      ) : (
                  <RailSections lab={{
                    inside: !inFont && !!liveCh, kind: target ? letterKind(target, overrides[target]) : null, propTab, params, baseParams, setParam, randomise, resetParams, locks, lockOn, toggleLock, target, focus,
                    project, update, motion, setMotion, keyed, keyParam, t, setT, playing, setPlaying, layers, setLayers, toggleLayer,
                    edGlyph, edPen, edSel, setEdSel, edCommit, hist, overrides, setOverrides, resetTo,
                    edUndo, edRedo, edGenerated, paramLocks, toggleParamLock, setNib: (on) => setParams((p) => ({ ...p, nib: on })), setEnds: (v) => setParams((p) => ({ ...p, ends: v })),
                    knotPick, nibs, addNib, setNamed, removeNib, expandStroke: expandable(target) ? expandStroke : null,
                    letterCh, letterNums, transform, align, layerOps, openFont: () => setFontOpen(true),
                  }} />
      )}
      code={codeOn && <CodeEditor name={codeCh} recipe={recipe} />}
      tabs={[{ value: FONT_TAB, label: 'Font', icon: 'font' }, ...(proofTab ? [{ value: PROOF_TAB, label: 'Proof', icon: 'file-text' }] : []), ...tabs.map((t) => ({ value: t.id, label: t.text.replace(/\n/g, ' ') || ' ', icon: 'type' }))]}
      tab={proof ? PROOF_TAB : tab} onTab={toTab} onCloseTab={(v) => { if (v !== PROOF_TAB) return update((p) => closeTab(p, v)); setProofOn(false); setProofTab(false); if (proof) update(backToEdit) }}
      onNewTab={() => update((p) => openTab(p, ''))} onMoveTab={(id, over) => id !== PROOF_TAB && update((p) => moveTab(p, id, over === PROOF_TAB ? tabs[0]?.id : over))}
      inFont={inFont} inMotion={inMotion} propTab={propTab} onPropTab={setPropTab}
      zoom={zoom} zoomMenu={zoomMenu} onZoomIn={() => zoomSet(zoom * 1.2)} onZoomOut={() => zoomSet(zoom / 1.2)}
      stageRef={stageRef} font={font} rulers={layers.rulers !== false} construction={layers.construction ?? 100} showOnly={held}
      fontView={proof ? <Proof text={project.settings?.proof || PROOF_TEXT} params={baseParams} locks={locks} overrides={overrides} own={own} kern={kern} /> : <FontView shown={narrow(glyphs, barPick, barSearch)} total={glyphs.length} tiles={tiles} params={baseParams} labels={labels} selected={fontSel}
            onSelect={setFontSel} onOpen={openGlyph} size={cellSize} onSize={setCellSize} onAdd={addGlyph} onRemove={removable(fontSel) ? () => removeGlyph(fontSel) : null} />}
      timeline={timeline} transport={transport} dock={dock}
      onFontHome={() => { if (proof) { setProofOn(false); return } return update((p) => (tabsOf(p).tab === FONT_TAB ? backToEdit(p) : selectTab(p, FONT_TAB))) }}
      hosts={<>
        <MainMenu menus={menus} />
        {gen && <GenerateLetter ch={gen.ch} start={gen.start} sketch={gen.sketch} sketches={listSketches()} fontGlyph={glyphOf}
          onPreview={genPreview} onApply={(list) => { genWrite(list, true); PENDING = null; setGen(null) }} onSave={saveSketch} onClose={genClose} />}
        {tuning && <TunePopover store={tune} anchor={stageRef} onClose={tuneClose} />}
        <ModalSearchHost mode="type" shortcuts={sheet} menus={[...mainMenus([...menus, ['Commands', commands]]), { label: 'FXR', groups: [appRows({ mode: 'type' })] }]} />
        {keysOpen && <WindowShortcuts sections={sheet} onClose={() => setKeysOpen(false)} />}
        {fontOpen && <FontWindow onClose={() => setFontOpen(false)} lab={{ params, setParam, randomise, resetParams, paramLocks, toggleParamLock, setNib: (on) => setParams((p) => ({ ...p, nib: on })), setEnds: (v) => setParams((p) => ({ ...p, ends: v })), nibs, addNib, setNamed, removeNib, project, update, focus, target, lockOn, toggleLock, kern, kernOf }} />}
        <MenuFile anchor={fileAt} open={fileOpen} onClose={() => setFileOpen(false)} groups={mainMenus([['File', projectRows]])[0].groups} />
        {clip && <WindowClip name={project.name} seconds={motion.duration} loop={motion.loop} frame={clip} onClose={() => setClip(null)} />}
        <VersionsHost fileId={saved ? project.id : null} onRestore={(v) => setProject({ ...projectOf(v.item), updated: Date.now() })} />
      </>}>
      {stage}
    </TypeScreenChrome>
  )
}
