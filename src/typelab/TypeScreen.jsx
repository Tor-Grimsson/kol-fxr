/* THE TYPE LAB, A SCREEN IN FXR (plan 68 2.1, 2026-11-28). The foundry's type lab (kol-foundry tools/kol-typelab), its
   engine and canvas copied into src/typelab/ (1.1), laid out again on the Editor's frame as Write was (plans 65, 66): its
   Workspace's own frame, laid out for a frame fxr does not draw, stayed behind. #/type opens a new project, #/type/<id> an open one.
   The frame: EditorShell; the left rail the Editor's (the project's name as a ghost split button with its menu, the
   saved line, the rail's toggle; Letters and Glyphs as Pages and Layers are); the right rail under the Editor's own
   RightRailTop with Design and Animate as the second row's tabs and the zoom with the Editor's MenuZoom; the stage the
   Editor's canvas ground, nothing over it, the tools in the Editor's dock at its foot (ToolRail, as ToolDockEditor feeds it).
   ONE CANVAS AT TWO DEPTHS (plan 70): the string, and inside a letter (a double-click on it, or its row in the left rail;
   Escape or a click on the ground goes back out, as the Editor leaves a path edit). Inside a letter a point tool (Node,
   Pen, Add point, Rectangle, Ellipse) turns on the points canvas. Animate opens the timeline under the canvas; Code is a
   panel at the canvas's right edge. The state below is the lab's Workspace's, carried over.
   A project is a library file of kind type (plan 68 3.1, typeFiles.js): autosaved a second after the last change, with
   versions, on Home and in the account as any file. */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { adoptAddress, useSaveOnLeave } from '../editor/tabs/tabs.js'
import { Button, ButtonSplit, Dropdown, TabsDocument, TabsRow, Tooltip, toast } from '@kolkrabbi/kol-component'
import EditorShell from '../editor/shell/frame/EditorShell.jsx'
import { TOOLS, toolForKey } from './tools.js'
import TypeDock from './TypeDock.jsx'
import Rail from '../editor/nav/Rail.jsx'
import RailHeader from '../editor/nav/RailHeader.jsx'
import RailResize from '../editor/app/RailResize.jsx'
import { SwitcherTools } from '../editor/nav/RailSwitcher.jsx'
import { RailTop, RightRailTop } from '../editor/ui/RightRail.jsx'
import MenuZoom from '../editor/ui/MenuZoom.jsx'
import MenuFile from '../editor/ui/MenuFile.jsx'
import { appRows } from '../editor/ui/MenuMain.jsx'
import { useMainMenu } from '../editor/app/chrome.js'
import { askConfirm, askPrompt } from '../editor/ui/ask.js'
import { CanvasRuler } from '../editor/shell/CanvasView.jsx'
import { mainMenus } from '../writer/EditorChrome.jsx'
import { ago } from '../writer/settings.js'
import { Icon } from '../writer/parts.jsx'
import { PARAMS, defaults, clampParam, randomParams } from './params.js'
import { buildGlyph, canDraw, letterNib, emptyGlyph, glyphName, letterKind, centreLine, strokesOf } from './engine/index.js'
import './unite.js'
import { layoutText, findItem, paramsFor, caretAt } from './layout.js'
import { splineOverride, outlineOverride, nibAt, setKnotNibs, setKnotProp, applyNamedNib, detachNamedNib } from './edit.js'
import { stringToSVG, downloadSVG } from './exportSvg.js'
import { recipeFor } from './recipe.js'
import { writeGlyphsText } from './glyphsFile.js'
import { key as nodeKey, rounded } from './glyph.js'
import { newMotion, paramsAt, setKey } from './motion.js'
import { newProject, LAYERS, fontGlyphs, addGlyphs, FONT_TAB, tabsOf, setTabText, selectTab, openTab, closeTab, moveTab } from './project.js'
import { countFiles, findFile, findSample, projectOf, saveProject } from './typeFiles.js'
import { VersionsHost, openVersions } from '../editor/files/Autosave.jsx'
import CodeEditor from './views/CodeEditor.jsx'
import Editor from './views/Editor.jsx'
import RailSections from './RailSections.jsx'
import { EditBar, FontBar, narrow } from './LeftBar.jsx'
import FontView from './views/FontView.jsx'
import FontWindow from './FontWindow.jsx'
import { layersOf, stateOf, duplicateLayer, activateLayer, removeLayer, renameLayer, toggleGhost, ghostsOf, transformContours, transformStrokes, alignContours } from './letterState.js'
import TimelineDock from '../editor/shell/frame/TimelineDock.jsx'
import Transport from '../editor/nav/Transport.jsx'
import ModalSearchHost from '../editor/search/ModalSearchHost.jsx'
import WindowShortcuts from '../editor/shell/windows/WindowShortcuts.jsx'
import { createTuneStore } from '../tune/tune.js'
import { TuneRail, TuneStage } from '../tune/TuneMode.jsx'
import { letterForm, tunedContours } from './tuneLetter.js'

/* THE TUNE MODE ON A LETTER (plan 72 3.2): the screen's own visit of src/tune/'s mode, fed by Type as the Editor feeds a
   layer's (./tuneLetter.js). `owner` is the letter */
const tune = createTuneStore()

/* the tools and their keys, the dock's six groups (plan 91 12.16): tools.js; the dock: TypeDock.jsx */
/* Code's key: the lab's 3 (it was Code's view key; nothing else wants it now) */
const CODE_KEY = '3'
/* the canvas's 7 layers (the lab's LAYER_LIST, word for word): the zoom menu's show and hide rows (plan 68 2.3) */
const LAYER_LIST = [['grid', 'Grid', 'G'], ['metrics', 'Metrics', 'M'], ['fill', 'Fill'], ['outline', 'Outline'], ['skeleton', 'Skeleton'], ['sections', 'Cross-sections'], ['handles', 'Handles']]
/* the zoom's look in the rail's second row, lit while its menu is open (Write's RAIL_ZOOM_LIT, plan 66 1.2) */
const RAIL_ZOOM_LIT = 'font-sans bg-transparent hover:bg-field [&_.kol-dd-caret--kolbox]:text-text aria-expanded:bg-(--fxr-accent-selected) aria-expanded:text-(--fxr-accent-on-selected) aria-expanded:[&_.kol-dd-caret--kolbox]:text-(--fxr-accent-on-selected)'

/* the project on the address: #/type/<id>, a file of kind type or one of the Library's samples (ship:type:<slug>). A
   sample, the bare #/type and an unknown id open a project that is not a file yet: its first change makes it one (a
   sample's under its own name) and the address names it, as a new document in Write is made on its first save */
const idOf = () => { const m = /^#\/type\/([^/?]+)/.exec(window.location.hash); return m ? decodeURIComponent(m[1]) : null }
const freshId = () => `t-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`
function openProject() {
  const id = idOf()
  const file = id && findFile(id)
  if (file) return { project: projectOf(file), stored: true }
  const sample = id && findSample(id)
  if (sample) return { project: { ...structuredClone(sample), id: freshId(), created: Date.now(), updated: Date.now() }, stored: false }
  return { project: newProject(`Untitled ${countFiles() + 1}`, { id: freshId() }), stored: false }
}
/* the address names the file, and its tab is added or lit (plan 77 10.1) with the screen kept mounted */
const here = (id) => { window.history.replaceState(window.history.state, '', `${window.location.pathname}${window.location.search}#/type/${encodeURIComponent(id)}`); adoptAddress() }

/* the canvas's 7 layers are this viewer's, not the project's: kept in this browser, with the construction's opacity
   beside them (plan 73 5.2: `construction`, 0 to 100) */
const LAYERS_KEY = 'kol-typelab-layers'
const readLayers = () => { try { return { ...LAYERS, construction: 100, ...JSON.parse(localStorage.getItem(LAYERS_KEY) ?? '{}') } } catch { return { ...LAYERS, construction: 100 } } }

/* the screen's menus under the wave mark (MenuMain), as Write publishes its own */
function MainMenu({ menus }) {
  useMainMenu({ menus: mainMenus(menus), app: appRows({ mode: 'type' }) })
  return null
}

/* THE RULER (2.1): the Editor's own (CanvasRuler, both bars) over a view that has measures, in font units: its frame is
   an em (1000 units) wide from the letter's origin, its zero on the baseline. `font` { z, x, y } is the view's
   transform. The view sits inside the bars (18, CanvasView's RULER), so nothing it draws runs under them. Decided for
   review: the zero on the origin and the baseline, as Glyphs measures */
const RULER = 18
/* the info boxes' foot above the canvas's bottom: clear of the dock (plan 91 12.10) */
const INFO_BOTTOM = 72
function TypeRuler({ font }) {
  const box = useRef(null)
  return (
    <div ref={box} className="kol-design-editor pointer-events-none absolute inset-0 z-10" data-type-ruler>
      {font && <div data-canvas-frame className="absolute" style={{ left: RULER + font.x, top: RULER + font.y, width: 1000 * font.z, height: 0 }} />}
      {font && <CanvasRuler containerRef={box} virtualWidth={1000} view={font} />}
    </div>
  )
}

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

  const { text, locks, overrides, focus } = project
  /* THE TABS (plan 91 12.14): the Font tab, the overview, then the edit tabs, each a string (project.js) */
  const { tabs, tab } = tabsOf(project)
  const inFont = tab === FONT_TAB
  /* the letters' own values (plan 87 3.2): side-bearings and any Shape value a letter holds apart from the font's */
  const own = useMemo(() => project.own || {}, [project.own])
  /* a project saved before a parameter existed reads that parameter's default (plan 71 2.1: the nib's numbers); the
     project itself is not rewritten */
  const baseParams = useMemo(() => ({ ...defaults(), ...project.params }), [project.params])
  const motion = project.motion || newMotion()
  const set = useCallback((k) => (v) => update((p) => ({ ...p, [k]: typeof v === 'function' ? v(p[k]) : v })), [update])
  const setText = (v) => update((p) => setTabText(p, typeof v === 'function' ? v(p.text) : v))
  const setParams = set('params'), setLocks = set('locks'), setOverrides = set('overrides'), setFocus = set('focus'), setMotion = set('motion')

  /* ONE STAGE (plan 91 12.14, audit 2026-12-03): every tab but Font draws the edit view (views/Editor.jsx), whatever the
     tool, Knot and Animate included; the string's old canvas (canvas/Canvas.jsx, its mono card) is not drawn in Type.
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
    ? Math.round(Math.max(...Array.from({ length: 17 }, (_, i) => Math.max(...layoutText(text, paramsAt(baseParams, motion, i / 16), locks, overrides, own).lines.map((l) => l.width)))))
    : undefined), [inMotion, motion, baseParams, text, locks, overrides, own])
  const keyed = (k) => motion.tracks.some((x) => x.id === k)
  const keyParam = (k, v = params[k]) => setMotion((m) => setKey(m || newMotion(), k, PARAMS[k].label, Math.round(t * 1000) / 1000, v))

  /* the string and the letter in work */
  const layout = useMemo(() => layoutText(text, params, locks, overrides, own), [text, params, locks, overrides, own])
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
  const target = liveCh
  /* ONE EDIT VIEW (plan 91 12.14): a glyph is always made live where it stands in its tab's string, the string drawn round
     it; never alone in another view. From the letter already live the view keeps its zoom and moves to the new one;
     from the string canvas it opens at the string's own place; else the string is fitted to the stage (`fitWord`) */
  const stageRef = useRef(null)
  const fitWord = (it) => {
    const r = stageRef.current?.getBoundingClientRect()
    if (!r) return null
    const w = r.width - RULER, h = r.height - RULER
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
    const w = r.width - RULER, h = r.height - RULER - INFO_BOTTOM - 108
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
    const g = opts.all ? glyphOf(ch) : null
    setEdSel(g ? g.contours.flatMap((c, ci) => c.map((_, ni) => nodeKey(ci, ni))) : [])
    setZoomTo(null)
    /* a letter the engine has no centre line for opens empty with the pen, to be drawn (plan 87 1.2) */
    if (!canDraw(ch) && !overrides[ch] && tool !== 'type') setTool('pen')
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
    if (id === 'type') { setTool('type'); setCaret(text.length); setCaretOn(!liveCh); return }
    if (id === 'select') { setTool('select'); setCaretOn(false); return }
    const ch = ensureTarget()
    if (!ch) return
    if (id === 'knot' && !overrides[ch] && letterKind(ch, null) === 'stroke') setOverrides((o) => ({ ...o, [ch]: splineOverride(glyphOf(ch)) }))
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
    const g = buildGlyph(edCh, p, { kind: 'spline', strokes: strokesOf(contours, glyph, p) })
    return { d: g?.d ?? '', dx: glyph.skeletonShift - (g?.skeletonShift ?? glyph.skeletonShift) }
  }, [edGlyph, edCh])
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
    if (kind === 'stroke') setOverrides((o) => ({ ...o, [focus]: { kind: 'spline', strokes: strokesOf(value.contours, glyph, p), shift: glyph.skeletonShift, advance: glyph.advance } }))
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
  const edUndo = () => {
    if (removedLive) {
      const r = removed
      update((p) => ({ ...p, layers: putBack(p.layers, r.ch, r.layers), overrides: putBack(p.overrides, r.ch, r.ov), own: putBack(p.own, r.ch, r.own) }))
      setRemoved(null); setEdSel([])
      return
    }
    if (batchLive) {
      setOverrides((o) => { const rest = { ...o }; batch.chs.forEach((ch) => { const ov = hist[ch].past.at(-1); if (ov) rest[ch] = ov; else delete rest[ch] }); return rest })
      setHist((x) => ({ ...x, ...Object.fromEntries(batch.chs.map((ch) => [ch, { past: x[ch].past.slice(0, -1), future: [overrides[ch] ?? null, ...x[ch].future] }])) }))
      setBatch(null); setEdSel([])
      return
    }
    const h = hist[hk]
    if (!h?.past.length) return
    edRestore(h.past[h.past.length - 1]); setEdSel([])
    setHist((x) => ({ ...x, [hk]: { past: h.past.slice(0, -1), future: [hOv ?? null, ...h.future] } }))
  }
  const edRedo = () => {
    const h = hist[hk]
    if (!h?.future.length) return
    edRestore(h.future[0]); setEdSel([])
    setHist((x) => ({ ...x, [hk]: { past: [...h.past, hOv ?? null], future: h.future.slice(1) } }))
  }
  /* one step for one gesture (a nib's drag): the letter as it was before it */
  const pushHist = () => setHist((h) => ({ ...h, [hk]: { past: [...(h[hk]?.past || []), hOv ?? null], future: [] } }))
  /* History's Generated (the lab's): back to the generated letter, as a step undo walks back */
  const edGenerated = edOv && canDraw(focus) && !project.source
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
  const expandStroke = () => { const ch = ensureTarget(); if (ch) expandLetters([ch]) }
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
    tune.open({ mode: t?.mode ?? 'modify', settings: t?.settings, amount: t?.amount ?? 100, form: letterForm(g), source: t?.source?.kind === 'file' ? t.source : { kind: 'letter' }, owner: { ch } })
  }
  const tuneDone = (r) => {
    const ch = tune.get()?.owner?.ch
    const { cur, base, g } = ch ? tuneBase(ch) : {}
    const contours = g && tunedContours(r, g)
    if (!contours?.length) return
    setHist((h) => ({ ...h, [ch]: { past: [...(h[ch]?.past || []), cur ?? null], future: [] } }))
    setOverrides((o) => ({ ...o, [ch]: { kind: 'outline', contours, advance: g.advance, prev: base ?? null, tune: { mode: r.mode, settings: r.settings, amount: r.amount, ...(r.source?.kind === 'file' ? { source: r.source } : {}) } } }))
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
  /* an imported font writes back its own glyphs (plan 68 3.2: the export opens again with the same count); a project
     drawn here writes every letter it draws */
  const exportGlyphs = () => {
    const glyphs = (project.source ? Object.keys(overrides) : glyphList).map((c) => {
      const ov = overrides[c]
      const g = ov?.kind === 'outline' ? ov : canDraw(c) || ov ? buildGlyph(c, paramsFor(c, baseParams, locks, own), ov) : null
      /* a glyph with no shape yet is written too, empty (plan 91 12.13) */
      return { name: project.source?.names?.[c] ?? glyphName(c), char: c, advance: (g ?? emptyGlyph(baseParams)).advance, contours: g?.contours ?? [] }
    }).filter(Boolean)
    const out = writeGlyphsText({ family: project.name, upm: 1000, metrics: { ascender: baseParams.ascender, capHeight: baseParams.capHeight, xHeight: baseParams.xHeight, descender: baseParams.descender }, glyphs })
    const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(new Blob([out], { type: 'text/plain' })), download: `${project.name.replace(/[^\w-]+/g, '-')}.glyphs` })
    a.click()
    setTimeout(() => URL.revokeObjectURL(a.href), 1000)
  }
  const openNew = () => switchTo(newProject(`Untitled ${countFiles() + 1}`, { id: freshId() }))
  const rename = async () => { const n = (await askPrompt({ title: 'Rename', value: project.name, placeholder: 'Project name', action: 'Rename' }))?.trim(); if (n) update((p) => ({ ...p, name: n })) }
  const duplicate = () => switchTo(newProject(`${project.name} copy`, { ...structuredClone(project), id: freshId(), name: `${project.name} copy`, pinned: false, created: Date.now(), updated: Date.now() }))
  const projectRows = [['New project…', openNew], ['Rename…', rename], ['Duplicate', duplicate], '-', ['Font settings…', () => setFontOpen(true)], '-', ['Export SVG', exportSvg], ['Export Glyphs file', exportGlyphs], '-', ['Version history…', saved ? openVersions : null], '-', ['Back to library', () => { window.location.hash = '#/library' }]]

  /* UNDO and REDO: the letter in work's point history (the lab has no other), on their keys and in the Edit menu, as
     the Editor has them; the points canvas answers the keys itself while it is on */
  const canUndo = removedLive || batchLive || !!hist[hk]?.past.length
  const canRedo = !!hist[hk]?.future.length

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
      if (e.metaKey || e.ctrlKey || e.altKey) return
      if (tool === 'type' && e.key === 'Escape') { e.preventDefault(); setTool('select'); setCaretOn(false); return }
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
      if (e.code === 'KeyS') { e.preventDefault(); setKeysOpen((o) => !o); return }
      if (e.code === 'BracketLeft') { e.preventDefault(); setLeft((v) => !v); return }
      if (e.code === 'BracketRight') { e.preventDefault(); setRight((v) => !v); return }
      const k = e.key.toLowerCase()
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

  /* ⌘K: fxr's search modal with the lab's commands (plan 68 2.4), sent as Home sends it; S: fxr's sheet with the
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
  const knotOv = tool === 'knot' && target && !inFont ? overrides[target] : null
  const knotGlyph = knotOv?.kind === 'spline' ? glyphOf(target) : null
  const picks = knotGlyph ? edSel.map((k) => k.split(':').map(Number)).filter(([s, k]) => knotOv.strokes[s]?.knots[k]) : []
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
    reset: () => { editOv((o) => setKnotNibs(o, picks, () => null)) },
    /* the end each picked end knot draws with: its own, the letter's, else the nib's own outline or the flat cut */
    ends: endPicks.map(([s, k]) => { const kn = knotOv.strokes[s].knots[k]; return kn.end ?? pickedParams.ends ?? (kn.nib || pickedParams.nib ? 'round' : 'flat') }),
    setEnd: (v) => { editOv((o) => setKnotProp(o, endPicks, 'end', v)) },
    joins: cornerPicks.map(([s, k]) => knotOv.strokes[s].knots[k].join ?? 'miter'),
    setJoin: (v) => { editOv((o) => setKnotProp(o, cornerPicks, 'join', v === 'miter' ? null : v)) },
  } : null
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
     units, and the item under it; the Text tool's press places the caret there, Select's double press on another glyph
     makes it the live one */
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
    if (tool !== 'select' || !font || !ctxItem) return
    const p = strAt(e), l = lineAt(p.y)
    const it = l.items.find((x) => p.x >= x.x && p.x < x.x + x.advance)
    if (!it || it.i === ctxItem.i || (it.kind !== 'glyph' && it.kind !== 'box')) return
    e.stopPropagation()
    goIn(it.ch, { i: it.i })
  }
  const caretMark = tool === 'type' && caretOn && font && ctxItem ? (() => {
    const c = caretAt(layout, caret), z = font.z
    const x = font.x + (c.x - ctxItem.x) * z, y0 = font.y - (baseParams.ascender + c.y - ctxItem.y) * z, y1 = font.y - (baseParams.descender + c.y - ctxItem.y) * z
    return <span aria-hidden data-caret className="pointer-events-none absolute w-px bg-accent" style={{ left: x, top: y0, height: y1 - y0 }} />
  })() : null
  /* THE ONE STAGE (plan 91 12.14): the edit view for every tool (Node and Knot pick points as Select does) and in Animate,
     where it draws at the playhead; a tab with no glyph yet draws it empty, its caret waiting */
  const stage = <><div ref={edBox} className="absolute inset-0 top-4.5 left-4.5" onDoubleClickCapture={liveAt}>
    <Editor key={`${tab}/${inPlace?.i ?? ''}`} ch={edCh} kind={edGlyph.kind} ink={edGlyph.kind === 'stroke' ? edInk : null} bearings={[edGlyph.glyph.lsb, edGlyph.glyph.rsb]} contours={edGlyph.contours} advance={edGlyph.advance} params={params} tool={tool === 'node' || tool === 'knot' || !edCh ? 'select' : tool} sel={edSel} onSel={setEdSel}
      onCommit={edCommit} onUndo={edUndo} onRedo={edRedo} fitKey={fitKey} zoomTo={zoomTo} onView={onView} start={inPlace} context={context} ghosts={ghosts[edCh]} onPen={setEdPen} infoBottom={INFO_BOTTOM} numbers={letterNums} />
    {/* the Text tool over the edit view: a press places the caret in the string */}
    {tool === 'type' && <div className="absolute inset-0 cursor-text" data-text-layer onPointerDown={placeCaret}>{caretMark}</div>}
  </div><TypeRuler font={font} /></>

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
  const railRow = <>
    {/* Design and Animate, always (plan 70 1.3): Animate opens the timeline under the canvas, Design closes it */}
    <TabsRow variant="kolbox" size="md" tabs={[{ value: 'design', label: 'Design' }, { value: 'animate', label: 'Animate' }]} value={propTab} onChange={setPropTab} className="bg-transparent!" />
    <span className="flex-1" />
    <Dropdown variant="kolbox" tone="grey" ariaLabel="Zoom" value={`${Math.round(zoom * 100)}%`}
      menu={(z) => <MenuZoom {...z} zoom={zoom} onZoom={zoomSet} rows={zoomRows} groups={[showRows, constructionRows]} under select />}
      className={`${RAIL_ZOOM_LIT} shrink-0 pl-1!`} />
  </>

  /* ANIMATE'S TIMELINE (plan 68 2.3, plan 70 1.3): fxr's timeline dock under the canvas, the lab's tracks on it (a track a
     parameter, its keys in seconds), and fxr's transport with the lab's To the start, Stop and Loop on its top edge at
     the left, where the Editor stands its transport over its timeline. The dock's panel button closes it, as Design does */
  const dur = motion.duration
  const setLoop = (on) => setMotion((m) => ({ ...(m || newMotion()), loop: on }))
  const writeKeys = (id, keys) => setMotion((m) => ({ ...m, tracks: m.tracks.map((x) => (x.id === id ? { ...x, keys } : x)) }))
  const timeline = inMotion && (
    <div className="relative" data-type-timeline>
      <div className="absolute bottom-full left-2 mb-2" data-transport>
        <Transport variant="kolbox" transport playing={playing} time={t * dur} loop={motion.loop} loopLength={dur} rewindLabel="To the start"
          onPlay={setPlaying} onRewind={() => setT(0)} onStop={() => { setPlaying(false); setT(0) }} onLoop={setLoop}
          onLoopLength={(n) => n >= 1 && n <= 60 && setMotion((m) => ({ ...(m || newMotion()), duration: n }))} timeline />
      </div>
      <TimelineDock variant="kolbox" title={project.name} time={t * dur} duration={dur} playing={playing} loop={motion.loop}
        tracks={motion.tracks.map((x) => ({ id: x.id, name: x.label, keyframes: x.keys.map((k) => k.t * dur) }))}
        onSeek={(s) => setT(Math.min(1, Math.max(0, s / dur)))} onPlay={setPlaying} onLoop={setLoop}
        onKeyMove={(tr, i, s) => writeKeys(tr.id, motion.tracks.find((x) => x.id === tr.id).keys.map((k, j) => (j === i ? { ...k, t: Math.round(Math.min(1, Math.max(0, s / dur)) * 1000) / 1000 } : k)).sort((a, b) => a.t - b.t))}
        onKeyDelete={(tr, i) => writeKeys(tr.id, motion.tracks.find((x) => x.id === tr.id).keys.filter((_, j) => j !== i))}
        onClose={() => setPropTab('design')} />
    </div>
  )

  /* THE DOCK (plan 91 12.16): Glyphs' six groups, TypeDock.jsx */
  const dock = <TypeDock tool={tool} onPick={pickTool} />

  /* the lab's commands (its palette's rows, word for word), fxr's search's while the screen is on; Home, Settings and
     Shortcuts are fxr's own there already; the tools, Code and Animate come in by their menus */
  const commands = [
    ['Randomise parameters', randomise],
    ['Reset parameters', resetParams],
    ['Export SVG', exportSvg],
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
      ['Code', () => setCodeOn((o) => !o), CODE_KEY, codeOn], ['Animate', () => setPropTab((p) => (p === 'animate' ? 'design' : 'animate')), '', inMotion],
      '-', ['Left rail', () => setLeft((v) => !v), '[', left], ['Right rail', () => setRight((v) => !v), ']', right],
      '-', ...LAYER_LIST.map(([k, label, key]) => [label, () => toggleLayer(k), key ?? '', !!layers[k]]),
    ]],
    ['Tools', [...TOOLS.map((x) => [x.label, () => pickTool(x.id), x.kbd, tool === x.id]), '-', ['Tune', openTune], '-', ['Expand stroke', expandable(target) ? expandStroke : null], ['Expand all', [...text].some((c) => c.trim() && expandable(c)) ? expandAll : null],
      /* the resets the rail's "<letter> is drawn" section held (audit 2026-12-03: the rail holds the glyph's panels only) */
      '-', ['Reset to spline', drawnOv?.kind === 'outline' && drawnOv.prev ? () => resetTo(target, 'spline') : null], ['Reset to generated', drawnOv ? () => resetTo(target, 'generated') : null]]],
  ]
  const fileAt = useRef(null)
  const [fileOpen, setFileOpen] = useState(false)
  const header = (
    <RailHeader size="sm"
      title={(
        <span ref={fileAt} className="-my-px -ml-1.5 flex min-w-0 max-w-[calc(100%+0.375rem)]">
          <ButtonSplit variant="kolbox" tone="ghost" menuLabel="Project menu" aria-expanded={fileOpen}
            onClick={() => setFileOpen((o) => !o)} onMenu={() => setFileOpen((o) => !o)}
            className={`min-w-0 [&>button]:px-[5px]! [&>button:first-child]:min-w-0 ${fileOpen ? 'is-open' : ''}`}>
            <span className="truncate">{project.name}</span>
          </ButtonSplit>
        </span>
      )}
      subtitle={<span role="status" className="flex items-center gap-1">{failed ? 'Not saved' : saved ? <><Icon name="check" size={14} />Saved {ago(saved)}</> : 'Not saved yet'}</span>}
      actions={<Tooltip label="Hide the left rail" shortcut="[" placement="bottom" triggerClassName="mt-1 mr-2 inline-flex"><Button variant="kolbox" iconOnly="panel-left" aria-label="Hide the left rail" onClick={() => setLeft(false)} iconSize={16} /></Tooltip>} />
  )
  /* the Font tab's selected glyph's numbers, for the left bar's foot (as letterNums is for the letter in work) */
  const fontGlyph = fontSel ? glyphOf(fontSel) ?? emptyGlyph(paramsFor(fontSel, params, locks, own)) : null
  const fontNums = fontGlyph ? {
    lsb: fontGlyph.lsb, rsb: fontGlyph.rsb, width: fontGlyph.advance,
    setLsb: (v) => setOwnOf(fontSel, { sbL: Math.round(v) }),
    setRsb: (v) => setOwnOf(fontSel, { sbR: Math.round(v) }),
    setWidth: (v) => setOwnOf(fontSel, { sbR: Math.round(v - fontGlyph.advance + fontGlyph.rsb) }),
  } : null
  /* GLYPHS' TABS (plan 91 12.14): fxr's own bar across the top of the canvas, KOL's TabsDocument, kept in the file. Font
     first and never closed; each edit tab titled by its string. Measured from Glyphs (12.14's table): the bar 28, the
     tabs sharing its width, the type 10, no glyph */
  const tabDrag = useRef(null)
  const tabBar = (
    <div onDragOver={(e) => tabDrag.current && e.preventDefault()}
      onDrop={(e) => { const id = tabDrag.current; tabDrag.current = null; const at = [...e.currentTarget.querySelectorAll('[role=tab]')].indexOf(e.target.closest?.('[role=presentation]')?.querySelector('[role=tab]')); const over = at > 0 ? tabs[at - 1]?.id : null; if (id) update((p) => moveTab(p, id, over)) }}
      data-type-tabs>
      <TabsDocument ariaLabel="Type tabs" value={tab} onChange={(v) => update((p) => selectTab(p, v))}
        tabs={[{ value: FONT_TAB, label: 'Font' }, ...tabs.map((t) => ({ value: t.id, label: t.text.replace(/\n/g, ' ') || ' ' }))]}
        onClose={(v) => v !== FONT_TAB && update((p) => closeTab(p, v))} closeLabel="Close tab" onNew={() => update((p) => openTab(p, ''))} newLabel="New tab"
        onTabDragStart={(e, t) => { tabDrag.current = t.value; e.dataTransfer.effectAllowed = 'move' }}
        className="h-7! [--kol-doctabs-size:10px] [&_.kol-tabs-document-glyph]:hidden [&>.kol-tabs-document-tab]:flex-1 [&>.kol-tabs-document-tab]:justify-center [&>.kol-tabs-document-tab:first-child_.kol-tabs-document-slot]:invisible" />
    </div>
  )
  /* THE BAR UNDER THE CANVAS (plan 91 12.10, his ruling 5): of Glyphs' bar only what Type owns: the preview at the left
     (Space held, kept on), the size as a stepper at the right; both 24, 8 off the canvas's foot, 12 in (the preview
     12 past the ruler). The construction's numbers (Dimension, mono) take the UI sans here: no mono in Type (12.10) */
  const [previewOn, setPreviewOn] = useState(false)
  const showOnly = held || previewOn
  const editBar = !inFont && !inMotion && (
    <>
      <span className="absolute bottom-2 left-[30px] z-20" data-edit-bar="preview">
        <Tooltip label="Preview" shortcut="Space"><Button variant="kolbox" iconOnly="eye-on" aria-label="Preview" aria-pressed={previewOn} onClick={() => setPreviewOn((v) => !v)}
          className={previewOn ? 'bg-(--fxr-accent-selected)! text-(--fxr-accent-on-selected)!' : ''} /></Tooltip>
      </span>
      <span className="absolute right-3 bottom-2 z-20 flex h-6 items-center rounded-[6px] bg-panel" data-edit-bar="size">
        <Button variant="kolbox" iconOnly="minus" aria-label="Zoom out" onClick={() => zoomSet(zoom / 1.2)} />
        <span className="min-w-10 text-center font-sans text-[11px] leading-4 text-text" data-zoom-value>{Math.round(zoom * 100)}%</span>
        <Button variant="kolbox" iconOnly="plus" aria-label="Zoom in" onClick={() => zoomSet(zoom * 1.2)} />
      </span>
    </>
  )

  return (
    <div className="h-full overflow-hidden [&_[data-canvas]]:min-w-[200px]" data-type-screen>
      <MainMenu menus={menus} />
      <SwitcherTools items={[{ value: FONT_TAB, icon: 'font', label: 'Font home' }]} value={inFont ? FONT_TAB : null}
        onSelect={() => update((p) => (tabsOf(p).tab === FONT_TAB ? backToEdit(p) : selectTab(p, FONT_TAB)))} />
      <ModalSearchHost mode="type" shortcuts={sheet} menus={[...mainMenus([...menus, ['Commands', commands]]), { label: 'FXR', groups: [appRows({ mode: 'type' })] }]} />
      {keysOpen && <WindowShortcuts sections={sheet} onClose={() => setKeysOpen(false)} />}
      {/* THE FONT WINDOW (plan 87 3.3): what describes the whole font, Glyphs' Font Info */}
      {fontOpen && <FontWindow onClose={() => setFontOpen(false)} lab={{ params, setParam, randomise, resetParams, paramLocks, toggleParamLock, setNib: (on) => setParams((p) => ({ ...p, nib: on })), setEnds: (v) => setParams((p) => ({ ...p, ends: v })), nibs, addNib, setNamed, removeNib, project, update, focus, target, lockOn, toggleLock }} />}
      <MenuFile anchor={fileAt} open={fileOpen} onClose={() => setFileOpen(false)} groups={mainMenus([['File', projectRows]])[0].groups} />
      {/* File › Version history… (plan 77 W1): the versions saveProject keeps; Restore puts one back, which autosave writes */}
      <VersionsHost fileId={saved ? project.id : null} onRestore={(v) => setProject({ ...projectOf(v.item), updated: Date.now() })} />
      <EditorShell
        left={left && (
          <RailResize token="kol-kolbox-rail-left" side="left">
            <Rail side="left" aria-label="Glyphs" header={header}>
              {/* GLYPHS' LEFT BAR (plan 91 12.12): the overview's sets and the selected glyph in the Font tab, the glyphs to
                  put in the string in an edit tab (LeftBar.jsx) */}
              {inFont
                ? <FontBar list={glyphs} pick={barPick} onPick={setBarPick} search={barSearch} onSearch={setBarSearch}
                  glyph={glyphs.find((g) => g.char === fontSel)} nums={fontNums} label={labels[fontSel]} onLabel={(k) => fontSel && setLabel(fontSel, k)} />
                : <EditBar list={glyphs} tiles={tiles} params={baseParams} pick={barPick} search={barSearch} onSearch={setBarSearch}
                  view={barView} onView={setBarView} live={liveCh} onPress={putGlyph} />}
            </Rail>
          </RailResize>
        )}
        right={(codeOn || right || tuning) && (
          <>
            {/* CODE (plan 70 1.4, plan 71 1.2): the recipe in a rail beside the canvas at its right edge, its edge dragged as
                the other rails' are (its own token, kept across reloads); it gives way before the canvas goes under 200 */}
            {codeOn && (
              <div data-code-editor className="flex min-w-0 shrink [&>[data-rail-size]]:min-w-0 [&>[data-rail-size]]:shrink">
                <RailResize token="kol-kolbox-rail-code" side="right"><CodeEditor name={codeCh} recipe={recipe} /></RailResize>
              </div>
            )}
            {/* in the tune mode its rail takes the parameters' place, under the rail's top (account, Preview, Export) */}
            {tuning && (
              <RailResize token="kol-kolbox-rail-right" side="right">
                <RailTop.Provider value={<RightRailTop onPreview={() => window.open(URL.createObjectURL(new Blob([stringToSVG(layout, params)], { type: 'image/svg+xml' })), '_blank', 'noopener')} onExport={exportSvg} />}>
                  <TuneRail store={tune} onDone={tuneDone} onCancel={tune.end} />
                </RailTop.Provider>
              </RailResize>
            )}
            {right && !tuning && (
              <RailResize token="kol-kolbox-rail-right" side="right">
                <Rail side="right" aria-label="Parameters" header={<RightRailTop row={railRow} onPreview={() => window.open(URL.createObjectURL(new Blob([stringToSVG(layout, params)], { type: 'image/svg+xml' })), '_blank', 'noopener')} onExport={exportSvg} />}>
                  {/* the sections under the two top rows: plan 68 2.2 (RailSections.jsx) */}
                  <RailSections lab={{
                    inside: !inFont && !!liveCh, kind: target ? letterKind(target, overrides[target]) : null, propTab, params, baseParams, setParam, randomise, resetParams, locks, lockOn, toggleLock, target, focus,
                    project, update, motion, setMotion, keyed, keyParam, t, setT, playing, setPlaying, layers, setLayers, toggleLayer,
                    edGlyph, edPen, edSel, setEdSel, edCommit, hist, overrides, setOverrides, resetTo,
                    edUndo, edRedo, edGenerated, paramLocks, toggleParamLock, setNib: (on) => setParams((p) => ({ ...p, nib: on })), setEnds: (v) => setParams((p) => ({ ...p, ends: v })),
                    knotPick, nibs, addNib, setNamed, removeNib, openTune, expandStroke: expandable(target) ? expandStroke : null,
                    letterCh, letterNums, transform, align, layerOps, openFont: () => setFontOpen(true),
                  }} />
                </Rail>
              </RailResize>
            )}
          </>
        )}
        canvasFooter={timeline}
        /* the dock holds the toolbar slot at both depths in Design. Animate shows the transport and the timeline only, as
           the Editor does with its timeline open: its tools are design tools (plan 71 1.1) */
        toolbar={inMotion || inFont ? null : dock}>
        <div className="flex h-full min-h-0 flex-col">
        {tabBar}
        <div ref={stageRef} className={`relative min-h-0 flex-1 overflow-hidden [&_[data-mark=dimension]_text]:font-sans! ${inMotion ? 'pb-(--kol-kolbox-timeline-h)' : ''}`} data-type-stage={inFont ? 'font' : 'edit'}>
          {/* the Font tab: the overview (plan 91 12.9) */}
          {inFont && <FontView shown={narrow(glyphs, barPick, barSearch)} total={glyphs.length} tiles={tiles} params={baseParams} labels={labels} selected={fontSel}
            onSelect={setFontSel} onOpen={openGlyph} size={cellSize} onSize={setCellSize} onAdd={addGlyph} onRemove={removable(fontSel) ? () => removeGlyph(fontSel) : null} />}
          {/* the construction's opacity on every mark but the letters (plan 73 5.2); Space held hides all but the letters and
              fills them (the frame's line too), controls included; the ruler is chrome and stays */}
          {!inFont && <div className={`relative isolate h-full [&_[data-mark]:not([data-mark=form])]:opacity-(--kol-type-construction) ${showOnly ? '[&_svg]:invisible [&_[data-type-ruler]_svg]:visible [&_[data-mark=form]]:visible [&_[data-mark=form]]:fill-(--color-construction-form) [&_[data-mark=form]]:[fill-opacity:1] [&_[data-mark=form]]:stroke-none [&_[data-frame]]:border-transparent' : ''}`}
            style={{ '--kol-type-construction': (layers.construction ?? 100) / 100 }} data-space-held={showOnly || undefined}>{stage}</div>}
          {editBar}
          {/* mounted only while a visit is open: its board's Space is its own, Type's Space is Type's (plan 73 5.2) */}
          {tuning && <TuneStage store={tune} onCancel={tune.end} />}
        </div>
        </div>
      </EditorShell>
    </div>
  )
}
