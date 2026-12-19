import { useCallback, useEffect, useRef, useState } from 'react'
import { hostClient, hostStore } from '../host.js'
import { sampleMediaClient } from '../app/sampleMedia.js'
import {
  getAppSettings, isTyping, LABS_DRAFT_KEY, matchCombo, setAppSetting, toggleDots, KINETIC_PRESETS, KINETIC_TREE, MISC_TREE, OutputCanvas, presetById, presetLayerPatch,
  presetsInSub, setMediaClient, setSettingsStore, sheetLabels, stepPreset, STEP_KEYS, transport, useComposeState,
  useLabsBoot, useLabsLayer,
} from '../labs/engine.js'
import { useCatalog } from '../labs/useCatalog.js'
import GenerativeBody, { generativeTitle } from '../labs/Generative.jsx'
import GenerateLabs, { generateTitle } from '../labs/Generate.jsx'
import KineticBody from '../labs/Kinetic.jsx'
import EffectBody, { EFFECT_TABS, EffectChips, effectTitle, SourceCard } from '../labs/Effect.jsx'
import LabsTransport from '../labs/Transport.jsx'
import LabsStage from '../labs/Stage.jsx'
import LabsWindows from '../labs/LabsWindows.jsx'
import FromPicture from '../labs/FromPicture.jsx'
import LineSwellLabs from '../labs/LineSwellLabs.jsx'
import { PictureRolls } from '../labs/Rolls.jsx'
import Variations, { variesInGrid } from '../labs/Variations.jsx'
import LeftRail from '../ui/LeftRail.jsx'
import { RailResize } from '@kolkrabbi/kol-component'
import RightRail, { RailTop, RightRailTop } from '../ui/RightRail.jsx'
import { appRows, labsAction, LABS_MENUS } from '../ui/MenuMain.jsx'
import { useMainMenu } from '../app/chrome.js'
import ModalSearchHost from '../search/ModalSearchHost.jsx'
import Providers from '../app/Providers.jsx'
import LabsStartPicker from '../app/LabsStartPicker.jsx'
import { useLabsAddress } from '../app/labsAddress.js'
import { Button, EditorShell } from '@kolkrabbi/kol-component'
import { loopById, resolveCameraKeys, useAppSettings } from '../labs/engine.js'
import PhoneRail from '../phone/PhoneRail.jsx'
import { PhoneCatalog, PlayLoop, UndoRedo, PhoneTabs, PhoneTop, PLACES, RollTap, Tap } from '../phone/PhoneParts.jsx'
import { onRolls, openRolls, ROLLS_TAB, setRest, takeRolls, usePhone } from '../phone/phone.js'

/* Labs (plan 4.1): the Shell with Labs lit; LeftRail labs is the lab picker, RightRail labs the open lab's title, tabs
   and settings; the canvas is the engine's output. State, catalog and every write are the package's own, through
   ../labs/engine.js. It opens on the start picker (round 4, W9), as the real Labs: nothing on the stage until a pick,
   unless the address names one or the draft is restored. Timeline off, the transport toolbar on (Figma plan W15), on the engine's
   transport. */
/* the host's media, or the sample library when it passed none (W4.2) */
setMediaClient(hostClient() ?? sampleMediaClient)
setSettingsStore(hostStore('kolbox-labs'))

/* round 4, W11, his ruling: the Randomiser is reached from the Labs rail, a row at the foot of the picker (the real
   rail's glyph) */
const RANDOMISER_ROW = { key: 'randomiser', icon: 'refresh', label: 'Randomiser', run: () => openRolls() }

/* the Randomiser, a tab of the rail (plan 103 4.1, plan 105 3.6): for a piece that rolls */
const ROLLS = { value: ROLLS_TAB, label: 'Randomiser' }
/* a desk's rail holds four tabs only with a short name on the last */
const ROLLS_DESK = { value: ROLLS_TAB, label: 'Roll' }
const rolls = (l) => variesInGrid(l) || (l?.type === 'photo' && !!l.filters?.length)
/* a Line Swell board and a Generate style: their settings are one panel, so they have no Style tab (plan 104 3.5) */
const SWELL = (l) => l?.type === 'loop' && l.loopGroup === 'lineswell'
const GEN_TABS = [{ value: 'generate', label: 'Generate' }, { value: 'style', label: 'Style' }, { value: 'anim', label: 'Animation' }]

/* Para Type's single glyphs: its presets as buttons */
function GlyphChips({ layer }) {
  const { setOnly } = useLabsLayer()
  const current = layer.loopGroup === 'paratype' && presetsInSub('paratype', 'Glyphs').find((p) => p.id === layer.presetId)
  if (!current) return null
  return (
    <div className="flex flex-wrap items-center gap-1">
      {presetsInSub('paratype', 'Glyphs').map((p) => (
        <Button key={p.id} variant={p.id === layer.presetId ? 'secondary' : 'ghost'} onClick={() => p.id !== layer.presetId && setOnly(layer.type, presetLayerPatch(p, layer.loopGroup))}>{p.label}</Button>
      ))}
    </div>
  )
}

function railTitle(layer) {
  if (!layer) return null
  if (layer.type === 'loop') return generativeTitle(layer)
  if (layer.type === 'generate') return generateTitle(layer)
  if (layer.type === 'misc') return generativeTitle(layer, MISC_TREE)
  if (layer.type === 'photo') return effectTitle(layer)
  if (layer.type === 'kinetic') return KINETIC_TREE.find((e) => e.subs.includes(KINETIC_PRESETS.find((p) => p.id === layer.presetId)?.sub))?.label ?? 'Kinetic'
  return null
}

function Screen() {
  const { aspect, setAspect, selectedId, select, removeLayer, undo, redo, updateLayer } = useComposeState()
  const { layer, setOnly } = useLabsLayer()
  const rows = useCatalog()

  /* the provider seeds a square canvas under a 4:5 aspect; labs' boot then reads the default aspect and loop length */
  useEffect(() => { if (!getAppSettings().defaultAspect) setAspect(aspect) }, []) // eslint-disable-line react-hooks/exhaustive-deps
  useLabsBoot()
  /* the pick in the address: read once on arrival, written on every pick (app/labsAddress.js) */
  useLabsAddress()

  /* the start picker, the real LabsBody's rule: open while the stage is empty, gone on a pick, back when the layer goes.
     Effects on a stage with no media makes the empty photo layer (its source card asks for the media) and remembers the
     door; the media landing opens the picker again on that door */
  /* his ruling 2026-11-18: "this is only a quick select for mobile, not a standard labs greeting". The picker shows on a
     phone only; on a desktop an empty stage opens Flow, as kolbox did before, and the left rail is the picker */
  const phone = usePhone()
  /* From a picture, the catalog's first row (plan 104 4.1): on a desk its tiles take the right rail until one is picked, or
     another row is; on a phone they are a page of the catalog */
  const [fromPicture, setFromPicture] = useState(false)
  const pictureRow = { key: 'picture', icon: 'image', label: 'From a picture', active: !phone && fromPicture, run: () => setFromPicture(true) }
  const [picker, setPicker] = useState(() => phone && !layer)
  useEffect(() => { setPicker(phone && !layer) }, [layer?.id, phone]) // eslint-disable-line react-hooks/exhaustive-deps
  const [door, setDoor] = useState(null)
  const hasMedia = layer?.type === 'photo' && (!!layer.src || layer.srcType === 'webcam')
  useEffect(() => { if (phone && door && hasMedia) setPicker(true) }, [door, hasMedia]) // eslint-disable-line react-hooks/exhaustive-deps
  /* seeded once per empty stage (a ref, so StrictMode's second effect run cannot add a second Flow), and never over a
     pick the address carries */
  const seeded = useRef(false)
  useEffect(() => {
    if (layer) { seeded.current = false; return }
    if (phone || seeded.current || new URL(window.location.href).searchParams.get('preset')) return
    const flow = rows.flatMap((r) => r.sub ?? [r]).find((r) => r.label === 'Flow')
    if (flow?.run) { seeded.current = true; flow.run() }
  }, [layer?.id, rows.length, phone]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (!layer) setDoor(null) }, [layer])
  /* the picker lists Morph where the real catalog has it (before Vector); in kolbox Morph is its own mode, so the row
     goes there */
  /* Color opens Color Modes, a desk window: a phone's catalog leaves it out (plan 103 3.4) */
  const pickerRows = [{ ...pictureRow, page: (done) => <FromPicture onPicked={done} /> }, ...rows].filter((r) => !(phone && r.key === 'color')).flatMap((r) => (r.key === 'sec:vector' ? [{ key: 'sec:morph', icon: 'swap', label: 'Morph', run: () => { window.location.hash = '#/morph' } }, r] : [r]))

  /* the one layer stays selected: every write resolves its subject from the selection */
  useEffect(() => { if (layer && selectedId !== layer.id) select(layer.id) }, [layer, selectedId, select])

  /* `\` hides and shows both rails (round 4, W5: the real Collapse navigation, which leaves the stage and its play
     button); the transport toolbar stays, with the cell that brings them back */
  const [railsHidden, setRailsHidden] = useState(false)

  /* Space plays and pauses, Cmd+Z undoes, h l and the arrows step presets, j k categories; as the real LabsBody, C flips
     Settings' Grab (the stage's tool follows it), Z flips Zoom lock, M the modulation dots (the real LabsParams' key),
     and ⇧\ the rails (kolbox's `\` is RailSwitcher's, plan-2026-11-20 W1.3) */
  const ref = useRef({}); ref.current = { layer, undo, redo, updateLayer, phone }
  useEffect(() => {
    const onKey = (e) => {
      if (isTyping(e)) return
      const r = ref.current
      if ((e.metaKey || e.ctrlKey) && (e.key === 'z' || e.key === 'Z')) { e.preventDefault(); if (e.shiftKey) r.redo(); else r.undo(); return }
      if (e.code === 'Space') { e.preventDefault(); transport.toggle(); return }
      if (e.code === 'Backslash' && e.shiftKey && !e.metaKey && !e.ctrlKey && !e.altKey) { e.preventDefault(); setRailsHidden((v) => !v); return }
      const bare = !e.metaKey && !e.ctrlKey && !e.altKey
      if (bare && (e.key === 'c' || e.key === 'C')) { setAppSetting('grab', !getAppSettings().grab); return }
      if (bare && (e.key === 'z' || e.key === 'Z')) { setAppSetting('zoomLock', !getAppSettings().zoomLock); return }
      if (bare && !e.shiftKey && (e.key === 'm' || e.key === 'M')) { toggleDots(); return }
      const k = !e.metaKey && !e.ctrlKey && !e.altKey && !e.shiftKey && STEP_KEYS[e.key.length === 1 ? e.key.toLowerCase() : e.key]
      if (k && r.layer) { const patch = stepPreset(r.layer, k[1], k[0]); if (patch) { e.preventDefault(); r.updateLayer(r.layer.id, patch) } }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  /* the rail's tabs: Generate, Style, Animation for a generator; Effect, Motion for an effect; back to the first on a
     new lab, to Effect when an effect is picked */
  const isGen = layer && layer.type !== 'photo'
  const own = SWELL(layer) || layer?.type === 'generate' ? GEN_TABS.filter((t) => t.value !== 'style') : GEN_TABS
  const bare = isGen ? own : EFFECT_TABS
  const tabs = rolls(layer) ? [...bare, phone ? ROLLS : ROLLS_DESK] : bare
  const [tab, setTab] = useState(null)
  /* a phone sent here for the Randomiser opens on its tab, once there is a piece */
  const lastId = useRef(null)
  useEffect(() => {
    if (lastId.current === (layer?.id ?? null)) return
    lastId.current = layer?.id ?? null
    /* the Randomiser stays open from one piece to the next: the piece the address names lands after the one the stage opened on */
    if (!layer) return
    const asked = takeRolls()
    setTab((was) => (asked || was === ROLLS_TAB ? ROLLS_TAB : null))
  }, [layer?.id])
  useEffect(() => onRolls(() => { if (ref.current.phone) setPicker(!rolls(ref.current.layer)); setFromPicture(false); setTab(ROLLS_TAB) }), [])
  useEffect(() => {
    const on = () => setTab('effect')
    window.addEventListener('kol:open-effects', on)
    return () => window.removeEventListener('kol:open-effects', on)
  }, [])
  const current = tabs?.some((t) => t.value === tab) ? tab : tabs?.[0].value

  /* nine at once (labs/Variations.jsx), opened from the Randomiser's tab; it goes with the tab and with the piece */
  const [nine, setNine] = useState(false)
  const showNine = nine && current === ROLLS_TAB && variesInGrid(layer)
  useEffect(() => { if (nine && !showNine) setNine(false) }, [nine, showNine])
  const closeNine = useCallback(() => setNine(false), [])
  const grid = variesInGrid(layer) ? { on: showNine, toggle: () => setNine((v) => !v) } : null
  const nineView = showNine ? <Variations layer={layer} onClose={closeNine} /> : null

  const needsSource = layer?.type === 'photo' && !layer.src && layer.srcType !== 'webcam'
  /* a kinetic layer's preset is the composer's own, never the generic loop list's (which answered Circle morph) */
  const presetLabel = layer?.presetId
    ? ((layer.type === 'kinetic' ? KINETIC_PRESETS.find((p) => p.id === layer.presetId) : presetById(layer.presetId))?.label ?? layer.presetLabel)
    : null
  const pick = (row) => { if (row.key !== 'picture' && row.run) setFromPicture(false); row.run?.() }

  /* the switcher's mark opens Labs' menus (the retired top rail's, W1.2) */
  useMainMenu({ menus: LABS_MENUS, app: appRows({ mode: 'labs' }) })
  const body = (
    <>
      {layer && (layer.type === 'photo' || layer.loopGroup === 'paratype') && (
        <div className="flex flex-col gap-2 px-4 pb-3 empty:hidden">
          {layer.type === 'photo' ? <EffectChips layer={layer} /> : <GlyphChips layer={layer} />}
        </div>
      )}
      {layer?.type === 'photo' && (current === ROLLS_TAB ? <PictureRolls key={layer.id} layer={layer} /> : <EffectBody key={layer.id} layer={layer} tab={current} />)}
      {layer?.type === 'loop' && (SWELL(layer) && current === 'generate' ? <LineSwellLabs key={layer.id} layer={layer} /> : <GenerativeBody key={layer.id} layer={layer} tab={current} picker={!phone} grid={grid} />)}
      {layer?.type === 'generate' && <GenerateLabs key={layer.id} layer={layer} tab={current} grid={grid} />}
      {layer?.type === 'misc' && <GenerativeBody key={layer.id} layer={layer} tab={current} tree={MISC_TREE} picker={!phone} grid={grid} />}
      {layer?.type === 'kinetic' && <KineticBody key={layer.id} layer={layer} tab={current} />}
    </>
  )
  const windows = (
    <>
      {needsSource && <SourceCard layer={layer} title={sheetLabels(layer).title} onBack={() => removeLayer(layer.id)} />}
      <ModalSearchHost mode="labs" />
      <LabsWindows />
    </>
  )
  if (phone) {
    /* THE PHONE (plan 102 3.1): the stage is the screen; the top bar names the piece; one rail holds the rest. The start
       picker is the rail's catalog: open while the stage is empty, or from the name */
    const step = (dir) => { const pt = layer && stepPreset(layer, dir); if (pt) updateLayer(layer.id, pt) }
    return (
      <>
        <LabsStage phone grid={nineView} />
        <PhoneTop title={presetLabel ?? railTitle(layer)} sub={presetLabel ? railTitle(layer) : null} onName={() => setPicker(true)}
          onStep={layer ? step : null} onExport={layer ? labsAction('export') : null}
          more={[
            [{ label: 'Preview', run: labsAction('preview') }, { label: 'Save', run: labsAction('save') }, { label: 'File', run: labsAction('file') }, { label: 'To start', run: () => transport.rewind?.() }],
            PLACES.filter((x) => x.label !== 'Labs' && (x.label !== 'Randomiser' || tabs?.includes(ROLLS))),
          ]} />
        <PhoneRail screen="labs"
          head={<LabsPhoneHead layer={layer} />}
          tabs={layer && <PhoneTabs tabs={tabs} value={current} onChange={setTab} />}
          onCloseCatalog={() => setPicker(false)}
          catalog={picker && !needsSource && (
            <PhoneCatalog rows={pickerRows} onPicked={() => setPicker(false)} onClose={() => setPicker(false)} />
          )}>
          {body}
        </PhoneRail>
        {windows}
      </>
    )
  }
  return (
    <EditorShell docked
      toolbar={<LabsTransport railsHidden={railsHidden} onRails={() => setRailsHidden((v) => !v)} />}
      /* the rails take the Editor's resize edges (his, 2026-11-28: "why cant i grab to resize the rails?"), on the same
         two sizes, so a width set on one screen holds on the others */
      left={!railsHidden && <RailResize token="kol-kolbox-rail-left" side="left"><LeftRail variant="labs" rows={[pictureRow, ...rows, RANDOMISER_ROW]} onPick={pick} /></RailResize>}
      right={!railsHidden && (
        <RailResize token="kol-kolbox-rail-right" side="right">
        <RailTop.Provider value={<RightRailTop onPreview={labsAction('preview')} onExport={labsAction('export')} />}>
        <RightRail variant="labs" title={fromPicture ? pictureRow.label : railTitle(layer)} meta={fromPicture ? null : presetLabel} tabs={fromPicture ? null : tabs} tab={current} onTab={setTab}>
          {fromPicture ? <FromPicture onPicked={() => setFromPicture(false)} /> : body}
        </RightRail>
        </RailTop.Provider>
        </RailResize>
      )}
    >
      {/* the output with the engine's on-canvas editors (round 4 W7), its zoom, pan and fps (round 4, 6.3) */}
      <LabsStage grid={nineView} />
      {picker && !needsSource && (
        <LabsStartPicker
          rows={pickerRows}
          initialOpen={door}
          hasMedia={hasMedia}
          onNeedMedia={(key) => { setDoor(key); setOnly('photo', { filters: [], fxGroup: null }) }}
          onPicked={() => { setDoor(null); setPicker(false) }}
          onClose={() => { setDoor(null); setPicker(false) }}
        />
      )}
      {/* the editor's windows on Labs: Output, File, Batch export, the bake, Shortcuts, Settings, the media picker (it
          serves the source card's From library too) and Files (round 4, 6.1, 6.2, 7.3) */}
      {windows}
    </EditorShell>
  )
}

/* the real Labs' draft (round 4, W9): its own slot, never the editor's, read back without asking (plan 91 7.1) */
export default function Labs() {
  return (
    <Providers draftKey={LABS_DRAFT_KEY}>
      <Screen />
    </Providers>
  )
}

/* THE RAIL'S HEAD ON A PHONE (plan 102 3.7): one Play, the loop, Undo and Redo; Grab where the piece has a camera or a
   drag rig; Roll where the body hands one */
function LabsPhoneHead({ layer }) {
  const grab = !!useAppSettings().grab
  const loop = layer?.type === 'loop' || layer?.type === 'misc' ? loopById(layer.loopId) : null
  const grabbable = !!loop && (loop.orbit || !!resolveCameraKeys(loop) || (loop.params ?? []).some((p) => p.key === 'orbit'))
  return (
    <>
      <PlayLoop />
      <UndoRedo />
      {grabbable && <Tap icon="hand" label="Grab" lit={grab} onClick={() => { setAppSetting('grab', !getAppSettings().grab); if (!grab) setRest('labs', 'min') }} />}
      <span className="flex-1" />
      <RollTap />
    </>
  )
}
