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
import { layerIs3D, withBadge3D } from '../labs/Parts.jsx'
import GenerateLabs, { generateTitle } from '../labs/Generate.jsx'
import KineticBody from '../labs/Kinetic.jsx'
import EffectBody, { EFFECT_TABS, EffectChips, effectTitle, SourceCard } from '../labs/Effect.jsx'
import LabsTransport, { LabsDice } from '../labs/Transport.jsx'
import LabsStage from '../labs/Stage.jsx'
import LabsWindows from '../labs/LabsWindows.jsx'
import FromPicture from '../labs/FromPicture.jsx'
import LineSwellLabs from '../labs/LineSwellLabs.jsx'
import InterfaceLabs from '../labs/InterfaceLabs.jsx'
import { isBoard } from '../labs/boardEdit.js'
import { PictureRolls } from '../labs/Rolls.jsx'
import Variations, { variesInGrid } from '../labs/Variations.jsx'
import LeftRail from '../ui/LeftRail.jsx'
import LayersList from '../shell/layers/LayersList.jsx'
import { iconFor, useLayerRows } from '../ui/layerRows.js'
import PlayHost from '../play/play.jsx'
import { RailResize } from '@kolkrabbi/kol-component'
import RightRail, { RailTop, RightRailTop } from '../ui/RightRail.jsx'
import { appRows, labsAction, LABS_MENUS } from '../ui/MenuMain.jsx'
import { useMainMenu } from '../app/chrome.js'
import ModalSearchHost from '../search/ModalSearchHost.jsx'
import Providers from '../app/Providers.jsx'
import LabsStartPicker from '../app/LabsStartPicker.jsx'
import { useLabsAddress } from '../app/labsAddress.js'
import { Button, ButtonGroup, ChassisEditor, LabeledControl, LabeledControlSection, Menu, MenuDropdown, OriginPicker, TabsRow, useMobile } from '@kolkrabbi/kol-component'
import RailDropdown from '../phone/RailDropdown.jsx'
import { ASPECTS } from '../shell/aspects.js'
import { loopById, resolveCameraKeys, useAppSettings } from '../labs/engine.js'
import { MobileWork, PhoneCatalog } from '@kolkrabbi/kol-shell'
import WorkHead from '../phone/WorkHead.jsx'
import { onRolls, PLACES, ROLLS_TAB, setRest, takeRolls, useWorkRail } from '../phone/phone.js'

/* Labs (plan 4.1): the Shell with Labs lit; LeftRail labs is the lab picker, RightRail labs the open lab's title, tabs
   and settings; the canvas is the engine's output. State, catalog and every write are the package's own, through
   ../labs/engine.js. It opens on the start picker (round 4, W9), as the real Labs: nothing on the stage until a pick,
   unless the address names one or the draft is restored. Timeline off, the transport toolbar on (Figma plan W15), on the engine's
   transport. */
/* the host's media, or the sample library when it passed none (W4.2) */
setMediaClient(hostClient() ?? sampleMediaClient)
setSettingsStore(hostStore('kolbox-labs'))


/* the Randomiser, a tab of the rail (plan 103 4.1, plan 105 3.6): for a piece that rolls */
const ROLLS = { value: ROLLS_TAB, label: 'Randomiser' }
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
    <ButtonGroup wrap>
      {presetsInSub('paratype', 'Glyphs').map((p) => (
        /* variant secondary, variant ghost: one of a row is picked; it takes the stronger fill and the rest none */
        <Button key={p.id} variant={p.id === layer.presetId ? 'secondary' : 'ghost'} onClick={() => p.id !== layer.presetId && setOnly(layer.type, presetLayerPatch(p, layer.loopGroup))}>{p.label}</Button>
      ))}
    </ButtonGroup>
  )
}

/* THE EFFECT (plan 115 4.2, his P13: "'Effects' with the effect type that was selected"): the catalog's Effects, each
   category a submenu of its effects, the one on the page checked */
const effectKinds = (rows) => rows.find((r) => r.key === 'sec:effects')?.sub ?? []
function EffectPicker({ rows }) {
  const cats = effectKinds(rows)
  const label = cats.find((c) => c.active)?.label ?? 'Choose an effect'
  const groups = [cats.map((c) => ({ label: c.label, icon: c.icon, submenu: [c.pages.flatMap((p) => p.children ?? [p]).map((p) => ({ label: p.label, check: !!p.active, run: p.onSelect }))] }))]
  return (
    <div className="flex px-4 pb-3" data-labs-effect>
      {/* KOL's MenuDropdown; fxr's stretched Button is in `_local/retired/218-plan-126-scan-swaps/Labs.jsx` */}
      <MenuDropdown fused={false} variant="primary" className="w-full" ariaLabel="Effect" value={label}
        menu={(m) => <Menu aria-label="Effect" {...m} onSelect={(r) => r.run?.()} groups={groups} placement="bottom-start" />} />
    </div>
  )
}

/* THE FRAME (plan 115 4.3, his P12): the page's ratio; a picture's fill (Fit, Fill, Stretch: contain, cover, fill) and
   the point of it the frame holds (KOL's OriginPicker, compose/build.js focusOf) */
const FILLS = [{ value: 'contain', label: 'Fit' }, { value: 'cover', label: 'Fill' }, { value: 'fill', label: 'Stretch' }]
function FrameSection({ layer }) {
  const { aspect, setAspect, updateLayer } = useComposeState()
  const picture = layer?.type === 'photo' && (!!layer.src || layer.srcType === 'webcam')
  return (
    <LabeledControlSection variant="editor" label="Frame" data-labs-frame>
      <LabeledControl horizontal label="Ratio">
        <RailDropdown name="ratio" className="min-w-0 flex-1" value={aspect} options={ASPECTS.filter((a) => a.id !== 'custom').map((a) => ({ value: a.id, label: a.label }))} onChange={setAspect} />
      </LabeledControl>
      {picture && (
        <>
          <LabeledControl horizontal label="Fill">
            <TabsRow variant="track" className="w-full" tabs={FILLS} value={layer.fit ?? 'cover'} onChange={(fit) => updateLayer(layer.id, { fit })} />
          </LabeledControl>
          <LabeledControl horizontal label="Focus">
            <OriginPicker value={Array.isArray(layer.focus) ? layer.focus : [0.5, 0.5]} onChange={(focus) => updateLayer(layer.id, { focus })} />
          </LabeledControl>
        </>
      )}
    </LabeledControlSection>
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

/* `before`: one more rail at the left of Labs' own (the dev space's list of pieces, pages/DevNew.jsx, plan 120 7.1).
   `address: false`: the host owns the pick, so Labs neither reads it from the address nor seeds Flow on an empty stage */
export function LabsScreen({ before = null, address = true }) {
  const { aspect, setAspect, selectedId, select, removeLayer, undo, redo, updateLayer } = useComposeState()
  const { layer, setOnly } = useLabsLayer()
  const rows = useCatalog()

  /* the provider seeds a square canvas under a 4:5 aspect; labs' boot then reads the default aspect and loop length */
  useEffect(() => { if (!getAppSettings().defaultAspect) setAspect(aspect) }, []) // eslint-disable-line react-hooks/exhaustive-deps
  useLabsBoot()
  /* the pick in the address: read once on arrival, written on every pick (app/labsAddress.js) */
  /* `address` is fixed for a mount, so the hook order never changes */
  if (address) useLabsAddress() // eslint-disable-line react-hooks/rules-of-hooks

  /* the start picker, the real LabsBody's rule: open while the stage is empty, gone on a pick, back when the layer goes.
     Effects on a stage with no media makes the empty photo layer (its source card asks for the media) and remembers the
     door; the media landing opens the picker again on that door */
  /* his ruling 2026-11-18: "this is only a quick select for mobile, not a standard labs greeting". The picker shows on a
     phone only; on a desktop an empty stage opens Flow, as kolbox did before, and the left rail is the picker */
  const phone = useMobile()
  const [moved, setMoved] = useState(false)
  const grab = !!useAppSettings().grab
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
    if (!address || phone || seeded.current || new URL(window.location.href).searchParams.get('preset')) return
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
      if (bare && e.shiftKey && (e.key === 'm' || e.key === 'M')) { toggleDots(); return } /* M alone is Motion on / off, labs/useLabsKeys.js */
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
  /* the desk rolls from the toolbar's dice (plan 115 4.1); a phone keeps its Randomiser tab */
  /* THE DESK'S ONE LIST (plan 120 2.1): a loop has no tabs on a desk, its settings are one list of sections
     (labs/Generative.jsx, tab 'list'). A phone keeps its tabs, as do Line Swell, the Interface board, Generate, an
     effect on a photo and kinetic type */
  const listed = !phone && (layer?.type === 'loop' || layer?.type === 'misc') && !SWELL(layer) && !isBoard(layer)
  const tabs = listed ? null : rolls(layer) && phone ? [...bare, ROLLS] : bare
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
  const current = listed ? 'list' : tabs?.some((t) => t.value === tab) ? tab : tabs?.[0].value

  /* nine at once (labs/Variations.jsx), opened from the Randomiser's tab; it goes with the tab and with the piece */
  const [nine, setNine] = useState(false)
  const showNine = nine && current === ROLLS_TAB && variesInGrid(layer)
  useEffect(() => { if (nine && !showNine) setNine(false) }, [nine, showNine])
  const closeNine = useCallback(() => setNine(false), [])
  const grid = variesInGrid(layer) ? { on: showNine, toggle: () => setNine((v) => !v) } : null
  const nineView = showNine ? <Variations layer={layer} onClose={closeNine} /> : null

  const needsSource = layer?.type === 'photo' && !layer.src && layer.srcType !== 'webcam'
  const catalogOpen = picker && !needsSource
  const workRail = useWorkRail('labs', { on: phone, up: catalogOpen })
  /* A PAGE IS EFFECTS OR GENERATIVE (plan 115 4.2, his P10): one switch at the rail's head. Effects makes the page's one
     layer an empty picture, so the source card asks for it; Generative opens Flow, the desk's first piece */
  const kind = layer?.type === 'photo' ? 'effects' : 'generative'
  const setKind = (k) => {
    if (k === kind) return
    if (k === 'effects') setOnly('photo', { filters: [], fxGroup: null })
    else rows.flatMap((r) => r.sub ?? [r]).find((r) => r.label === 'Flow')?.run?.()
  }
  /* the switcher's picture, above Settings (KolboxView's LABS_FOOT): the card asks again, on Effects */
  const [asking, setAsking] = useState(false)
  const kindRef = useRef(setKind); kindRef.current = setKind
  useEffect(() => {
    const on = () => { if (ref.current.layer?.type === 'photo') setAsking(true); else kindRef.current('effects') }
    window.addEventListener('fxr:labs-picture', on)
    return () => window.removeEventListener('fxr:labs-picture', on)
  }, [])
  useEffect(() => { setAsking(false) }, [layer?.src, layer?.srcType, layer?.id])
  /* a kinetic layer's preset is the composer's own, never the generic loop list's (which answered Circle morph) */
  const presetLabel = layer?.presetId
    ? ((layer.type === 'kinetic' ? KINETIC_PRESETS.find((p) => p.id === layer.presetId) : presetById(layer.presetId))?.label ?? layer.presetLabel)
    : null

  /* the switcher's mark opens Labs' menus (the retired top rail's, W1.2) */
  useMainMenu({ menus: LABS_MENUS, app: appRows({ mode: 'labs' }) })
  const body = (
    <>
      {!phone && layer?.type === 'photo' && <EffectPicker rows={rows} />}
      {layer && (layer.type === 'photo' || layer.loopGroup === 'paratype') && (
        <div className="flex flex-col gap-2 px-4 pb-3 empty:hidden">
          {layer.type === 'photo' ? <EffectChips layer={layer} /> : <GlyphChips layer={layer} />}
        </div>
      )}
      {!phone && layer && <FrameSection layer={layer} />}
      {layer?.type === 'photo' && (current === ROLLS_TAB ? <PictureRolls key={layer.id} layer={layer} /> : <EffectBody key={layer.id} layer={layer} tab={current} />)}
      {layer?.type === 'loop' && (SWELL(layer) && current === 'generate' ? <LineSwellLabs key={layer.id} layer={layer} /> : isBoard(layer) ? <InterfaceLabs key={layer.id} layer={layer} tab={current} picker={!phone} grid={grid} dice={!phone} /> : <GenerativeBody key={layer.id} layer={layer} tab={current} picker={!phone} grid={grid} dice={!phone} />)}
      {layer?.type === 'generate' && <GenerateLabs key={layer.id} layer={layer} tab={current} grid={grid} />}
      {layer?.type === 'misc' && <GenerativeBody key={layer.id} layer={layer} tab={current} tree={MISC_TREE} picker={!phone} grid={grid} dice={!phone} />}
      {layer?.type === 'kinetic' && <KineticBody key={layer.id} layer={layer} tab={current} />}
    </>
  )
  const windows = (
    <>
      {(needsSource || (asking && layer?.type === 'photo')) && <SourceCard layer={layer} title={sheetLabels(layer).title} onBack={() => (asking ? setAsking(false) : removeLayer(layer.id))} />}
      <ModalSearchHost mode="labs" />
      <LabsWindows />
    </>
  )
  if (phone) {
    /* MOBILE, KOL's MobileWork: the picture is the screen; the top row names the piece; one rail holds the rest. The start
       picker is the rail's catalog: open while the stage is empty, or from the name. With nothing chosen the row names
       Labs, and no picture, transport, undo or Export is drawn (review 2026-12-29 P41) */
    const step = (dir) => { const pt = layer && stepPreset(layer, dir); if (pt) updateLayer(layer.id, pt) }
    return (
      <>
        <MobileWork onBack={() => { window.location.hash = '#/home' }} title={layer ? (presetLabel ?? railTitle(layer)) : 'Labs'} sub={presetLabel ? railTitle(layer) : null} onName={layer ? () => setPicker((o) => !o) : undefined} nameLabel={layer ? 'Choose a piece' : undefined}
          onStep={layer ? step : undefined} prevLabel="Previous preset" nextLabel="Next preset" primary={layer ? { label: 'Export', icon: 'download', onPress: labsAction('export') } : undefined}
          more={[
            ...(layer ? [[{ label: 'Preview', run: labsAction('preview') }, { label: 'Save', run: labsAction('save') }, { label: 'File', run: labsAction('file') }, { label: 'To start', run: () => transport.rewind?.() }]] : []),
            PLACES.filter((x) => x.label !== 'Labs' && (x.label !== 'Randomiser' || tabs?.includes(ROLLS))),
          ]}
          moved={!!layer && moved}
          rail={{
            ...workRail,
            head: layer ? <WorkHead tools={grabTools(layer, grab)} /> : undefined,
            tabs: layer ? tabs : undefined, tab: current, onTab: setTab,
            content: body,
            onCloseCatalog: layer ? () => setPicker(false) : undefined,
            catalog: catalogOpen ? <PhoneCatalog title="Choose a piece" rows={pickerRows} onPicked={() => setPicker(false)} onClose={layer ? () => setPicker(false) : undefined} /> : null,
          }}>
          {layer && <LabsStage phone slots grid={nineView} onMoved={setMoved} />}
        </MobileWork>
        {windows}
      </>
    )
  }
  return (
    /* ONE CHROME (plan 115 4.1): the Editor's rails, the file head, Pages and Layers at the left; the Editor's top row at
       the right, then the piece under Effects or Generative with the kind it is; at the foot the transport alone, the
       dice beside it */
    <ChassisEditor docked
      toolbar={<div className="flex items-center gap-2"><LabsTransport />{!railsHidden && <LabsDice layer={layer} />}</div>}
      /* the rails take the Editor's resize edges (his, 2026-11-28: "why cant i grab to resize the rails?"), on the same
         two sizes, so a width set on one screen holds on the others */
      left={!railsHidden && <>{before}<RailResize token="kol-kolbox-rail-left" side="left"><LabsLeft /></RailResize></>}
      right={!railsHidden && (
        <RailResize token="kol-kolbox-rail-right" side="right">
        <RailTop.Provider value={<RightRailTop zoom play onPreview={labsAction('preview')} onExport={labsAction('export')} />}>
        <RightRail variant="labs" title={<TabsRow variant="chip" size="xs" value={kind} onChange={setKind} tabs={[{ id: 'effects', label: 'Effects' }, { id: 'generative', label: 'Generative' }]} />} meta={layer?.type === 'photo' ? effectKinds(rows).find((c) => c.active)?.label : withBadge3D(presetLabel ?? railTitle(layer), layerIs3D(layer))} tabs={tabs ?? undefined} tab={current} onTab={setTab}>
          {body}
        </RightRail>
        </RailTop.Provider>
        </RailResize>
      )}
    >
      {/* the output with the engine's on-canvas editors (round 4 W7), its zoom, pan and fps (round 4, 6.3) */}
      <LabsStage slots grid={nineView} />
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
      <PlayHost />
    </ChassisEditor>
  )
}

/* THE LEFT RAIL (plan 115 4.1, his P9, P10): the Editor's, the file's name and its real place, then Pages and Layers */
function LabsLeft() {
  const { pages, pageId, setPage, addPage, currentPresetName } = useComposeState()
  return (
    <LeftRail variant="editor"
      file={<span className="truncate">{currentPresetName || 'Untitled'}</span>}
      pages={pages.map((p) => ({ id: p.id, label: p.name, selected: p.id === pageId, onClick: () => setPage(p.id) }))}
      onAddPage={() => addPage()}
      layers={useLayerRows()}
      list={<LayersList iconFor={iconFor} />} />
  )
}

/* the real Labs' draft (round 4, W9): its own slot, never the editor's, read back without asking (plan 91 7.1) */
export default function Labs() {
  return (
    <Providers draftKey={LABS_DRAFT_KEY}>
      <LabsScreen />
    </Providers>
  )
}

/* Grab in the rail's tools, where the piece has a camera or a drag rig (plan 102 3.7) */
function grabTools(layer, on) {
  const loop = layer?.type === 'loop' || layer?.type === 'misc' ? loopById(layer.loopId) : null
  const grabbable = !!loop && (loop.orbit || !!resolveCameraKeys(loop) || (loop.params ?? []).some((p) => p.key === 'orbit'))
  return grabbable ? [{ icon: 'hand', label: 'Grab', pressed: on, onPress: () => { setAppSetting('grab', !on); if (!on) setRest('labs', 'min') } }] : []
}
