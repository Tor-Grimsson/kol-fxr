import { useEffect, useState } from 'react'
import { Button, Menu } from '@kolkrabbi/kol-component'
import LabeledControlSection from '../editor/nav/LabeledControlSection.jsx'
import Board from './Board.jsx'
import LibraryPicker from './LibraryPicker.jsx'
import RightRail from '../editor/ui/RightRail.jsx'
import { TABS, engineSettings, imageOf, readFile, readoutOf, resultOf } from './tune.js'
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

/* the board alone: what a stage shows, on the canvas ground */
export function TuneBoard({ store, className = 'absolute inset-0 z-[6]' }) {
  const s = store.use()
  const solid = useSpaceHeld(!!s)
  if (!s) return null
  /* a dragged handle writes its own control (plan 73 4.1); a double click puts that one back to its start */
  const drag = (k, val) => store.set((t) => ({ gen: systemDragWrite(t.gen, k, val) }))
  /* a dropped file that is not a picture says so, as Open file… does (plan 77 W1: it went silently) */
  const refuse = () => askConfirm({ title: 'Not an SVG or an image', action: 'OK', cancel: null })
  const load = (f) => readFile(f, (source) => imageOf(source, (img) => store.set({ source, img }))) || refuse()
  /* the System's reference image (Show › upload): looked at, never written */
  const loadRef = (f) => readFile(f, (src) => imageOf(src, (img) => { const t = store.get(); if (t) store.start({ ...t, reference: { src: src.src, w: img.naturalWidth, h: img.naturalHeight } }) })) || refuse()
  const pickRef = () => { const input = Object.assign(document.createElement('input'), { type: 'file', accept: 'image/*' }); input.onchange = () => loadRef(input.files[0]); input.click() }
  return (
    <div data-tune-stage data-peek={s.peek ? '' : undefined} data-solid={solid ? '' : undefined} data-theme="dark" className={`${className} bg-canvas p-6`}>
      <Board s={s} solid={solid} onDrag={drag} onDragReset={(k) => store.set((t) => ({ gen: systemDragWrite(t.gen, k, SYSTEM_START[k]) }))} onFile={s.tab === 'generate' ? loadRef : load} />
      {s.tab === 'generate' && s.gen.upload && !s.peek && !solid && (
        <Button variant="kolbox" tone="primary" className="absolute right-10 bottom-10" onClick={pickRef}>Add a reference image</Button>
      )}
    </div>
  )
}

/* the panels: System in Generate, Tuner (with its advanced switch) in Modify. `rolls`: System's 24 rolls under its
   panel (false where the screen shows them elsewhere) */
export function TunePanels({ store, rolls = true }) {
  const s = store.use()
  const [advanced, setAdvanced] = useState(false)
  const [library, setLibrary] = useState(false)
  if (!s) return null
  /* System's library row: the mark as the reference image */
  const pickRef = (m) => { const t = store.get(); setLibrary(false); if (t) store.start({ ...t, reference: { src: `data:image/svg+xml;charset=utf-8,${encodeURIComponent(m.svg)}`, w: m.w, h: m.h } }) }
  const gen = (k, v) => store.set((t) => ({ gen: systemWrite(t.gen, k, v) }))
  const mod = (k, v) => store.set((t) => ({ mod: { ...t.mod, [k]: v } }))
  return (
    <div data-tune-rail>
      {s.tab === 'generate'
        ? <SystemPanel values={s.gen} onChange={gen} onLibrary={() => setLibrary(true)} onReset={store.reset} rolls={rolls} />
        : <TunerPanel values={s.mod} onChange={mod} onReset={store.reset} advanced={advanced} onAdvanced={setAdvanced} />}
      <Readout s={s} />
      {library && <LibraryPicker onPick={pickRef} onClose={() => setLibrary(false)} />}
    </div>
  )
}

/* READOUT (plan 73 3.2): what the board used to write on the drawing as sentences (the preset's line, how the form was
   read, the counts, the fit, the notes, why a form could not be drawn), word for word, one row each, at the rail's foot */
function Readout({ s }) {
  const rows = readoutOf(s)
  if (!rows.length) return null
  return (
    <LabeledControlSection variant="kolbox" label="Readout">
      {rows.map((t) => <p key={t} className="text-help text-muted" data-readout-row>{t}</p>)}
    </LabeledControlSection>
  )
}

/* IN PLACE ON ONE SHAPE: the board over the screen's canvas. Escape cancels; H switches to the shape alone and back;
   the screen's own keys (Delete, the tools) stand down while the mode is up, except inside the rail */
export function TuneStage({ store, onCancel }) {
  const s = store.use()
  useEffect(() => {
    if (!s) return undefined
    const onKey = (e) => {
      const t = e.target ?? {}
      const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName ?? '') || t.isContentEditable
      /* an open menu (a Dropdown's) and a field being typed in take their own Escape first */
      if (e.key === 'Escape' && !typing && !document.querySelector('[data-kolbox-overlay]')) { e.preventDefault(); e.stopPropagation(); return onCancel() }
      if ((e.metaKey || e.ctrlKey) && !e.shiftKey && e.key.toLowerCase() === 'z' && !typing) { e.preventDefault(); e.stopPropagation(); return store.undo() }
      if ((e.key === 'h' || e.key === 'H') && !e.repeat && !e.metaKey && !e.ctrlKey && !e.altKey && !typing) { e.preventDefault(); e.stopPropagation(); return store.togglePeek() }
      if (e.target?.closest?.('[data-tune-rail]')) return
      e.stopPropagation()
    }
    window.addEventListener('keydown', onKey, true)
    return () => window.removeEventListener('keydown', onKey, true)
  })
  return <TuneBoard store={store} />
}

/* the right rail in place: Cancel and Done, Generate (System) and Modify (Tuner), the panels. Done hands out what the
   stage shows (a changed visit or not: Done is the ask) */
export function TuneRail({ store, onDone, onCancel }) {
  const s = store.use()
  /* FROM A SAVED FORM… (plan 72 3.1): the title's menu lists the library's tuned forms (./tunerFiles.js, read when it
     opens); a pick loads that form's mode, settings and amount into the visit, the shape given in staying the source */
  const [menu, setMenu] = useState(null)
  const openMenu = (e) => { const at = e.currentTarget; import('./tunerFiles.js').then((m) => setMenu({ at, files: m.listFiles() })) }
  const load = (f) => {
    const t = f.tune
    store.set({ tab: t.mode, amount: t.amount ?? 100, ...(t.mode === 'modify' ? { mod: { ...TUNER_START, ...engineSettings(t.settings) } } : { gen: { ...SYSTEM_START, ...t.settings } }) })
  }
  if (!s) return null
  return (
    <>
    <Menu variant="kolbox" aria-label="Tune" anchor={menu?.at} open={!!menu} onClose={() => setMenu(null)}
      groups={[[{ label: 'From a saved form…', disabled: !menu?.files.length, submenu: [(menu?.files ?? []).map((f) => ({ label: f.name || 'Untitled', value: f.id }))] }]]}
      onSelect={(row) => { const f = menu?.files.find((x) => x.id === row.value); setMenu(null); if (f) load(f) }} />
    <RightRail title="Tune" titleMenu={openMenu} tabs={TABS} tab={s.tab} onTab={(tab) => store.set({ tab })}
      actions={<><Button variant="kolbox" tone="ghost" onClick={onCancel}>Cancel</Button><Button variant="kolbox" tone="primary" onClick={() => onDone(resultOf(store.get()))}>Done</Button></>}>
      <TunePanels store={store} />
    </RightRail>
    </>
  )
}
