/* FX, A SCREEN IN FXR (plan 110, 2026-12-21): a picture through effects, live. #/fx opens a new file, #/fx/<id> an open
   one, and `?s=` after either carries every setting (aniso's way, 1.2), so a copied link opens the same frame. Laid out as
   efecto's: the left rail Input Source (./SourceRail.jsx), the canvas (./Stage.jsx), the right rail Effects
   (./EffectsRail.jsx) under its header: Record with its format, Export (Capture at 1, 2 or 4 times) and the effect tabs.
   Drawn on KOL's parts as the Tuner's frame is (EditorShell, Rail, RailHeader, TabsRow, RightRailTop). A file of kind fx
   (./fxFiles.js) autosaves a second after the last change, with versions, on Home and in the account. */
import { useCallback, useEffect, useRef, useState } from 'react'
import { Button, ButtonSplit, EditorShell, IconLoader, Rail, RailHeader, RailResize, TabsRow, Tooltip, downloadBlob, toast } from '@kolkrabbi/kol-component'
import { mainMenus, ago } from '@kolkrabbi/kol-folio'
import { adoptAddress, useSaveOnLeave } from '../editor/tabs/tabs.js'
import { RightRailTop } from '../editor/ui/RightRail.jsx'
import MenuFile from '../editor/ui/MenuFile.jsx'
import { appRows } from '../editor/ui/MenuMain.jsx'
import { useMainMenu } from '../editor/app/chrome.js'
import { askConfirm, askPrompt } from '../editor/ui/ask.js'
import ModalSearchHost from '../editor/search/ModalSearchHost.jsx'
import WindowShortcuts from '../editor/shell/windows/WindowShortcuts.jsx'
import WindowMediaPicker from '../editor/shell/windows/WindowMediaPicker.jsx'
import { proxied } from '../editor/library/mediaLibrary.js'
import { VersionsHost, openVersions } from '../editor/files/Autosave.jsx'
import Stage from './Stage.jsx'
import SourceRail from './SourceRail.jsx'
import EffectsRail from './EffectsRail.jsx'
import { ACCEPT, mediaKind } from './source.js'
import { MORE_IDS, START, TABS, decode, effectParams, encode, presetsOf } from './settings.js'
import { countFiles, findFile, freshId, keptFx, newFx, saveFx } from './fxFiles.js'
import { placeInDesign } from './toDesign.js'
import { lastEditorFile, placeLive } from './placeLive.js'
import ColorModesFx from './ColorModesFx.jsx'
import { openColorModes } from '../editor/color/ModalColorModes.jsx'

/* the address: #/fx/<id>?s=<settings> */
const parse = () => {
  const m = /^#\/fx(?:\/([^/?]+))?(?:\?(.*))?$/.exec(window.location.hash)
  return { id: m?.[1] ? decodeURIComponent(m[1]) : null, s: m?.[2] ? new URLSearchParams(m[2]).get('s') : null }
}
const address = (id, fx) => `#/fx${id ? `/${encodeURIComponent(id)}` : ''}?s=${encode(fx)}`
function openFx() {
  const { id, s } = parse()
  const f = id && findFile(id)
  const linked = s && decode(s)
  if (f) return { file: { id: f.id, name: f.name || 'Untitled', fx: linked ?? f.fx }, stored: true }
  return { file: newFx(`Untitled ${countFiles() + 1}`, { fx: linked ?? START() }), stored: false }
}
/* files brought this visit, so a picked one can be picked again */
const YOURS = []
const LIMIT = 8 * 1024 * 1024
const readAs = (file) => new Promise((resolve, reject) => { const r = new FileReader(); r.onload = () => resolve(r.result); r.onerror = () => reject(new Error('That file could not be read')); r.readAsDataURL(file) })
const pickFile = (accept) => new Promise((resolve) => {
  const input = Object.assign(document.createElement('input'), { type: 'file', accept })
  input.onchange = () => resolve(input.files?.[0] ?? null)
  input.addEventListener('cancel', () => resolve(null))
  input.click()
})
/* the recording formats this browser can write */
const FORMATS = [['WebM', 'video/webm;codecs=vp9', 'webm'], ['WebM (VP8)', 'video/webm;codecs=vp8', 'webm'], ['MP4', 'video/mp4;codecs=avc1', 'mp4'], ['MP4', 'video/mp4', 'mp4']]
  .filter(([, type]) => typeof MediaRecorder !== 'undefined' && MediaRecorder.isTypeSupported(type))
  .filter((f, i, all) => all.findIndex((g) => g[0].split(' ')[0] === f[0].split(' ')[0]) === i)

/* the right rail's own width (the five effect tabs need 288), resizable and kept as the Editor's rails are */
const RIGHT = 'kol-fx-rail-right'
if (!document.documentElement.style.getPropertyValue(`--${RIGHT}-w`)) document.documentElement.style.setProperty(`--${RIGHT}-w`, '288px')

function MainMenu({ menus }) {
  useMainMenu({ menus: mainMenus(menus), app: appRows({ mode: 'fx' }) })
  return null
}

export default function FxScreen() {
  const [opened] = useState(openFx)
  const [file, setFile] = useState(opened.file)
  const [fx, setFxState] = useState(opened.file.fx)
  const fxRef = useRef(fx)
  fxRef.current = fx
  const [sel, setSel] = useState(0)
  const [left, setLeft] = useState(true)
  const [right, setRight] = useState(true)
  const [playing, setPlaying] = useState(true)
  const [keysOpen, setKeysOpen] = useState(false)
  const [libraryOpen, setLibraryOpen] = useState(false)
  const [, setYoursN] = useState(0)
  const stage = useRef(null)

  /* UNDO: the settings before a change, a step kept per pause of 400ms */
  const past = useRef([]), future = useRef([]), lastPush = useRef(0)
  const setFx = useCallback((next) => {
    setFxState((cur) => {
      const v = typeof next === 'function' ? next(cur) : next
      if (v === cur) return cur
      const now = performance.now()
      if (now - lastPush.current > 400) { past.current.push(cur); if (past.current.length > 100) past.current.shift(); future.current = [] }
      lastPush.current = now
      fxRef.current = v
      return v
    })
  }, [])
  const undo = () => { const v = past.current.pop(); if (v) { future.current.push(fxRef.current); fxRef.current = v; setFxState(v) } }
  const redo = () => { const v = future.current.pop(); if (v) { past.current.push(fxRef.current); fxRef.current = v; setFxState(v) } }
  /* the settings for the acceptance scripts */
  window.__kolFxSettings = { get: () => fxRef.current, set: (v) => setFx(v), file: () => file }
  window.__fxParams = effectParams
  window.__fxMore = MORE_IDS
  window.__fxCatalogLabels = () => ['halftone', 'glitch', 'art', 'more'].flatMap((t) => presetsOf(t).filter((x) => !x.divider && x.value !== 'dots').map((x) => x.label)).concat(['FX Dither', 'FX ASCII', 'FX Dots', 'FX Adjust'])
  const setSource = (fn) => setFx((x) => ({ ...x, source: fn(x.source) }))
  const setEffect = (i, fn) => setFx((x) => ({ ...x, effects: x.effects.map((e, j) => (j === i ? fn(e) : e)) }))
  const setEffects = (fn) => setFx((x) => ({ ...x, effects: fn(x.effects) }))

  /* AUTOSAVE (1.1): a second after the last change the file is written (made on the first save, the address then naming
     it), its cover the frame; the address carries the settings (1.2) */
  const clean = useRef({ fx: opened.file.fx, name: opened.file.name, stored: opened.stored })
  const [saved, setSaved] = useState(opened.stored ? findFile(opened.file.id)?.updatedAt ?? Date.now() : null)
  const [failed, setFailed] = useState(false)
  const changed = (v, name) => v !== clean.current.fx || name !== clean.current.name
  const saveNow = useCallback(async (f, v = fxRef.current) => {
    clean.current = { fx: v, name: f.name, stored: true }
    try {
      await saveFx({ ...f, fx: v }, stage.current?.thumb())
      setFailed(false); setSaved(Date.now())
      if (parse().id !== f.id) { window.history.replaceState(window.history.state, '', `${window.location.pathname}${window.location.search}${address(f.id, v)}`); adoptAddress() }
    } catch { setFailed(true) }
  }, [])
  useEffect(() => {
    if (!changed(fx, file.name)) return undefined
    const t = setTimeout(() => saveNow(file, fx), 1000)
    return () => clearTimeout(t)
  }, [fx, file, saveNow])
  useEffect(() => {
    const t = setTimeout(() => {
      const id = clean.current.stored ? file.id : null
      window.history.replaceState(window.history.state, '', `${window.location.pathname}${window.location.search}${address(id, fx)}`)
    }, 300)
    return () => clearTimeout(t)
  }, [fx, file.id])
  useSaveOnLeave(changed(fx, file.name), () => saveNow(file, fx))
  const [, tick] = useState(0)
  useEffect(() => { const t = setInterval(() => tick((n) => n + 1), 30000); return () => clearInterval(t) }, [])
  const switchTo = (f) => {
    if (changed(fxRef.current, file.name)) saveNow(file)
    setFile(f); setFxState(f.fx); fxRef.current = f.fx; past.current = []; future.current = []; setSel(0); saveNow(f, f.fx)
  }

  /* MEDIA (2.1): a file picked, dropped or from the library becomes the source */
  const pick = (media, extra = {}) => setSource((s) => ({ ...s, kind: 'media', media, ...extra }))
  const takeFile = async (f) => {
    const type = mediaKind(f)
    if (!type) return askConfirm({ title: 'Not a picture, a video, a GIF or a 3D model', action: 'OK', cancel: null })
    const src = f.size <= LIMIT && type !== 'video' ? await readAs(f) : URL.createObjectURL(f)
    const media = { type, src, name: f.name }
    if (!YOURS.some((y) => y.name === f.name && y.type === type)) { YOURS.unshift(media); setYoursN((n) => n + 1) }
    pick(media)
  }
  const upload = async () => { const f = await pickFile(ACCEPT); if (f) takeFile(f) }
  const fromLibrary = (p) => {
    setLibraryOpen(false)
    if (!p?.url) return
    const name = p.name ?? p.url.split('/').pop()
    const type = mediaKind({ name, type: p.contentType ?? '' }) ?? (p.kind === 'video' ? 'video' : 'image')
    const media = { type, src: proxied(p.url), name }
    if (!YOURS.some((y) => y.src === media.src)) { YOURS.unshift(media); setYoursN((n) => n + 1) }
    pick(media)
  }

  /* OUT (4.1): Capture, Record, the link and the settings as a file */
  const capture = async (k = 1) => { const b = await stage.current?.capture(k); if (b) downloadBlob(b, `${file.name}${k > 1 ? `@${k}x` : ''}.png`) }
  const [recording, setRecording] = useState(null)
  const [format, setFormat] = useState(FORMATS[0]?.[0] ?? 'WebM')
  const record = (ms = null) => {
    if (recording) { recording.stop(); return }
    const f = FORMATS.find((x) => x[0] === format) ?? FORMATS[0]
    if (!f) return askConfirm({ title: 'This browser cannot record the canvas', action: 'OK', cancel: null })
    const r = stage.current?.record(f[1], ms)
    if (!r) return
    setRecording(r)
    r.done.then((b) => { setRecording(null); downloadBlob(b, `${file.name}.${f[2]}`) })
  }
  const loopMs = () => (fx.source.kind === 'shader' || ['primitive', 'model'].includes(fx.source.media?.type) ? (8000 / (fx.source.speed || 1)) : 4000)
  const copyLink = async () => {
    const url = `${window.location.origin}${window.location.pathname}${address(null, fx)}`
    try { await navigator.clipboard.writeText(url); toast({ message: 'Link copied' }) } catch { askPrompt({ title: 'Copy the link', value: url, action: 'Done' }) }
  }
  const exportCfg = () => downloadBlob(new Blob([JSON.stringify(keptFx(fx), null, 2)], { type: 'application/json' }), `${file.name}.fx.json`)
  const importCfg = async () => {
    const f = await pickFile('.json,application/json')
    if (!f) return
    try { const v = JSON.parse(await f.text()); if (v?.v === 1 && v.source && Array.isArray(v.effects)) { setFx(v); setSel(0) } else throw new Error() } catch { askConfirm({ title: 'Not FX settings', action: 'OK', cancel: null }) }
  }

  /* THE FILE'S MENU */
  const fileAt = useRef(null), exportAt = useRef(null), gearAt = useRef(null)
  const [menu, setMenu] = useState(null)
  const openNew = () => switchTo(newFx(`Untitled ${countFiles() + 1}`))
  const rename = async () => { const n = (await askPrompt({ title: 'Rename', value: file.name, placeholder: 'Name', action: 'Rename' }))?.trim(); if (n) setFile((f) => ({ ...f, name: n })) }
  const duplicate = () => switchTo({ id: freshId(), name: `${file.name} copy`, fx: structuredClone(keptFx(fx)) })
  /* Place (6.3): live into the Editor file last open, else a picture in a new design */
  const toDesign = async () => {
    if (changed(fxRef.current, file.name)) await saveNow(file)
    if (placeLive(file.name, fx, stage.current?.size() ?? { w: 1280, h: 720 }, stage.current?.picSize())) return
    placeInDesign(file.name, fx, await stage.current?.capture(1))
  }
  const placeRow = [lastEditorFile() ? 'Place' : 'Place in a new design', toDesign]
  const fileRows = [['New FX', openNew], ['Rename…', rename], ['Duplicate', duplicate], ['Upload…', upload], '-',
    ['Capture', () => capture(1)], ['Capture at 2×', () => capture(2)], ['Capture at 4×', () => capture(4)], [recording ? 'Stop recording' : 'Record', () => record()],
    '-', ['Copy link', copyLink], ['Export settings…', exportCfg], ['Import settings…', importCfg], '-', placeRow,
    '-', ['Version history…', saved ? openVersions : null], '-', ['Back to library', () => { window.location.hash = '#/library' }]]
  const exportRows = [['Capture', () => capture(1)], ['Capture at 2×', () => capture(2)], ['Capture at 4×', () => capture(4)], '-', ['Export settings…', exportCfg], placeRow]
  const gearRows = [[playing ? 'Pause' : 'Play', () => setPlaying((p) => !p), 'Space'], ['Rewind', () => stage.current?.rewind()], '-', ['Copy link', copyLink], ['Import settings…', importCfg], ['Export settings…', exportCfg], '-', ['Reset everything', () => { setFx(START()); setSel(0) }]]

  /* KEYS */
  const onKeyRef = useRef(null)
  useEffect(() => {
    const onKey = (e) => onKeyRef.current(e)
    const onK = (e) => {
      if (!(e.metaKey || e.ctrlKey) || e.key.toLowerCase() !== 'k' || e.target.closest?.('input, textarea, [contenteditable]')) return
      e.preventDefault(); window.dispatchEvent(new CustomEvent('kolbox:search'))
    }
    const onSheet = (e) => { e.preventDefault(); setKeysOpen((o) => !o) }
    window.addEventListener('keydown', onKey); window.addEventListener('keydown', onK); window.addEventListener('kol:show-shortcuts', onSheet)
    return () => { window.removeEventListener('keydown', onKey); window.removeEventListener('keydown', onK); window.removeEventListener('kol:show-shortcuts', onSheet) }
  }, [])
  onKeyRef.current = (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key === 's') { e.preventDefault(); saveNow(file); return }
    if (e.target.closest?.('input, textarea, select, [contenteditable], [role=dialog], [role=menu]')) return
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z') { e.preventDefault(); if (e.shiftKey) redo(); else undo(); return }
    if (e.metaKey || e.ctrlKey || e.altKey || e.repeat) return
    if (e.code === 'Space') { e.preventDefault(); setPlaying((p) => !p); return }
    if (e.code === 'BracketLeft') { e.preventDefault(); setLeft((v) => !v); return }
    if (e.code === 'BracketRight') { e.preventDefault(); setRight((v) => !v) }
  }

  const e = fx.effects[sel] ?? fx.effects[0]
  const setTab = (t) => setEffect(sel, (x) => (x.tab === t ? x : { ...x, tab: t, preset: presetsOf(t)[0]?.value, params: effectParams(t, presetsOf(t)[0]?.value) }))
  const menus = [
    ['File', fileRows],
    ['View', [[playing ? 'Pause' : 'Play', () => setPlaying((p) => !p), 'Space'], '-', ...TABS.map((t) => [t.label, () => setTab(t.value), '', e.tab === t.value]), '-',
      ['Left rail', () => setLeft((v) => !v), '[', left], ['Right rail', () => setRight((v) => !v), ']', right]]],
    /* Color is a tool in every file (plan 115 4.1, his P15): Color Modes on the selected effect's colours (ColorModesFx.jsx) */
    ['Tools', [['Color Modes', openColorModes]]],
  ]
  const commands = [['Capture', () => capture(1)], ['Record', () => record()], ['Copy link', copyLink], ['Upload…', upload], ['New FX', openNew]]
  const sheet = [{ section: 'FX', items: [['Play or pause', 'Space'], ['Left rail', '['], ['Right rail', ']'], ['Save', '⌘S'], ['Undo', '⌘Z'], ['Redo', '⇧⌘Z']].map(([label, key], i) => ({ id: `fx-${i}`, label, combo: key, keys: key })) }]
  const is3d = fx.source.kind === 'shader' || ['primitive', 'model'].includes(fx.source.media?.type)
  const groupsOf = (rows) => mainMenus([['', rows]])[0].groups

  const header = (
    <RailHeader docked size="sm"
      title={(
        <span ref={fileAt} className="-my-px -ml-1.5 flex min-w-0 max-w-[calc(100%+0.375rem)]">
          <ButtonSplit variant="ghost" menuLabel="File menu" aria-expanded={menu === 'file'} onClick={() => setMenu((m) => (m === 'file' ? null : 'file'))} onMenu={() => setMenu((m) => (m === 'file' ? null : 'file'))}
            className={`min-w-0 [&>button]:px-[5px]! [&>button:first-child]:min-w-0 ${menu === 'file' ? 'is-open' : ''}`}>
            <span className="truncate" data-fx-name>{file.name}</span>
          </ButtonSplit>
        </span>
      )}
      subtitle={<span role="status" className="flex items-center gap-1" data-fx-saved>{failed ? 'Not saved' : saved != null ? <><IconLoader name="check" size={14} />Saved {ago(saved)}</> : 'Not saved yet'}</span>}
      actions={<Tooltip label="Hide the left rail" shortcut="[" triggerClassName="mt-1 mr-2 inline-flex"><Button iconOnly="panel-left" aria-label="Hide the left rail" onClick={() => setLeft(false)} iconSize={16} /></Tooltip>} />
  )
  /* the header's split plays and pauses (its icon is play); Record, with its format, is the stage bar's */
  const play = {
    label: playing ? 'Pause' : 'Play',
    groups: [[{ label: 'Play', value: 'play', check: playing }, { label: 'Pause', value: 'pause', check: !playing }], [{ label: 'Rewind', value: 'rewind' }]],
    onClick: () => setPlaying((p) => !p),
    onSelect: (r) => (r.value === 'rewind' ? stage.current?.rewind() : setPlaying(r.value === 'play')),
  }
  const recordRows = [[recording ? 'Stop recording' : 'Record', () => record()], ['Record one loop', () => record(loopMs())], '-', ...FORMATS.map(([label]) => [label, () => setFormat(label), '', label === format])]
  const recordAt = useRef(null)

  return (
    <div className="h-full overflow-hidden" data-fx-screen>
      <MainMenu menus={menus} />
      <ColorModesFx effect={e} sel={sel} setEffect={setEffect} />
      <ModalSearchHost mode="fx" shortcuts={sheet} menus={[...mainMenus([...menus, ['Commands', commands]]), { label: 'FXR', groups: [appRows({ mode: 'fx' })] }]} />
      <EditorShell docked
        left={left && (
          <RailResize token="kol-kolbox-rail-left" side="left">
            <Rail mode="docked" side="left" aria-label="Input source" header={header}>
              <SourceRail s={fx.source} set={setSource} yours={YOURS} onUpload={upload} onLibrary={() => setLibraryOpen(true)} onPick={pick} />
            </Rail>
          </RailResize>
        )}
        right={right && (
          <RailResize token={RIGHT} side="right">
            <Rail mode="docked" side="right" aria-label="Effects"
              /* six tabs since More (plan 110 6.1): the header's tabs drawn a little closer, so all six fit the Rail's 288 */
              header={<div ref={exportAt}><RightRailTop preview="Play" play={play} onPreview={() => setPlaying((p) => !p)} onExport={() => setMenu((m) => (m === 'export' ? null : 'export'))}
                row={<TabsRow variant="track" size="sm" tabs={TABS} value={e.tab} onChange={setTab} className="bg-transparent! [&.kol-tabs-track.kol-tabs-track]:gap-0.5! [&_.kol-tabs-tab.kol-tabs-tab]:px-1.5!" data-fx-tabs />} /></div>}>
              <EffectsRail fx={fx} sel={Math.min(sel, fx.effects.length - 1)} setSel={setSel} setEffect={setEffect} setEffects={setEffects} />
            </Rail>
          </RailResize>
        )}>
        <div className="relative h-full" data-fx-stage-box>
          <Stage ref={stage} fxRef={fxRef} playing={playing} onDropFile={takeFile} is3d={is3d} />
          <div className="kol-overlay-surface absolute top-3 right-3 z-10 flex items-center gap-1 rounded-[var(--kol-radius-12)] bg-surface-secondary p-1" data-fx-bar>
            <span ref={recordAt} className="inline-flex" data-fx-record>
              <ButtonSplit variant="ghost" menuLabel="Record options" aria-expanded={menu === 'record'} onClick={() => record()} onMenu={() => setMenu((m) => (m === 'record' ? null : 'record'))}>
                <span className="flex items-center gap-1.5"><IconLoader name="video" size={16} />{recording ? 'Stop' : 'Record'}</span>
              </ButtonSplit>
            </span>
            <Tooltip label="Capture"><Button iconOnly="camera" aria-label="Capture" onClick={() => capture(1)} data-fx-capture /></Tooltip>
            <Tooltip label="Copy link"><Button iconOnly="link" aria-label="Copy link" onClick={copyLink} data-fx-copy-link /></Tooltip>
            <span ref={gearAt} className="inline-flex"><Tooltip label="Settings"><Button iconOnly="gear" aria-label="Settings" aria-expanded={menu === 'gear'} onClick={() => setMenu((m) => (m === 'gear' ? null : 'gear'))} data-fx-settings /></Tooltip></span>
          </div>
          {recording && <div className="kol-ui-help absolute top-3 left-3 z-10 flex items-center gap-1 text-fg-64" data-fx-recording><IconLoader name="video" size={14} />Recording</div>}
        </div>
      </EditorShell>
      <MenuFile anchor={fileAt} open={menu === 'file'} onClose={() => setMenu(null)} groups={groupsOf(fileRows)} />
      <MenuFile anchor={exportAt} open={menu === 'export'} onClose={() => setMenu(null)} groups={groupsOf(exportRows)} />
      <MenuFile anchor={gearAt} open={menu === 'gear'} onClose={() => setMenu(null)} groups={groupsOf(gearRows)} />
      <MenuFile anchor={recordAt} open={menu === 'record'} onClose={() => setMenu(null)} groups={groupsOf(recordRows)} />
      {libraryOpen && <WindowMediaPicker open accept={(f) => /image|video/.test(f?.kind ?? '') || /\.(glb|gltf|obj|stl|gif)$/i.test(f?.name ?? f?.key ?? '')} onClose={() => setLibraryOpen(false)} onSelect={fromLibrary} />}
      {keysOpen && <WindowShortcuts sections={sheet} onClose={() => setKeysOpen(false)} />}
      <VersionsHost fileId={saved ? file.id : null} onRestore={(v) => { const f = { id: file.id, name: v.item.name || file.name, fx: v.item.fx }; setFile(f); setFxState(f.fx); fxRef.current = f.fx; saveNow(f, f.fx) }} />
    </div>
  )
}
