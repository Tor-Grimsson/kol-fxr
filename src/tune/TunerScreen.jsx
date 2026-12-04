/* THE TUNER, A SCREEN IN FXR (plan 72 2.1 and 2.2, 2026-11-29). The tuner (its engine fxr's own since plan 73, src/tune/engine/,
   its board fxr's own since plan 73 3.1, ./Board.jsx) was reached only from inside the Editor's shape, as its Tune effect; here it has its own place, on the
   Editor's frame as Write and Type are. #/tune opens a new form, #/tune/<id> an open one. The stage is the tuner's
   board, whole (./TuneMode.jsx TuneBoard, ./Board.jsx: System in Generate, the Tuner in Modify); the right rail the Editor's
   RightRailTop with Generate and Modify as the second row's tabs, the panels under it (./TunePanel.jsx, as in the
   effect); the left rail the Editor's header (the form's name with its menu, the saved line, the rail's toggle), in
   Generate the 24 rolls, in Modify the file the form is read from. No Done and Cancel: the screen is the form's own
   place and saves as it goes. H shows the shape alone. The effect keeps its word, Tune; the screen is the Tuner.
   A form is a library file of kind tune (./tunerFiles.js): autosaved a second after the last change, with versions,
   on Home and in the account as any file. */
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { adoptAddress, useSaveOnLeave } from '../editor/tabs/tabs.js'
import { Button, ButtonSplit, TabsRow, Tooltip } from '@kolkrabbi/kol-component'
import EditorShell from '../editor/shell/frame/EditorShell.jsx'
import Rail from '../editor/nav/Rail.jsx'
import RailHeader from '../editor/nav/RailHeader.jsx'
import RailResize from '../editor/app/RailResize.jsx'
import LabeledControlSection from '../editor/nav/LabeledControlSection.jsx'
import NavRow from '../editor/ui/NavRow.jsx'
import { RightRailTop } from '../editor/ui/RightRail.jsx'
import MenuFile from '../editor/ui/MenuFile.jsx'
import { appRows } from '../editor/ui/MenuMain.jsx'
import { useMainMenu } from '../editor/app/chrome.js'
import { askConfirm, askPrompt } from '../editor/ui/ask.js'
import ModalSearchHost from '../editor/search/ModalSearchHost.jsx'
import WindowShortcuts from '../editor/shell/windows/WindowShortcuts.jsx'
import { VersionsHost, openVersions } from '../editor/files/Autosave.jsx'
import { mainMenus } from '../writer/EditorChrome.jsx'
import { ago } from '../writer/settings.js'
import { Icon } from '../writer/parts.jsx'
import { TABS, createTuneStore, libraryImage, resultOf } from './tune.js'
import WindowExportFrame from './WindowExportFrame.jsx'
import LibraryPicker from './LibraryPicker.jsx'
import { TuneBoard, TunePanels } from './TuneMode.jsx'
import { SystemRolls, systemWrite } from './TunePanel.jsx'
import { countFiles, findFile, findSeed, formSvg, freshId, takeForm, isFormFile, newForm, saveForm, sourceOf, tuneOf } from './tunerFiles.js'

/* the Tuner's own visit of the mode: its store, apart from the Editor's */
const store = createTuneStore()
/* dev only: the store, for the acceptance script to read the visit back (as the Editor's __kolboxCompose) */
if (import.meta.env.DEV) window.__kolboxTune = store

/* the form on the address: #/tune/<id>, a file of kind tune. The bare #/tune and an unknown id open a form that is not a
   file yet: its first change makes it one and the address names it, as Type's projects are made */
const idOf = () => { const m = /^#\/tune\/([^/?]+)/.exec(window.location.hash); return m ? decodeURIComponent(m[1]) : null }
/* the address names the file, and its tab is added or lit (plan 77 10.1) with the screen kept mounted */
const here = (id) => { window.history.replaceState(window.history.state, '', `${window.location.pathname}${window.location.search}#/tune/${encodeURIComponent(id)}`); adoptAddress() }
function openForm() {
  const id = idOf()
  const f = id && findFile(id)
  if (f) return { form: { id: f.id, name: f.name || 'Untitled', tune: f.tune }, stored: true }
  /* a Library seed opens as a new form on its roll; a form handed in by the Editor's Open in Tuner, on its own id (3.1) */
  const seed = id && findSeed(id)
  if (seed) return { form: { ...structuredClone(seed), id: freshId() }, stored: false }
  const handed = id && takeForm(id)
  if (handed) return { form: handed, stored: false }
  return { form: newForm(`Untitled ${countFiles() + 1}`), stored: false }
}
const visit = (form) => store.open({ ...form.tune, source: form.tune.source ?? { kind: 'form' }, owner: form.id })
const pickFile = () => new Promise((resolve) => {
  const input = Object.assign(document.createElement('input'), { type: 'file', accept: 'image/*,.svg' })
  input.onchange = () => resolve(input.files?.[0] ?? null)
  input.addEventListener('cancel', () => resolve(null))
  input.click()
})

/* the screen's menus under the wave mark (MenuMain), as Write and Type publish theirs */
function MainMenu({ menus }) {
  useMainMenu({ menus: mainMenus(menus), app: appRows({ mode: 'tune' }) })
  return null
}

export default function TunerScreen() {
  const [opened] = useState(openForm)
  const [form, setForm] = useState(opened.form)
  const [left, setLeft] = useState(true)
  const [right, setRight] = useState(true)
  const [keysOpen, setKeysOpen] = useState(false)
  useLayoutEffect(() => { visit(opened.form); clean.current = { visit: store.get(), name: opened.form.name, stored: opened.stored }; return store.end }, [opened])
  const s = store.use()

  /* AUTOSAVE (2.2): a second after the last change the form is written to its file (made on the first save, the address
     then naming it), as Type's autosave; ⌘S writes at once. A change is a moved setting, a picture read in, or a name */
  const clean = useRef(null)
  const [saved, setSaved] = useState(opened.stored ? findFile(opened.form.id)?.updatedAt ?? Date.now() : null)
  const [failed, setFailed] = useState(false)
  const changed = (v, name) => !!v && !!clean.current && (name !== clean.current.name || (v !== clean.current.visit && (v.dirty || v.img !== clean.current.visit.img)))
  const saveNow = useCallback(async (f, v = store.get()) => {
    if (!v) return
    clean.current = { visit: v, name: f.name, stored: true }
    try { await saveForm({ ...f, tune: tuneOf(v) }, formSvg(v)); setFailed(false); setSaved(Date.now()); if (idOf() !== f.id) here(f.id) } catch { setFailed(true) }
  }, [])
  useEffect(() => {
    if (!changed(s, form.name)) return undefined
    const t = setTimeout(() => saveNow(form, s), 1000)
    return () => clearTimeout(t)
  }, [s, form, saveNow])
  /* a move to another tab writes it first (plan 77 10.1) */
  useSaveOnLeave(changed(s, form.name), () => saveNow(form, s))
  const [, tick] = useState(0)
  useEffect(() => { const t = setInterval(() => tick((n) => n + 1), 30000); return () => clearInterval(t) }, [])
  /* another form from the menu (New form, Duplicate, Open file…): the one on screen is written first if it changed, the
     new one at once */
  const switchTo = (f) => {
    if (changed(store.get(), form.name)) saveNow(form)
    setForm(f); visit(f); saveNow(f)
  }

  /* THE FORM'S MENU (the left rail header's split button, and File under the wave mark) */
  /* Export (plan 73 4.3): the export frame's window, the tuned form in a frame of the canvas's ratios */
  const [exporting, setExporting] = useState(null)
  const exportSvg = () => { const v = store.get(); if (v) setExporting(resultOf(v)) }
  const openNew = () => switchTo(newForm(`Untitled ${countFiles() + 1}`))
  const rename = async () => { const n = (await askPrompt({ title: 'Rename', value: form.name, placeholder: 'Form name', action: 'Rename' }))?.trim(); if (n) setForm((f) => ({ ...f, name: n })) }
  const duplicate = () => s && switchTo({ id: freshId(), name: `${form.name} copy`, tune: structuredClone(tuneOf(s)) })
  const openFile = async () => {
    const file = await pickFile()
    if (!file) return
    if (!isFormFile(file)) return askConfirm({ title: 'Not an SVG or an image', action: 'OK', cancel: null })
    switchTo(newForm(file.name.replace(/\.\w+$/, '') || 'Untitled', { source: await sourceOf(file) }))
  }
  /* Replace… (Modify's Source): the form is read from another file, in place */
  const replace = async () => {
    const file = await pickFile()
    if (!file) return
    /* not a picture: said, as Open file… says it (plan 77 W1) */
    if (!isFormFile(file)) return askConfirm({ title: 'Not an SVG or an image', action: 'OK', cancel: null })
    const source = await sourceOf(file)
    const img = new Image()
    img.onload = () => { if (source.svg) img.__svg = source.svg; store.set({ source, img }) }
    img.src = source.src
  }
  /* From the library… (plan 73 4.2): Modify reads a mark of the canvas's library, its name the source */
  const [libraryOpen, setLibraryOpen] = useState(false)
  const fromLibrary = (m) => { const source = { kind: 'library', ...m }; store.set({ source, img: libraryImage(source) }); setLibraryOpen(false) }
  const formRows = [['New form', openNew], ['Rename…', rename], ['Duplicate', duplicate], ['Open file…', openFile], '-', ['Export…', exportSvg], '-', ['Version history…', saved ? openVersions : null], '-', ['Back to library', () => { window.location.hash = '#/library' }]]

  /* KEYS: H the shape alone (the board's key), the rails on [ and ] (as Write's and Type's), ⌘S, ⌘Z (the settings, plan
     73 4.1), S the sheet */
  const onKeyRef = useRef(null)
  useEffect(() => {
    const onKey = (e) => onKeyRef.current(e)
    const onK = (e) => {
      if (!(e.metaKey || e.ctrlKey) || e.key.toLowerCase() !== 'k' || e.target.closest?.('input, textarea, [contenteditable]')) return
      e.preventDefault()
      window.dispatchEvent(new CustomEvent('kolbox:search'))
    }
    const onSheet = (e) => { e.preventDefault(); setKeysOpen((o) => !o) }
    window.addEventListener('keydown', onKey)
    window.addEventListener('keydown', onK)
    window.addEventListener('kol:show-shortcuts', onSheet)
    return () => { window.removeEventListener('keydown', onKey); window.removeEventListener('keydown', onK); window.removeEventListener('kol:show-shortcuts', onSheet) }
  }, [])
  onKeyRef.current = (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key === 's') { e.preventDefault(); saveNow(form); return }
    if (e.target.closest?.('input, textarea, select, [contenteditable], [role=dialog], [role=menu]')) return
    if ((e.metaKey || e.ctrlKey) && !e.shiftKey && e.key.toLowerCase() === 'z') { e.preventDefault(); store.undo(); return }
    if (e.metaKey || e.ctrlKey || e.altKey || e.repeat) return
    if (e.code === 'KeyH') { e.preventDefault(); store.togglePeek(); return }
    if (e.code === 'KeyS') { e.preventDefault(); setKeysOpen((o) => !o); return }
    if (e.code === 'BracketLeft') { e.preventDefault(); setLeft((v) => !v); return }
    if (e.code === 'BracketRight') { e.preventDefault(); setRight((v) => !v) }
  }

  const tab = s?.tab ?? form.tune.mode
  const setTab = (t) => store.set({ tab: t })
  /* the menus under the wave mark: File the form's, View the two tabs, the shape alone and the rails */
  const menus = [
    ['File', formRows],
    ['View', [
      ['Generate', () => setTab('generate'), '', tab === 'generate'], ['Modify', () => setTab('modify'), '', tab === 'modify'],
      '-', ['Shape alone', store.togglePeek, 'H', !!s?.peek],
      '-', ['Left rail', () => setLeft((v) => !v), '[', left], ['Right rail', () => setRight((v) => !v), ']', right],
    ]],
  ]
  /* the tuner's commands in fxr's search while the screen is on */
  const commands = [['Generate', () => setTab('generate')], ['Modify', () => setTab('modify')], ['Export…', exportSvg], ['Open file…', openFile], ['New form', openNew]]
  /* the screen's keys in the sheet, under their own heading */
  const sheet = [{
    section: 'Tuner',
    items: [['Shape alone', 'H'], ['Left rail', '['], ['Right rail', ']'], ['Save', '⌘S'], ['Undo', '⌘Z']].map(([label, key], i) => ({ id: `tuner-${i}`, label, combo: key, keys: key })),
  }]

  const fileAt = useRef(null)
  const [fileOpen, setFileOpen] = useState(false)
  const header = (
    <RailHeader size="sm"
      title={(
        <span ref={fileAt} className="-my-px -ml-1.5 flex min-w-0 max-w-[calc(100%+0.375rem)]">
          <ButtonSplit variant="kolbox" tone="ghost" menuLabel="Form menu" aria-expanded={fileOpen}
            onClick={() => setFileOpen((o) => !o)} onMenu={() => setFileOpen((o) => !o)}
            className={`min-w-0 [&>button]:px-[5px]! [&>button:first-child]:min-w-0 ${fileOpen ? 'is-open' : ''}`}>
            <span className="truncate">{form.name}</span>
          </ButtonSplit>
        </span>
      )}
      subtitle={<span role="status" className="flex items-center gap-1">{failed ? 'Not saved' : saved ? <><Icon name="check" size={14} />Saved {ago(saved)}</> : 'Not saved yet'}</span>}
      /* plan 91 13.1 (audit 2026-12-03, as the File, Type and Deck heads): KOL's 24 button 12 down and 16 in, its tooltip
         under it with its key */
      actions={<Tooltip label="Hide the left rail" shortcut="[" placement="bottom" triggerClassName="mt-1 mr-2 inline-flex"><Button variant="kolbox" iconOnly="panel-left" aria-label="Hide the left rail" onClick={() => setLeft(false)} iconSize={16} /></Tooltip>} />
  )
  /* the section actions are bare 16 glyphs, as LeftRail's are */
  const action = (icon, label, onClick) => <Button variant="kolbox" iconOnly={icon} aria-label={label} onClick={onClick} className="size-4!" />
  const source = s?.source?.kind === 'file' || s?.source?.kind === 'library' ? s.source : null

  return (
    <div className="h-full overflow-hidden" data-tuner-screen>
      <MainMenu menus={menus} />
      <ModalSearchHost mode="tune" shortcuts={sheet} menus={[...mainMenus([...menus, ['Commands', commands]]), { label: 'FXR', groups: [appRows({ mode: 'tune' })] }]} />
      {exporting && <WindowExportFrame form={exporting} name={form.name} onClose={() => setExporting(null)} />}
      {libraryOpen && <LibraryPicker onPick={fromLibrary} onClose={() => setLibraryOpen(false)} />}
      {keysOpen && <WindowShortcuts sections={sheet} onClose={() => setKeysOpen(false)} />}
      <MenuFile anchor={fileAt} open={fileOpen} onClose={() => setFileOpen(false)} groups={mainMenus([['File', formRows]])[0].groups} />
      {/* File › Version history… (plan 77 W1): the versions saveForm keeps; Restore opens one and writes it in place */}
      <VersionsHost fileId={saved ? form.id : null} onRestore={(v) => { const f = { id: form.id, name: v.item.name || form.name, tune: v.item.tune }; setForm(f); visit(f); saveNow(f) }} />
      <EditorShell
        left={left && (
          <RailResize token="kol-kolbox-rail-left" side="left">
            <Rail side="left" aria-label="Form" header={header}>
              {s && (tab === 'generate'
                /* Generate: the 24 rolls to pick from (the panel's own section, moved to this rail) */
                ? <SystemRolls values={s.gen} onPick={(n) => store.set((t) => ({ gen: systemWrite(t.gen, 'random', n) }))} />
                /* Modify: the file the form is read from, Replace… beside it; with none, the board is the drop target */
                : (
                  <LabeledControlSection label="Source" end={action('upload', 'Replace…', replace)}>
                    {source
                      ? <nav className="-mx-1.5 flex flex-col"><NavRow size="xs" label={source.name} onClick={replace} data-tune-source /></nav>
                      : <p className="text-help text-muted" data-tune-source-none>Choose a logo: an SVG or a black and white image</p>}
                    <nav className="-mx-1.5 flex flex-col"><NavRow size="xs" label="From the library…" onClick={() => setLibraryOpen(true)} data-tune-library /></nav>
                  </LabeledControlSection>
                ))}
            </Rail>
          </RailResize>
        )}
        right={right && (
          <RailResize token="kol-kolbox-rail-right" side="right">
            <Rail side="right" aria-label="Tuner" header={<RightRailTop row={<TabsRow variant="kolbox" size="md" tabs={TABS} value={tab} onChange={setTab} className="bg-transparent!" />}
              onPreview={() => s && window.open(URL.createObjectURL(new Blob([formSvg(s)], { type: 'image/svg+xml' })), '_blank', 'noopener')} onExport={exportSvg} />}>
              <TunePanels store={store} rolls={false} />
            </Rail>
          </RailResize>
        )}>
        <div className="relative h-full" data-tuner-stage>
          <TuneBoard store={store} className="absolute inset-0" />
        </div>
      </EditorShell>
    </div>
  )
}
