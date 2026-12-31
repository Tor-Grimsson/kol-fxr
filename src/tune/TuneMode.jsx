import { useEffect, useState } from 'react'
import { Button, ButtonGroup, FileRow, LabeledControlSection, Menu, NavRow, Rail, RailHint } from '@kolkrabbi/kol-component'
import paper from 'paper/dist/paper-core'
import { ensurePaper } from '../editor/compose/boolean-ops'
import Board from './Board.jsx'
import { moveRows } from './MoveStage.jsx'
import { LocksWindow, RulesPanel, criteriaRows, lockGlide } from './Rules.jsx'
import { isRuled } from './engine/rules.js'

const openLocks = (store) => { const t = store.get(); if (t?.gen.rules?.locked) store.start({ ...t, locksOpen: true }) }
import LibraryPicker from './LibraryPicker.jsx'
import RailTypes from './RailTypes.jsx'
import RightRail from '../editor/ui/RightRail.jsx'
import { boardView, engineSettings, imageOf, libraryImage, readFile, readoutOf, resultOf, systemSettings } from './tune.js'
import { askConfirm } from '../editor/ui/ask.js'
import { SYSTEM_START, SystemPanel, TUNER_START, TunerPanel, systemDragWrite, systemWrite } from './TunePanel.jsx'

/* THE TUNE MODE (plan-2026-11-19 C6.2, his ruling 27.5b: "the way I thought about it was 'glyphs' where you are working
   on one shape and you get speed punk heatmap and all these tools that analyse curvature"; "it has 2 modes, generate,
   where you control the shape number and interaction and modify where you supply svg or image file"). Owned by no
   screen since plan 72 1.1: a screen makes a store (./tune.js createTuneStore), opens it on a form and mounts these.
   The board (./Board.jsx, fxr's since plan 73 3.1: the construction in the six marks of src/construction/, the handles) and the panels (./TunePanel.jsx, his canvas's own). In place on one shape, TuneStage and
   TuneRail add Done and Cancel: Done hands the result out (`onDone(result)`, ./tune.js resultOf), Cancel or Escape
   hands nothing; the caller ends the visit. H switches the stage to the shape alone and back (his board's key). */

/* SPACE SHOWS THE SHAPE (plan 73 3.4, his, "like glyphs"): while Space is held the board shows the form alone, filled;
   letting go brings back what was there. Not while a field is typed in or a menu is open */
const typingIn = (t) => /^(INPUT|TEXTAREA|SELECT)$/.test(t?.tagName ?? '') || !!t?.isContentEditable
/* `on`: only while a board is open. A board mounted at rest must leave Space to its screen (Type's play and pause) */
function useSpaceHeld(on) {
  const [held, setHeld] = useState(false)
  useEffect(() => {
    if (!on) { setHeld(false); return }
    const down = (e) => {
      if (e.code !== 'Space' || e.metaKey || e.ctrlKey || e.altKey || typingIn(e.target) || document.querySelector('[data-kolbox-overlay], [role=menu]')) return
      e.preventDefault(); e.stopPropagation()
      if (!e.repeat) setHeld(true)
    }
    const up = (e) => { if (e.code === 'Space') setHeld(false) }
    const off = () => setHeld(false)
    window.addEventListener('keydown', down, true)
    window.addEventListener('keyup', up, true)
    window.addEventListener('blur', off)
    return () => { window.removeEventListener('keydown', down, true); window.removeEventListener('keyup', up, true); window.removeEventListener('blur', off) }
  }, [on])
  return held
}

/* a dropped file that is not a picture says so, as Open file… does (plan 77 W1: it went silently) */
const refuse = () => askConfirm({ title: 'Not an SVG or an image', action: 'OK', cancel: null })

/* THE REFERENCE IMAGE (plan fills, effects, tuner 6.3): a picture behind Generate's form, looked at, never written. One
   row, two sources: a file, picked here or dropped on the board, or a mark from the library; once there is one, the
   picture, its name and a minus. Picking it, removing it and Reset are undo steps */
const setRef = (store, reference) => store.set({ reference }, { step: true })
const loadRef = (store, f) => readFile(f, (src) => imageOf(src, (img) => setRef(store, { name: src.name, src: src.src, w: img.naturalWidth, h: img.naturalHeight }))) || refuse()
function ReferenceSection({ store, onLibrary }) {
  const r = store.use()?.reference
  const pick = () => { const input = Object.assign(document.createElement('input'), { type: 'file', accept: 'image/*' }); input.onchange = () => loadRef(store, input.files[0]); input.click() }
  return (
    <LabeledControlSection variant="rail" label="Reference">
      {r ? (
        /* KOL's row for one picked file (kol-component 0.487.0, `flush`): the picture on the section's edge, no hover wash */
        <FileRow flush size="xl" tree={false} name={r.name} data-tune-reference
          thumb={<span data-theme="light" data-theme-variant="kolbox" className="flex size-12 shrink-0 bg-(--kol-construction-ground) p-1"><img src={r.src} alt="" className="block size-full object-contain" /></span>}
          actions={<Button iconOnly="minus" aria-label="Remove the reference image" onClick={() => setRef(store, null)} />} />
      ) : (
        <ButtonGroup wrap>
          <Button onClick={pick}>Add a reference image</Button>
          <Button onClick={onLibrary}>From the library…</Button>
        </ButtonGroup>
      )}
    </LabeledControlSection>
  )
}

/* the board alone: what a stage shows, on the canvas ground */
export function TuneBoard({ store, className = 'absolute inset-0 z-[6]' }) {
  const s = store.use()
  const solid = useSpaceHeld(!!s)
  if (!s) return null
  /* a dragged handle writes its own controls (plan 73 4.1), the ring's outer one two; a double click puts them back to their start */
  const drag = (vals) => store.set((t) => ({ gen: Object.entries(vals).reduce((g, [k, v]) => systemDragWrite(g, k, v), t.gen) }))
  const load = (f) => readFile(f, (source) => imageOf(source, (img) => store.set({ source, img }))) || refuse()
  return (
    <div data-tune-stage data-peek={s.peek ? '' : undefined} data-solid={solid ? '' : undefined} data-theme="dark" className={`${className} bg-(--kol-kolbox-canvas) p-6`}>
      <Board s={s} store={store} solid={solid} onDrag={drag} onDragReset={(keys) => drag(Object.fromEntries(keys.map((k) => [k, SYSTEM_START[k]])))} onFile={s.tab === 'generate' ? (f) => loadRef(store, f) : load} />
    </div>
  )
}

/* the panels: System in Generate, Tuner in Modify, each with its three tabs (./TunePanel.jsx); the open one is kept from one
   to the other. `rolls`: System's 24 rolls under its panel (false where the screen shows them elsewhere) */
export function TunePanels({ store, rolls = true, shape = false }) {
  const s = store.use()
  const [tab, setTab] = useState('form')
  const [library, setLibrary] = useState(false)
  if (!s) return null
  /* a library mark as the reference image */
  const pickRef = (m) => { setLibrary(false); setRef(store, { name: m.name, src: `data:image/svg+xml;charset=utf-8,${encodeURIComponent(m.svg)}`, w: m.w, h: m.h }) }
  const gen = (k, v) => store.set((t) => ({ gen: systemWrite(t.gen, k, v) }))
  const mod = (k, v) => store.set((t) => ({ mod: { ...t.mod, [k]: v } }))
  const parts = isRuled(s.gen), own = shape ? null : parts ? criteriaRows(store, s.gen) : moveRows(store, s.gen)
  return (
    <div data-tune-rail>
      {/* plan 113 W2: the rules of Your own parts first, over the tabs, so its tools are always at hand; it keeps the System's Guides */}
      {s.tab === 'generate' && !shape && <RulesPanel store={store} onLocks={() => openLocks(store)} />}
      {s.tab === 'generate'
        ? (
          <SystemPanel values={s.gen} onChange={gen} onReset={store.reset} rolls={rolls && !parts} shape={shape} ruled={parts} own={own} tab={tab} onTab={setTab}>
            {!shape && <><ReferenceSection store={store} onLibrary={() => setLibrary(true)} /><Readout s={s} /></>}
          </SystemPanel>
        ) : (
          <TunerPanel values={s.mod} onChange={mod} onReset={store.reset} shape={shape} strokes={!shape && boardView(s).read === 'strokes'} tab={tab} onTab={setTab}>
            {!shape && <Readout s={s} />}
          </TunerPanel>
        )}
      {library && <LibraryPicker onPick={pickRef} onClose={() => setLibrary(false)} />}
      {s.locksOpen && <LocksWindow store={store} onClose={() => store.start({ ...store.get(), locksOpen: false })} />}
    </div>
  )
}

/* READOUT (plan 73 3.2): what the board used to write on the drawing as sentences (the preset's line, how the form was
   read, the counts, the fit, the notes, why a form could not be drawn), word for word, one row each, the last section of the View tab */
function Readout({ s }) {
  const rows = readoutOf(s)
  if (!rows.length) return null
  return (
    <LabeledControlSection variant="editor" label="Readout">
      {rows.map((t) => <RailHint key={t} docked>{t}</RailHint>)}
    </LabeledControlSection>
  )
}

/* IN PLACE ON ONE SHAPE: the board over the screen's canvas. Escape cancels; H switches to the shape alone and back;
   the screen's own keys (Delete, the tools) stand down while the mode is up; inside the rail only Delete and Cut do, which
   would take the form's own layer (plan fills, effects, tuner 6.1). A field's own Delete is the browser's and still works */
export function TuneStage({ store, onCancel }) {
  const s = store.use()
  useEffect(() => {
    if (!s) return undefined
    const onKey = (e) => {
      const t = e.target ?? {}
      const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName ?? '') || t.isContentEditable
      /* the locks window closes first (plan 113 2.4), then an armed part tool is put down (2.1) */
      if (e.key === 'Escape' && store.get()?.locksOpen) { e.preventDefault(); e.stopPropagation(); return store.start({ ...store.get(), locksOpen: false }) }
      if (e.key === 'Escape' && store.get()?.ruleTool) { e.preventDefault(); e.stopPropagation(); return store.start({ ...store.get(), ruleTool: null }) }
      /* an open menu (a Dropdown's) and a field being typed in take their own Escape first */
      if (e.key === 'Escape' && !typing && !document.querySelector('[data-kolbox-overlay]')) { e.preventDefault(); e.stopPropagation(); return onCancel() }
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z' && !typing) { e.preventDefault(); e.stopPropagation(); return e.shiftKey ? store.redo() : store.undo() }
      if ((e.key === 'h' || e.key === 'H') && !e.repeat && !e.metaKey && !e.ctrlKey && !e.altKey && !typing) { e.preventDefault(); e.stopPropagation(); return store.togglePeek() }
      /* plan 113 2.2, 2.4: L locks and unlocks Your own parts; ⌥⌘, the locks window */
      if (e.code === 'KeyL' && !e.repeat && !e.metaKey && !e.ctrlKey && !e.altKey && !typing && store.get()?.tab === 'generate' && isRuled(store.get().gen)) { e.preventDefault(); e.stopPropagation(); return lockGlide(store) }
      if (e.code === 'Comma' && e.altKey && (e.metaKey || e.ctrlKey) && !typing && store.get()?.gen.rules?.locked && isRuled(store.get().gen)) { e.preventDefault(); e.stopPropagation(); return openLocks(store) }
      /* the arrows move a focused handle of the board's ring (./Board.jsx) */
      if (e.key.startsWith('Arrow') && e.target?.closest?.('[data-tune-ring]')) return
      if (e.target?.closest?.('[data-tune-rail]') && e.key !== 'Delete' && e.key !== 'Backspace') return
      e.stopPropagation()
    }
    const onCut = (e) => e.stopPropagation()
    window.addEventListener('keydown', onKey, true)
    window.addEventListener('cut', onCut, true)
    return () => { window.removeEventListener('keydown', onKey, true); window.removeEventListener('cut', onCut, true) }
  })
  return <TuneBoard store={store} />
}

/* OPEN IN TUNE (plan 113 1.3): Generate's form as Tune's source, an SVG of the form at its frame */
export function handToTune(store) {
  const t = store.get()
  if (!t) return
  const r = resultOf(t), f = r.frame ?? { x: -240, y: -240, w: 480, h: 480 }
  /* Generate draws in thin slices, thousands of parts: united, the form is its outline, which is what Tune reads */
  ensurePaper()
  const sliced = paper.PathItem.create(r.d), united = sliced.unite(new paper.Path(), { insert: false })
  const d = united.pathData
  sliced.remove(); united.remove()
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${f.x} ${f.y} ${f.w} ${f.h}" width="${f.w}" height="${f.h}"><path d="${d}" fill="#000" fill-rule="evenodd"/></svg>`
  const source = { kind: 'file', name: 'Generated form.svg', src: `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`, svg }
  store.set({ tab: 'modify', family: null, source }, { step: true })
  imageOf(source, (img) => { const now = store.get(); if (now?.source === source) store.start({ ...now, img }) })
}

/* the right rail in place: Cancel and Done, Generate (System) and Modify (Tuner), the panels. Done hands out what the
   stage shows (a changed visit or not: Done is the ask) */
export function TuneRail({ store, onDone, onCancel, rolls = true, onClip = null }) {
  const s = store.use()
  /* FROM A SAVED FORM… (plan 72 3.1): the title's menu lists the library's tuned forms (./tunerFiles.js, read when it
     opens); a pick loads that form's mode, settings and amount into the visit, the shape given in staying the source */
  const [menu, setMenu] = useState(null)
  const openMenu = (e) => { const at = e.currentTarget; import('./tunerFiles.js').then((m) => setMenu({ at, files: m.listFiles() })) }
  const load = (f) => {
    const t = f.tune
    store.set({ tab: t.mode, amount: t.amount ?? 100, ...(t.mode === 'modify' ? { mod: { ...TUNER_START, ...engineSettings(t.settings) } } : { gen: { ...SYSTEM_START, ...systemSettings(t.settings) } }) })
  }
  if (!s) return null
  return (
    <>
    <Menu aria-label="Tune" anchor={menu?.at} open={!!menu} onClose={() => setMenu(null)}
      groups={[
        [{ label: 'From a saved form…', disabled: !menu?.files.length, submenu: [(menu?.files ?? []).map((f) => ({ label: f.name || 'Untitled', value: f.id }))] }],
        /* plan 113 1.3: the form made here handed to Tune, read as its source */
        ...(s.tab === 'generate' ? [[{ label: 'Open in Tune', value: 'to-tune' }]] : []),
        /* plan 113 1.4: the form going to its other roll and back, as a clip (the Tuner screen's Export animation…); only The mark moves, so Your own parts has no such row */
        ...(onClip && s.tab === 'generate' && !isRuled(s.gen) ? [[{ label: 'Export animation…', value: 'clip', disabled: !(+s.gen.moveTo > 0) }]] : []),
      ]}
      onSelect={(row) => { if (row.value === 'to-tune') { setMenu(null); return handToTune(store) } if (row.value === 'clip') { setMenu(null); return onClip() } const f = menu?.files.find((x) => x.id === row.value); setMenu(null); if (f) load(f) }} />
    {/* TWO ENTRIES, NO TAB (plan 113 1.3, his: "Modify is a completely different thing, but its just put on a tab"): the
        tool opens as Generate or as Tune, named so, and Open in Tune is the way from one to the other */}
    <RightRail title={s.tab === 'modify' ? 'Tune' : 'Generate'} titleMenu={openMenu}
      actions={<><Button variant="ghost" onClick={onCancel}>Cancel</Button><Button variant="accent" onClick={() => onDone(resultOf(store.get()))}>Done</Button></>}>
      <TunePanels store={store} rolls={rolls} />
    </RightRail>
    </>
  )
}

/* THE TOOL'S LEFT RAIL (plan 113 1.4, what only the Tuner screen had): Generate's types and the picked one's tiles
   (./RailTypes.jsx), which stay while a type's mark is in Tune; Tune's source, Replace… and From the library…. The Editor shows it in place of its layers while the tool is open */
export function TuneLeft({ store }) {
  const s = store.use()
  const [library, setLibrary] = useState(false)
  if (!s) return null
  const replace = () => {
    const input = Object.assign(document.createElement('input'), { type: 'file', accept: 'image/*,.svg' })
    input.onchange = () => readFile(input.files[0], (source) => imageOf(source, (img) => store.set({ source, img }))) || askConfirm({ title: 'Not an SVG or an image', action: 'OK', cancel: null })
    input.click()
  }
  const fromLibrary = (m) => { setLibrary(false); const source = { kind: 'library', ...m }; store.set({ source, img: libraryImage(source) }) }
  const source = s.source?.kind === 'file' || s.source?.kind === 'library' ? s.source : null
  return (
    <Rail mode="docked" side="left" aria-label="Form" data-tune-left>
      {s.tab === 'generate' || (s.family && s.source?.kind === 'library')
        ? <RailTypes store={store} />
        : (
          <LabeledControlSection variant="editor" label="Source">
            {source
              ? <NavRow size="xs" label={source.name} onClick={replace} data-tune-source />
              : <NavRow size="xs" label="The layer's outline" onClick={replace} data-tune-source />}
            <NavRow size="xs" label="From the library…" onClick={() => setLibrary(true)} data-tune-library />
          </LabeledControlSection>
        )}
      {library && <LibraryPicker onPick={fromLibrary} onClose={() => setLibrary(false)} />}
    </Rail>
  )
}
