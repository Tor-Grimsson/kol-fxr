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
import { Button, ButtonSplit, Dropdown, Menu, TabsRow, toast } from '@kolkrabbi/kol-component'
import EditorShell from '../editor/shell/frame/EditorShell.jsx'
import { ToolRail } from '../editor/shell/frame/ToolRail.jsx'
import Rail from '../editor/nav/Rail.jsx'
import RailHeader from '../editor/nav/RailHeader.jsx'
import RailResize from '../editor/app/RailResize.jsx'
import LabeledControlSection from '../editor/nav/LabeledControlSection.jsx'
import NavRow from '../editor/ui/NavRow.jsx'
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
import { buildGlyph, canDraw, letterNib } from './engine/index.js'
import './unite.js'
import { layoutText, findItem, paramsFor } from './layout.js'
import { splineOverride, outlineOverride, moveKnot, setKnotType, insertKnot, moveNode, setSmooth, nibAt, setKnotNibs, setKnotProp, applyNamedNib, detachNamedNib } from './edit.js'
import { stringToSVG, downloadSVG } from './exportSvg.js'
import { recipeFor } from './recipe.js'
import { writeGlyphsText } from './glyphsFile.js'
import { key as nodeKey, rounded } from './glyph.js'
import { newMotion, paramsAt, setKey } from './motion.js'
import { newProject, LAYERS } from './project.js'
import { countFiles, findFile, findSample, projectOf, saveProject } from './typeFiles.js'
import { VersionsHost, openVersions } from '../editor/files/Autosave.jsx'
import Canvas from './canvas/Canvas.jsx'
import CodeEditor from './views/CodeEditor.jsx'
import Editor from './views/Editor.jsx'
import RailSections, { Mark } from './RailSections.jsx'
import FontWindow from './FontWindow.jsx'
import { layersOf, stateOf, duplicateLayer, activateLayer, removeLayer, renameLayer, toggleGhost, ghostsOf, MATRIX, transformContours, transformStrokes, alignContours } from './letterState.js'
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

/* the lab's tools and keys (pages/Workspace.jsx), word for word, as ONE set in the Editor's dock (plan 70 1.1): Select,
   Type, a fold of Knot, Node, Pen and Add point, a fold of Rectangle and Ellipse. Glyphs: the Editor's dock's where it
   has the tool (pointer, pen-nib, square, pointer-node for its node select), the lab's elsewhere; the Type tool's is
   fxr's `tool-text` (the lab's `text-tool` is not in kol-icons) */
const T = {
  select: { id: 'select', icon: 'pointer', label: 'Select', kbd: 'V' },
  type: { id: 'type', icon: 'tool-text', label: 'Type', kbd: 'T' },
  knot: { id: 'knot', icon: 'bezier', label: 'Knot', kbd: 'K' },
  node: { id: 'node', icon: 'pointer-node', label: 'Node', kbd: 'N' },
  pen: { id: 'pen', icon: 'pen-nib', label: 'Pen', kbd: 'P' },
  add: { id: 'add', icon: 'plus', label: 'Add point', kbd: 'A' },
  rect: { id: 'rect', icon: 'square', label: 'Rectangle', kbd: 'R' },
  ellipse: { id: 'ellipse', icon: 'circle', label: 'Ellipse', kbd: 'O' },
}
const TOOLS = Object.values(T)
const fold = (more) => ({ ...more[0], more })
const DOCK = [T.select, T.type, fold([T.knot, T.node, T.pen, T.add]), fold([T.rect, T.ellipse])]
const MODE_OF = { knot: 'spline', node: 'classic' }
/* Code's key: the lab's 3 (it was Code's view key; nothing else wants it now) */
const CODE_KEY = '3'
/* the canvas's 7 layers (the lab's LAYER_LIST, word for word): the zoom menu's show and hide rows (plan 68 2.3) */
const LAYER_LIST = [['grid', 'Grid', 'G'], ['metrics', 'Metrics', 'M'], ['fill', 'Fill'], ['outline', 'Outline'], ['skeleton', 'Skeleton'], ['sections', 'Cross-sections'], ['handles', 'Handles']]
const LETTERS = 'abcdefghijklmnopqrstuvwxyz'.split('')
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
  /* the letters' own values (plan 87 3.2): side-bearings and any Shape value a letter holds apart from the font's */
  const own = useMemo(() => project.own || {}, [project.own])
  /* a project saved before a parameter existed reads that parameter's default (plan 71 2.1: the nib's numbers); the
     project itself is not rewritten */
  const baseParams = useMemo(() => ({ ...defaults(), ...project.params }), [project.params])
  const motion = project.motion || newMotion()
  const set = useCallback((k) => (v) => update((p) => ({ ...p, [k]: typeof v === 'function' ? v(p[k]) : v })), [update])
  const setText = set('text'), setParams = set('params'), setLocks = set('locks'), setOverrides = set('overrides'), setFocus = set('focus'), setMotion = set('motion')

  /* the depth (plan 70 1.2): 'string' or 'letter' (inside `focus`); Code's panel beside the canvas (1.4) */
  const [depth, setDepth] = useState('string')
  const [codeOn, setCodeOn] = useState(false)
  const [left, setLeft] = useState(true)
  const [right, setRight] = useState(true)
  const [tool, setTool] = useState(text ? 'select' : 'type')
  const [caret, setCaret] = useState(text.length)
  const [edited, setEdited] = useState(null)
  const [sel, setSel] = useState(null)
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
  const writeItem = edited != null ? findItem(layout, edited) : null
  const writeCh = writeItem?.kind === 'glyph' ? writeItem.ch : null
  const target = depth === 'string' ? writeCh : focus
  const mode = MODE_OF[tool] || 'generate'
  /* inside a letter it is always the points canvas (plan 83: V selects there, as Glyphs' does) */
  const points = depth === 'letter'
  const glyphOf = (ch) => (ch && (canDraw(ch) || overrides[ch]) ? buildGlyph(ch, paramsFor(ch, params, locks, own), overrides[ch]) : null)
  const fitTo = `${depth}/${focus}/${fitKey}/${left}/${right}/${widest}/${codeOn}`

  /* INTO a letter and back OUT to the string (plan 70 1.2). Plan 83: the letter is gone into where it stands in its word,
     at the string's own zoom and place, the word drawn round it (`inPlace`), `all` with its paths selected; back out the
     letter stays picked */
  const stringView = useRef(null)
  const [inPlace, setInPlace] = useState(null)
  const goIn = (ch, opts = {}) => {
    if (!ch) return
    const items = layout.lines.flatMap((l) => l.items)
    const it = opts.i != null ? findItem(layout, opts.i) : items.find((x) => x.kind === 'glyph' && x.ch === ch)
    const v = stringView.current
    setInPlace(it && v ? { i: it.i, ch, fitKey, z: v.z, x: v.x + it.x * v.z - RULER, y: v.y - it.y * v.z - RULER } : null)
    if (it) setEdited(it.i)
    setFocus(ch)
    const g = opts.all ? glyphOf(ch) : null
    setEdSel(g ? g.contours.flatMap((c, ci) => c.map((_, ni) => nodeKey(ci, ni))) : [])
    setDepth('letter'); setZoomTo(null)
    /* a letter the engine has no centre line for opens empty with the pen, to be drawn (plan 87 1.2) */
    if (!canDraw(ch) && !overrides[ch]) setTool('pen')
  }
  const goOut = () => { setDepth('string'); setSel(null); setEdSel([]); setTool('select'); setZoomTo(null) }

  const ensureTarget = () => {
    if (depth === 'letter') return focus
    if (writeCh) return writeCh
    const first = layout.lines.flatMap((l) => l.items).find((it) => it.kind === 'glyph')
    if (!first) return null
    setEdited(first.i)
    return first.ch
  }
  /* KNOT keeps a spline override; NODE asks first (the lab's words), then freezes the outline and keeps the spline.
     A point tool picked on the string goes into the letter in work first (plan 70 1.2); Type goes back out to the
     string, where the typing is (decided for review) */
  const pickTool = async (id) => {
    setSel(null)
    /* the tools are design tools: one picked in Animate goes back to Design, where the dock is (plan 71 1.1) */
    if (inMotion) setPropTab('design')
    if (id === 'type') { if (depth === 'letter') goOut(); setTool('type'); setCaret(text.length); return }
    if (id === 'select') { setTool('select'); return }
    const ch = ensureTarget()
    if (!ch) return
    if (id !== 'knot' && id !== 'node') { if (depth === 'string') goIn(ch); setTool(id); return }
    const g = glyphOf(ch)
    const cur = overrides[ch]
    if (id === 'knot') {
      /* the knots are edited on the string, the letter picked there (plan 83) */
      if (depth === 'letter') goOut()
      if (!cur) setOverrides((o) => ({ ...o, [ch]: splineOverride(g) }))
      setTool('knot')
      return
    }
    if (cur?.kind !== 'outline') {
      const ok = await askConfirm({ title: `Draw ${ch} by its outline?`, message: `The outline is frozen: the parameters stop moving this letter. ${cur ? 'Your knot edits are kept. Reset to spline brings them back.' : 'Reset to generated brings it back.'}`, action: 'Draw the outline' })
      if (!ok) return
      expandLetters([ch])
    }
    if (depth === 'string') goIn(ch)
    setTool('node')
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
    setSel(null)
    setTool('select')
  }
  /* EVERY EDIT of the letter in work comes through here, and each is an undo step; a drag on the canvas is one step: the
     canvas holds `gesture` from its press to its release, and only the first change in it opens the step */
  const gesture = useRef(null)
  const editOv = (fn) => {
    if (!target) return
    if (gesture.current !== 'open') pushHist()
    if (gesture.current === 'held') gesture.current = 'open'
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

  /* THE EDITOR VIEW: the letter's outline; a commit freezes it as an outline override and keeps what it was */
  const [edSel, setEdSel] = useState([])
  const [hist, setHist] = useState({})
  const edOv = overrides[focus]
  const edGlyph = useMemo(() => {
    if (edOv?.kind === 'outline') return { contours: edOv.contours, advance: edOv.advance }
    const g = canDraw(focus) || edOv ? buildGlyph(focus, paramsFor(focus, baseParams, locks, own), edOv) : null
    if (g) return { contours: rounded(g.contours), advance: g.advance }
    return { contours: [], advance: 600 }
  }, [edOv, focus, baseParams, locks, own])
  /* a letter still drawn by the parameters is frozen as an outline only once he says so (the Node tool's words) */
  const edCommit = async (value) => {
    if (edOv?.kind !== 'outline' && canDraw(focus)) {
      const ok = await askConfirm({ title: `Draw ${focus} by its outline?`, message: `The outline is frozen: the parameters stop moving this letter. ${edOv ? 'Your knot edits are kept. Reset to spline brings them back.' : 'Reset to generated brings it back.'}`, action: 'Draw the outline' })
      if (!ok) return
    }
    setHist((h) => ({ ...h, [focus]: { past: [...(h[focus]?.past || []), edOv ?? null], future: [] } }))
    setOverrides((o) => ({ ...o, [focus]: { kind: 'outline', ...value, prev: o[focus]?.kind === 'outline' ? o[focus].prev ?? null : o[focus] ?? null } }))
  }
  /* undo and redo step the letter in work's history: inside a letter the letter, on the string the one picked there
     (plan 71 2.2: a nib dragged on the string's letter is undone there) */
  const hk = target ?? focus
  const hOv = overrides[hk]
  const edRestore = (ov) => setOverrides((o) => { const rest = { ...o }; if (ov) rest[hk] = ov; else delete rest[hk]; return rest })
  const [batch, setBatch] = useState(null)
  const batchLive = !!batch && batch.chs.every((ch) => hist[ch]?.past.length === batch.at[ch])
  const edUndo = () => {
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
  const pickGlyph = (c) => goIn(c)

  /* THE PICKED LETTER'S OWN (plan 87 3.2, 3.2b): on the string the letter picked there, inside a letter that letter */
  const letterCh = target ?? focus
  const setOwnOf = (ch, patch) => update((p) => {
    const cur = { ...((p.own || {})[ch] || {}), ...patch }
    Object.keys(cur).forEach((k) => cur[k] == null && delete cur[k])
    const all = { ...(p.own || {}) }
    if (Object.keys(cur).length) all[ch] = cur; else delete all[ch]
    return { ...p, own: all }
  })
  const letterGlyph = glyphOf(letterCh)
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
    if (depth === 'letter' && edSel.length) { edCommit({ contours: transformContours(edGlyph.contours, m, edSel), advance: edGlyph.advance }); return }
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
  const align = depth === 'letter' && edSel.length > 1 ? (how) => edCommit({ contours: alignContours(edGlyph.contours, edSel, how), advance: edGlyph.advance }) : null
  /* THE LETTER'S LAYERS (Glyphs' layers): versions of the picked letter, the active one drawn and exported */
  const letterLayers = letterCh ? layersOf(project, letterCh) : null
  const layerOps = letterCh ? {
    list: letterLayers.list.map((l) => ({ ...l, active: l.id === letterLayers.active, state: stateOf(l.id === letterLayers.active ? overrides[letterCh] : l.override) })),
    duplicate: () => update((p) => duplicateLayer(p, letterCh)),
    activate: (id) => { update((p) => activateLayer(p, letterCh, id)); setEdSel([]); setSel(null) },
    ghost: (id) => update((p) => toggleGhost(p, letterCh, id)),
    rename: async (id) => { const l = letterLayers.list.find((x) => x.id === id); const n = (await askPrompt({ title: 'Rename layer', value: l.name, placeholder: 'Layer name', action: 'Rename' }))?.trim(); if (n) update((p) => renameLayer(p, letterCh, id, n)) },
    remove: async (id) => { const l = letterLayers.list.find((x) => x.id === id); if (await askConfirm({ title: `Remove ${l.name}?`, message: `This version of ${letterCh} is removed.`, action: 'Remove' })) update((p) => removeLayer(p, letterCh, id)) },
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
    if (depth === 'string') goIn(ch)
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
  const glyphList = useMemo(() => [...new Set([...LETTERS.filter((c) => canDraw(c)), ...Object.keys(overrides)])], [overrides])
  /* the tiles' drawings, from the parameters as set (not Animate's clock) */
  const tiles = useMemo(() => glyphList.map((c) => {
    const ov = overrides[c]
    const g = canDraw(c) || ov ? buildGlyph(c, paramsFor(c, baseParams, locks, own), ov) : null
    return { c, state: stateOf(ov), d: g?.d ?? '', vb: `0 ${-baseParams.ascender} ${g?.advance || 600} ${baseParams.ascender - baseParams.descender}` }
  }), [glyphList, overrides, baseParams, locks, own])
  const addGlyph = async () => {
    const c = [...((await askPrompt({ title: 'Add a glyph', value: '', placeholder: 'type a character', action: 'Add' })) ?? '')].pop()
    if (!c || !c.trim()) return
    if (!glyphList.includes(c)) setOverrides((o) => ({ ...o, [c]: { kind: 'outline', contours: [], advance: 600, prev: null } }))
    pickGlyph(c)
  }

  /* THE PROJECT'S MENU (the left rail header's split button, and File under the wave mark) */
  const exportSvg = () => downloadSVG(stringToSVG(layout, params), `${project.name.replace(/[^\w-]+/g, '-')}.svg`)
  /* an imported font writes back its own glyphs (plan 68 3.2: the export opens again with the same count); a project
     drawn here writes every letter it draws */
  const exportGlyphs = () => {
    const glyphs = (project.source ? Object.keys(overrides) : glyphList).map((c) => {
      const ov = overrides[c]
      const g = ov?.kind === 'outline' ? ov : canDraw(c) || ov ? buildGlyph(c, paramsFor(c, baseParams, locks, own), ov) : null
      return g && { name: project.source?.names?.[c] ?? c, char: c, advance: g.advance, contours: g.contours }
    }).filter(Boolean)
    const out = writeGlyphsText({ family: project.name, upm: 1000, metrics: { ascender: baseParams.ascender, capHeight: baseParams.capHeight, xHeight: baseParams.xHeight, descender: baseParams.descender }, glyphs })
    const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(new Blob([out], { type: 'text/plain' })), download: `${project.name.replace(/[^\w-]+/g, '-')}.glyphs` })
    a.click()
    setTimeout(() => URL.revokeObjectURL(a.href), 1000)
  }
  const openNew = () => switchTo(newProject(`Untitled ${countFiles() + 1}`, { id: freshId() }))
  const rename = async () => { const n = (await askPrompt({ title: 'Rename', value: project.name, placeholder: 'Project name', action: 'Rename' }))?.trim(); if (n) update((p) => ({ ...p, name: n })) }
  const duplicate = () => switchTo(newProject(`${project.name} copy`, { ...structuredClone(project), id: freshId(), name: `${project.name} copy`, pinned: false, created: Date.now(), updated: Date.now() }))
  const projectRows = [['New project…', openNew], ['Rename…', rename], ['Duplicate', duplicate], '-', ['Export SVG', exportSvg], ['Export Glyphs file', exportGlyphs], '-', ['Version history…', saved ? openVersions : null], '-', ['Back to library', () => { window.location.hash = '#/library' }]]

  /* UNDO and REDO: the letter in work's point history (the lab has no other), on their keys and in the Edit menu, as
     the Editor has them; the points canvas answers the keys itself while it is on */
  const canUndo = batchLive || !!hist[hk]?.past.length
  const canRedo = !!hist[hk]?.future.length

  /* KEYS (the lab's, less what fxr holds: \ is fxr's switcher, ⌘K its search, ⌘, its Settings, ? its sheet on S); the
     rails on [ and ] (as Write's). One listener for the screen's life, reading the latest handler: a listener added again
     on every render missed Escape whenever the points canvas's own listener (a child's, so registered first) set state
     during the same key press (plan 70) */
  const onKeyRef = useRef(null)
  useEffect(() => {
    const onKey = (e) => onKeyRef.current(e)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])
  {
    const insert = (s) => { setText((x) => x.slice(0, caret) + s + x.slice(caret)); setCaret(caret + s.length) }
    onKeyRef.current = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 's') { e.preventDefault(); saveNow(project); return }
      /* ⌘Z and ⇧⌘Z: the points canvas has its own; elsewhere they step the letter in work's history */
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z' && !points && !e.target.closest?.('input, textarea, [contenteditable]')) { e.preventDefault(); if (e.shiftKey) edRedo(); else edUndo(); return }
      if (inMotion && e.key === ' ' && !e.target.closest?.('input:not([type=range]), textarea, [contenteditable]')) { e.preventDefault(); setPlaying((p) => !p); return }
      if (e.target.closest?.('input, textarea, select, [contenteditable], [role=dialog], [role=menu]')) return
      /* the zoom menu's keys (plan 77 W1: printed and never answered): ⌘+ and ⌘− in and out, ⇧1 to fit */
      if ((e.metaKey || e.ctrlKey) && !e.altKey && (e.key === '=' || e.key === '+' || e.key === '-')) { e.preventDefault(); zoomSet(e.key === '-' ? zoom / 1.2 : zoom * 1.2); return }
      if (e.shiftKey && !e.metaKey && !e.ctrlKey && !e.altKey && e.code === 'Digit1') { e.preventDefault(); setFitKey((k) => k + 1); return }
      if (e.metaKey || e.ctrlKey || e.altKey) return
      if (tool === 'type' && depth === 'string') {
        if (e.key === 'Escape') { setTool('select'); return }
        if (e.key === 'Enter') { e.preventDefault(); insert('\n'); return }
        if (e.key === 'Backspace') { e.preventDefault(); if (caret > 0) { setText((s) => s.slice(0, caret - 1) + s.slice(caret)); setCaret(caret - 1) } return }
        if (e.key === 'ArrowLeft') { setCaret(Math.max(0, caret - 1)); return }
        if (e.key === 'ArrowRight') { setCaret(Math.min(text.length, caret + 1)); return }
        if (e.key.length === 1) { e.preventDefault(); insert(e.key) }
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
      const tl = TOOLS.find((x) => x.kbd.toLowerCase() === k)
      if (tl) { e.preventDefault(); pickTool(tl.id) }
      else if (k === CODE_KEY) setCodeOn((o) => !o)
      else if (k === 'g') toggleLayer('grid')
      else if (k === 'm') toggleLayer('metrics')
      else if (k === 'enter' && depth === 'string' && writeCh) goIn(writeCh)
      /* Escape steps out: a point tool back to Select (the plain letter), then out of the letter, then the string's
         letter in work let go (as the Editor leaves a path edit, then the selection) */
      else if (k === 'escape') {
        if (depth === 'letter') { if (edSel.length) return; if (tool !== 'select') setTool('select'); else goOut() }
        else { setEdited(null); setSel(null); setTool('select') }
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
  const onStringView = useCallback((v) => { stringView.current = v }, [])
  const canvasProps = {
    params, view: layers, tool, mode, sel, onSelect: setSel, onZoom: setZoom, fitKey: fitTo,
    onKnotMove: (s, k, x, y) => editOv((o) => moveKnot(o, s, k, x, y)),
    onKnotType: (s, k, type) => editOv((o) => setKnotType(o, s, k, type)),
    onKnotAdd: (s, x, y) => editOv((o) => insertKnot(o, s, nearestOnStroke(o, s, x, y), x, y)),
    onNodeMove: (c, n, part, x, y) => editOv((o) => moveNode(o, c, n, part, x, y)),
    onNodeSmooth: (c, n, on) => editOv((o) => setSmooth(o, c, n, on)),
    onGesture: (on) => { gesture.current = on ? 'held' : null },
    onKnotNib: (s, k, nib, picks) => editOv((o) => setKnotNibs(o, picks || [[s, k]], () => nib)),
    onNibReset: (s, k) => editOv((o) => setKnotNibs(o, [[s, k]], () => null)),
  }
  /* THE KNOTS PICKED with the Knot tool (plan 71 2.3, 2.4): their nibs as drawn, for the right rail's Knot section; a
     number typed sets that one number on every picked knot (a nib of its own each, the other two kept), a named nib
     picked gives them its numbers and its id, Reset nib gives them back to the letter's nib */
  const knotOv = mode === 'spline' && target ? overrides[target] : null
  const knotGlyph = knotOv?.kind === 'spline' ? glyphOf(target) : null
  const picks = knotGlyph ? (sel?.knots ?? (sel?.k != null && sel?.s != null ? [[sel.s, sel.k]] : [])).filter(([s, k]) => knotOv.strokes[s]?.knots[k]) : []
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
  /* THE STRING: a double-click on a letter goes into it (plan 70 1.2) */
  const stringCanvas = (
    <Canvas key="string" {...canvasProps} fit={{ l: 24, r: 24 }} fitWidth={widest} zoomTo={zoomTo} layout={layout} caret={caret} edited={edited}
      onPick={(ci) => { setEdited(ci); setSel(null) }} onView={onStringView}
      onEdit={(ci, opts) => { setSel(null); const it = findItem(layout, ci); if (it?.kind === 'glyph' || it?.kind === 'box') goIn(it.ch, { ...opts, i: ci }) }} ghosts={ghosts} />
  )
  /* INSIDE A LETTER: the points canvas (the lab's Editor view: V and Node select there). Plan 83: gone into from the
     word it opens where the letter stood, the word round it; Zoom to fit gives the letter alone (the old single-letter
     view, now a zoom asked for) */
  const ctxItem = depth === 'letter' && inPlace?.ch === focus ? findItem(layout, inPlace.i) : null
  const context = ctxItem ? layout.lines.flatMap((l) => l.items).filter((x) => x.kind === 'glyph' && x.i !== ctxItem.i).map((x) => ({ d: x.glyph.d, x: x.x - ctxItem.x, y: x.y - ctxItem.y })) : []
  const stage = depth === 'letter'
    ? <><div className="absolute inset-0 top-4.5 left-4.5">
      <Editor ch={focus} contours={edGlyph.contours} advance={edGlyph.advance} params={baseParams} tool={tool === 'node' ? 'select' : tool} sel={edSel} onSel={setEdSel}
        onCommit={edCommit} onUndo={edUndo} onRedo={edRedo} fitKey={fitKey} zoomTo={zoomTo} onView={onView} start={inPlace} context={context} ghosts={ghosts[focus]} />
    </div><TypeRuler font={font} /></>
    : stringCanvas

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

  /* THE DOCK (plan 70 1.1): the Editor's ToolRail, fed as ToolDockEditor feeds it, its folds' rows in the kit's Menu */
  const [variants, setVariants] = useState(null)
  const dock = (
    <>
      <ToolRail variant="kolbox" tools={DOCK} value={tool} onChange={pickTool} onVariants={(f, el) => setVariants({ f, el })} variantsOpen={variants?.f.id} />
      <Menu variant="kolbox" aria-label="Tool variants" anchor={variants?.el} open={!!variants} onClose={() => setVariants(null)}
        onSelect={(row) => pickTool(row.id)}
        groups={variants ? [variants.f.more.map((v) => ({ id: v.id, icon: v.icon, label: v.label, shortcut: v.kbd, check: v.id === tool }))] : []} />
    </>
  )

  /* the lab's commands (its palette's rows, word for word), fxr's search's while the screen is on; Home, Settings and
     Shortcuts are fxr's own there already; the tools, Code and Animate come in by their menus */
  const commands = [
    ['Canvas: the string', depth === 'letter' ? goOut : null],
    ['Canvas: one letter', () => goIn(target ?? focus)],
    ['Randomise parameters', randomise],
    ['Reset parameters', resetParams],
    ['Export SVG', exportSvg],
  ]
  /* the screen's keys in the sheet, under their own heading, as Write hands the sheet its own (the lab's tools, Code,
     fxr's rails, with G, M and Space) */
  const sheet = [{
    section: 'Type',
    items: [
      ...TOOLS.map((x) => [x.label, x.kbd]),
      ['Code', CODE_KEY],
      ['Left rail', '['], ['Right rail', ']'],
      ['Grid', 'G'], ['Metrics', 'M'], ['Play and pause (Animate)', 'Space'],
    ].map(([label, key], i) => ({ id: `type-${i}`, label, combo: key, keys: key })),
  }]

  /* the menus under the wave mark: View holds Code, Animate, the rails and the layers; Tools the dock's eight */
  const menus = [
    ['File', projectRows],
    ['Edit', [['Undo', canUndo ? edUndo : null, '⌘Z'], ['Redo', canRedo ? edRedo : null, '⇧⌘Z']]],
    ['View', [
      ['Code', () => setCodeOn((o) => !o), CODE_KEY, codeOn], ['Animate', () => setPropTab((p) => (p === 'animate' ? 'design' : 'animate')), '', inMotion],
      '-', ['Left rail', () => setLeft((v) => !v), '[', left], ['Right rail', () => setRight((v) => !v), ']', right],
      '-', ...LAYER_LIST.map(([k, label, key]) => [label, () => toggleLayer(k), key ?? '', !!layers[k]]),
    ]],
    ['Tools', [...TOOLS.map((x) => [x.label, () => pickTool(x.id), x.kbd, tool === x.id]), '-', ['Tune', openTune], '-', ['Expand stroke', expandable(target ?? (depth === 'letter' ? focus : null)) ? expandStroke : null], ['Expand all', [...text].some((c) => c.trim() && expandable(c)) ? expandAll : null]]],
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
      actions={<Button variant="kolbox" iconOnly="panel-left" aria-label="Hide the left rail" onClick={() => setLeft(false)} className="size-8! text-text!" />} />
  )
  /* the section actions are bare 16 glyphs, as LeftRail's are */
  const action = (icon, label, onClick) => <Button variant="kolbox" iconOnly={icon} aria-label={label} onClick={onClick} className="size-4! text-text!" />
  const letters = [...new Set([...text].filter((c) => c.trim()))]
  /* the letter in work: inside it, it; on the string, the one picked there */
  const lit = depth === 'letter' ? focus : writeCh

  return (
    <div className="h-full overflow-hidden [&_[data-canvas]]:min-w-[200px]" data-type-screen>
      <MainMenu menus={menus} />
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
            <Rail side="left" aria-label="Letters" header={header}>
              {/* Letters: the string's letters, a press goes into one; a row has one state, hover (the one in work is named at the head) */}
              <LabeledControlSection label="Letters" end={<span className="pr-2 text-muted" data-letter-in-work>{target ?? focus}</span>}>
                {letters.length > 0 && (
                  <nav className="-mx-1.5 flex flex-col">
                    {letters.map((c) => <NavRow key={c} size="xs" label={c} selected={c === (target ?? focus)} onClick={() => goIn(c)} data-letter={c} />)}
                  </nav>
                )}
              </LabeledControlSection>
              <LabeledControlSection label="Glyphs" end={action('plus', 'Add a glyph', addGlyph)}>
                {/* the set as tiles, each letter drawn as it stands, the one in work lit (plan 83, Glyphs' font view) */}
                <nav className="grid grid-cols-[repeat(auto-fill,minmax(40px,1fr))] gap-1" data-glyph-tiles>
                  {tiles.map(({ c, d, vb, state }) => (
                    <button key={c} type="button" data-glyph-row={c} aria-pressed={c === lit} onClick={() => pickGlyph(c)}
                      className="flex aspect-square flex-col items-center justify-center gap-0.5 rounded-sm p-1 text-text hover:bg-field aria-pressed:bg-(--fxr-accent-selected) aria-pressed:text-(--fxr-accent-on-selected)">
                      <svg viewBox={vb} className="h-6 w-full" aria-hidden><path d={d} transform="scale(1 -1)" fill="currentColor" /></svg>
                      <span className="flex items-center gap-0.5 font-mono text-[10px] leading-3">{c}<Mark state={state} /></span>
                    </button>
                  ))}
                </nav>
              </LabeledControlSection>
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
                    depth, propTab, params, baseParams, setParam, randomise, resetParams, locks, lockOn, toggleLock, target, focus,
                    project, update, motion, setMotion, keyed, keyParam, t, setT, playing, setPlaying, layers, setLayers, toggleLayer,
                    edGlyph, edSel, setEdSel, edCommit, hist, overrides, setOverrides, resetTo,
                    edUndo, edRedo, edGenerated, paramLocks, toggleParamLock, setNib: (on) => setParams((p) => ({ ...p, nib: on })), setEnds: (v) => setParams((p) => ({ ...p, ends: v })),
                    knotPick, nibs, addNib, setNamed, removeNib, openTune, expandStroke: expandable(focus) ? expandStroke : null,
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
        toolbar={inMotion ? null : dock}>
        <div className={`relative h-full min-h-0 overflow-hidden ${inMotion ? 'pb-(--kol-kolbox-timeline-h)' : ''}`} data-type-stage={depth} data-points={points || undefined}>
          {/* the construction's opacity on every mark but the letters (plan 73 5.2); Space held hides all but the letters and
              fills them (the frame's line too), controls included; the ruler is chrome and stays */}
          <div className={`relative isolate h-full [&_[data-mark]:not([data-mark=form])]:opacity-(--kol-type-construction) ${held ? '[&_svg]:invisible [&_[data-type-ruler]_svg]:visible [&_[data-mark=form]]:visible [&_[data-mark=form]]:fill-(--color-construction-form) [&_[data-mark=form]]:[fill-opacity:1] [&_[data-mark=form]]:stroke-none [&_[data-frame]]:border-transparent' : ''}`}
            style={{ '--kol-type-construction': (layers.construction ?? 100) / 100 }} data-space-held={held || undefined}>{stage}</div>
          {/* mounted only while a visit is open: its board's Space is its own, Type's Space is Type's (plan 73 5.2) */}
          {tuning && <TuneStage store={tune} onCancel={tune.end} />}
        </div>
      </EditorShell>
    </div>
  )
}

/* the segment a click on stroke s landed on (the lab's Workspace, as it is) */
function nearestOnStroke(ov, s, x, y) {
  const st = ov.strokes[s]
  let best = 0, bestD = Infinity
  const n = st.knots.length
  for (let k = 0; k < (st.closed ? n : n - 1); k++) {
    const a = st.knots[k], b = st.knots[(k + 1) % n]
    const dx = b.x - a.x, dy = b.y - a.y
    const t = Math.max(0, Math.min(1, ((x - a.x) * dx + (y - a.y) * dy) / (dx * dx + dy * dy || 1)))
    const d = Math.hypot(a.x + dx * t - x, a.y + dy * t - y)
    if (d < bestD) { bestD = d; best = k }
  }
  return best
}
