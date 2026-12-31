import { Transport } from '@kolkrabbi/kol-shell'
import { useEffect, useState } from 'react'
import { hostClient, hostStore } from '../host.js'
import { sampleMediaClient } from '../app/sampleMedia.js'
import { getAppSettings, isTyping, matchCombo, OutputCanvas, setMediaClient, setSettingsStore, toggleDots, transport, urlIntent, useComposeFile, useComposeState, useLabsBoot } from '../labs/engine.js'
import { useClock } from '../labs/Transport.jsx'
import GenerativeBody from '../labs/Generative.jsx'
import { CURVES, CYCLES, firstMorphPreset, MORPH_TYPES, morphPresetById, morphPresets, removeStep, reorderStep, sampleTrack, setMorph, stepLabel, useGeneratorLibrary } from '../morphScreen/engine.js'
import { loadMorphPreset, morphTimeline, useMorphStage } from '../morphScreen/stage.js'
import LabsWindows from '../labs/LabsWindows.jsx'
import StepPicker from '../morphScreen/StepPicker.jsx'
import { appRows, labsAction, LABS_MENUS } from '../ui/MenuMain.jsx'
import { useMainMenu } from '../app/chrome.js'
import LeftRail from '../ui/LeftRail.jsx'
import { RailHint, RailResize } from '@kolkrabbi/kol-component'
import RightRail, { RailTop, RightRailTop } from '../ui/RightRail.jsx'
import { askPrompt } from '../ui/ask.js'
import ModalSearchHost from '../search/ModalSearchHost.jsx'
import Providers from '../app/Providers.jsx'
import { useKeyFacts } from '../state/keyFacts.js'
import LabsStage from '../labs/Stage.jsx'
import RailDropdown from '../phone/RailDropdown.jsx'
import { MobileWork, PhoneCatalog } from '@kolkrabbi/kol-shell'
import WorkHead from '../phone/WorkHead.jsx'
import { PLACES, useWorkRail } from '../phone/phone.js'
import { Button, MenuDropdown, ChassisEditor, LabeledControl, LabeledControlSection, ControlGroup, ControlSlider, StepList, TimelineDock, Switch, ToggleGroup, ToolSplit, useMobile } from '@kolkrabbi/kol-component'

/* Morph (plan 4.3, Figma plan W17): its own mode, Morph lit on the track. The package's morph on the real engine: the
   store, presets and stage rule through ../morph/. LeftRail labs picks (the Morph section of the real Labs picker: the
   three types, each with its categories); RightRail labs holds the real Morph rail's settings (mode, Type, Category,
   Preset, the steps, Curve, Cycle, Sync loop, Resolution, Save). The timeline on, the transport toolbar off (Figma plan
   W15). Steps (plan 4.1), as the real MorphTab: the plus opens the add-step picker, a step pressed goes on the stage
   for editing with its Generate, Style and Animation fields in the rail (the Labs bodies), a drag or Alt+Up/Down
   reorders, Save names the morph and writes it to the file library; ⌘O opens the Files window. */
/* the host's media, or the sample library when it passed none (W4.2) */
setMediaClient(hostClient() ?? sampleMediaClient)
setSettingsStore(hostStore('kolbox-labs'))

const MODE_TABS = MORPH_TYPES.map((t) => ({ value: t.id, label: t.label }))
/* the mode strip, as the real MorphTab's: a mode the steps cannot take is a disabled tab, its reason the tab's tip */
const modeTabs = (blocked) => MORPH_TYPES.map((t) => ({ value: t.id, label: t.label, disabled: !!blocked[t.id], tooltip: blocked[t.id] ?? undefined }))
const GEN_TABS = [{ value: 'generate', label: 'Generate' }, { value: 'style', label: 'Style' }, { value: 'anim', label: 'Animation' }]
const PHONE_TABS = [{ value: 'settings', label: 'Settings' }, { value: 'timeline', label: 'Timeline' }]
const categoriesOf = (type) => [...new Set(morphPresets().filter((p) => p.type === type).map((p) => p.category))]

/* the timeline on the engine's transport and the engine's layers, as the real Morph shows it (morph/stage.js
   morphTimeline); its own component, since the clock re-renders it every tick. The + adds a key at the head on the
   selected layer's first writable track, as the real one; a press on a row selects its layer; the eye and the lock
   are the engine's. The panel's own button hides it. */
function MorphTimeline({ morph, onClose, transport }) {
  const c = useClock()
  const { layers, selectedIds, select, toggleLayer, toggleLayerLock, updateLayer, currentPresetName } = useComposeState()
  const { rows, count } = morphTimeline({ layers, morph, selectedIds, seconds: c.loopSeconds })
  const target = rows.find((r) => r.key && !r.readOnly && selectedIds.includes(r.layerId))
  const addKey = () => {
    const t = c.t
    updateLayer(target.layerId, { [target.key]: { bind: 'track', keys: [...target.keys, { t, v: sampleTrack(target.keys, t), easing: 'linear' }].sort((a, b) => a.t - b.t) } })
  }
  return (
    <TimelineDock layers transport={transport}
      tracks={rows}
      title={currentPresetName || 'Untitled'}
      count={count}
      time={c.time}
      duration={c.loopSeconds}
      playing={c.playing}
      loop={c.loop}
      onSeek={(s) => c.seek(s / c.loopSeconds)}
      onPlay={(on) => (on ? c.play() : c.pause())}
      onLoop={c.setLoop}
      onAddKeyframe={target ? addKey : undefined}
      onKeyframe={(_, __, k) => k.step != null && setMorph({ editRequest: k.step })}
      onSelect={(r) => r.layerId && select(r.layerId)}
      onToggleVisible={(r) => toggleLayer(r.layerId)}
      onToggleLock={(r) => toggleLayerLock(r.layerId)}
      onClose={onClose}
    />
  )
}

/* the transport toolbar while the timeline is hidden (Labs' toolbar, Figma plan W15), its Timeline cell bringing the
   timeline back */
function MorphTransport({ onTimeline }) {
  const c = useClock()
  return (
    <Transport
      playing={c.playing}
      time={c.time}
      loop={c.loop}
      length={Math.round(c.loopSeconds * 100) / 100}
      onPlay={(on) => (on ? c.play() : c.pause())}
      before={<><ToolSplit icon="rewind" label="Rewind" onClick={c.rewind} /><ToolSplit icon="stop" label="Stop" onClick={c.stop} /></>}
      onLoop={c.setLoop}
      onLength={c.setLoopSeconds}
      end={<ToolSplit icon="panel-bottom" label="Timeline" onClick={onTimeline} />}
    />
  )
}

/* Save, as the real MorphTab's: two steps or more; a morph not yet saved asks its name first ("Name this morph:", the
   real prompt's words and buttons), then the frame's spec with the morph on it goes into the file library; a morph
   opened from a file overwrites it. An edit in progress ends first and the stage rebuilds. */
function useSave(morph, endEdit) {
  const { setCurrentPresetId, setCurrentPresetName } = useComposeState()
  const { buildSavedSpec } = useComposeFile()
  const { addItem, updateItem } = useGeneratorLibrary()
  const [asking, setAsking] = useState(false)
  const write = async (name) => {
    const { steps, mode, curve, cycle, resolution, fileId } = morph
    endEdit()
    const spec = { ...(await buildSavedSpec(name || null)), mode: 'morph', morph: { mode, loopId: morph.loopId, steps, curve, cycle, resolution, syncLoop: morph.syncLoop, seconds: transport.getLoopSeconds() } }
    if (fileId) { updateItem('preset', fileId, spec); return }
    const id = addItem('preset', spec)
    if (id) { setMorph({ fileId: id, fileName: name || null }); setCurrentPresetId(id); setCurrentPresetName(name || null) }
  }
  const save = () => {
    if (morph.steps.length < 2) return
    if (morph.fileId) write(morph.fileName)
    else setAsking(true)
  }
  return { save, asking, cancel: () => setAsking(false), submit: (name) => { setAsking(false); write(name) } }
}

/* the first visit has had its opening morph */
let seeded = false

function Screen() {
  const { aspect, setAspect, selectedId, select } = useComposeState()
  const { morph, layer, blocked, editStep, endEdit } = useMorphStage()
  const { steps, mode, editing } = morph
  const current = morphPresetById(morph.presetId)
  const saving = useSave(morph, endEdit)
  /* the name, in the one prompt (kol-component's ModalProvider, through ui/ask.js; W31.2 batch 4) */
  useEffect(() => { if (saving.asking) askPrompt({ title: 'Name this morph:' }).then((v) => (v == null ? saving.cancel() : saving.submit(v))) }, [saving.asking]) // eslint-disable-line react-hooks/exhaustive-deps
  const [editTab, setEditTab] = useState('generate')
  const phone = useMobile()
  const [moved, setMoved] = useState(false)
  const [phoneTab, setPhoneTab] = useState('settings')
  const [catalog, setCatalog] = useState(false)
  const workRail = useWorkRail('morph', { on: phone, up: catalog })
  useEffect(() => { setEditTab('generate') }, [editing])

  useEffect(() => { if (!getAppSettings().defaultAspect) setAspect(aspect) }, []) // eslint-disable-line react-hooks/exhaustive-deps
  useLabsBoot()
  /* the one layer stays selected, as on Labs: every write resolves its subject from the selection */
  useEffect(() => { if (layer && selectedId !== layer.id) select(layer.id) }, [layer, selectedId, select])
  /* the route says the rail, as the real LabsView's /morph: the surface is on while the screen is, off when it goes.
     A morph nobody has touched opens on the first Shape run, its two steps on the stage (plan 105 4.1: it was an empty
     frame and a sentence); still until Play, his rule. Once per visit of the app, so steps he takes away stay away. */
  useEffect(() => {
    const { open, fresh } = urlIntent()
    if (!seeded && !open && !fresh && !morph.steps.length && !morph.fileId) loadMorphPreset(firstMorphPreset('shape'))
    seeded = true
    setMorph({ active: true })
    return () => setMorph({ active: false, editing: null })
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  /* the real dock under the Morph rail, in his design (round 4, W8): the timeline is up on Morph and its own button
     hides it, the transport toolbar standing in until its Timeline cell (or Window › Timeline) brings it back; Output
     and File are the Window menu's windows (labs/LabsWindows.jsx, Labs' rows), with Export and Preview; Window ›
     Timeline added to Labs' Window rows */
  /* on mobile (round 4, W15) it starts down: the stage and the rails share the height; its Timeline cell brings it up */
  const [timelineOn, setTimelineOn] = useState(() => !phone)
  const menus = LABS_MENUS.map((m) => (m.label === 'Window'
    ? { ...m, groups: [...m.groups, [{ label: 'Timeline', check: timelineOn, run: () => setTimelineOn((v) => !v) }]] }
    : m))

  /* Space plays and pauses, as on the real labs chrome; M shows the modulation dots of the step being edited */
  const inStep = editing != null && !!layer
  useKeyFacts({ generator: inStep })
  useEffect(() => {
    const onKey = (e) => { if (!isTyping(e) && e.code === 'Space') { e.preventDefault(); transport.toggle() } else if (inStep && !isTyping(e) && matchCombo(e, 'Shift+M')) toggleDots() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [inStep])

  /* the picker: the real Labs picker's Morph section, a type opens its categories, a category loads its first run */
  const rows = MORPH_TYPES.map((t) => ({
    key: `morph:${t.id}`,
    icon: t.icon,
    label: t.label,
    sub: categoriesOf(t.id).map((c) => ({
      key: `morph:${t.id}:${c}`,
      label: c,
      run: () => loadMorphPreset(firstMorphPreset(t.id, c)),
      active: current?.type === t.id && current.category === c,
    })),
  }))

  /* Type, Category, Preset: the Morph rail's picking stack (its TreePicker); a morph built by hand shows its mode */
  const type = current?.type ?? mode
  const category = current?.category ?? categoriesOf(type)[0]
  const presets = morphPresets().filter((p) => p.type === type && p.category === category)
  const pickPreset = (id) => loadMorphPreset(morphPresetById(id))
  const setSetting = (k, v) => setMorph({ [k]: v })

  /* the switcher's mark opens Morph's menus (the retired top rail's, W1.2) */
  useMainMenu({ menus, app: appRows({ mode: 'morph' }) })
  const morphSettings = (
    <>
          <LabeledControlSection variant="editor" label="Steps" end={<Button iconOnly="plus" aria-label="Add a step" onClick={() => setMorph({ active: true, picker: 'preset' })}/>}>
            {/* the steps, KOL's StepList in the rail's look (kol-ds-ui plan-2026-12-09-fxr-forks-home 3.17): a press edits a
                step, a drag or Alt+Up/Down reorders it through the store's reorderStep */}
            <StepList variant="rail" items={steps.map((s, i) => ({ id: i, label: stepLabel(s, i) }))} activeIndex={editing} onSelect={editStep} onRemove={removeStep} onMove={reorderStep} />
            {steps.length < 2 && <RailHint docked className="kol-ui-help">Two steps or more and the stage plays the morph.</RailHint>}
            {steps.length >= 2 && blocked[mode] && <RailHint docked className="kol-ui-help">{blocked[mode]}</RailHint>}
          </LabeledControlSection>
          <LabeledControlSection variant="editor">
            <LabeledControl horizontal label="Curve"><RailDropdown name="curve" className="min-w-0 flex-1" value={morph.curve} options={CURVES} onChange={(v) => setSetting('curve', v)} /></LabeledControl>
            <LabeledControl horizontal label="Cycle"><RailDropdown name="cycle" className="min-w-0 flex-1" value={morph.cycle} options={CYCLES} onChange={(v) => setSetting('cycle', v)} /></LabeledControl>
            <LabeledControl horizontal label="Sync loop"><span className="flex flex-1 justify-end"><Switch size={phone ? undefined : 'xs'} variant="bare" aria-label="Sync loop" checked={!!morph.syncLoop} onChange={(v) => setSetting('syncLoop', v)} /></span></LabeledControl>
            {mode === 'shape' && (
              <LabeledControl horizontal label="Resolution">
                <ControlGroup className="inline-flex min-w-0 flex-1" readout="text" aria-label="Resolution" value={morph.resolution} min={0} max={1024} step={1} formatValue={(v) => (v ? v : 'Auto')} onChange={(v) => setSetting('resolution', v)}><ControlSlider /></ControlGroup>
              </LabeledControl>
            )}
          </LabeledControlSection>
          {/* a morph needs two steps to save; until then the button is not drawn */}
          {steps.length >= 2 && (
            <LabeledControlSection variant="editor">
              <Button variant="accent" className="w-full" onClick={saving.save}>{morph.fileId ? 'Save' : 'Save…'}</Button>
            </LabeledControlSection>
          )}
    </>
  )
  const stepBody = editing != null && layer && (
    <>
      <GenerativeBody key={layer.id} layer={layer} tab={editTab} picker={false} />
      <LabeledControlSection variant="editor"><RailHint docked className="kol-ui-help">Editing step {editing + 1} — press Play to run the morph.</RailHint></LabeledControlSection>
    </>
  )
  if (phone) {
    /* MOBILE, KOL's MobileWork: the picture is the screen; the name opens the morph catalog; the rail holds the settings
       and, on its own tab, the timeline. A step being edited takes the rail, its tabs the Labs bodies', and Back leaves it */
    const at = presets.findIndex((p) => p.id === current?.id)
    const step = current && presets.length > 1 ? (dir) => pickPreset(presets[(at + dir + presets.length) % presets.length].id) : null
    const editingStep = editing != null && layer
    return (
      <>
        <MobileWork onBack={editingStep ? endEdit : () => { window.location.hash = '#/home' }} title={editingStep ? `Step ${editing + 1}` : (current?.label ?? 'Morph')} sub={editingStep ? stepLabel(steps[editing] ?? {}, editing) : (current ? `${MODE_TABS.find((t) => t.value === type)?.label} / ${category}` : morph.fileName)}
          onName={() => setCatalog((o) => !o)} nameLabel="Choose a piece" onStep={(!editingStep && step) || undefined} prevLabel="Previous preset" nextLabel="Next preset" primary={steps.length ? { label: 'Export', icon: 'download', onPress: labsAction('export') } : undefined}
          more={[
            ...(steps.length ? [[{ label: 'Preview', run: labsAction('preview') }, { label: 'File', run: labsAction('file') }, { label: 'To start', run: () => transport.rewind?.() }]] : []),
            PLACES.filter((x) => x.label !== 'Morph'),
          ]}
          moved={moved}
          rail={{
            ...workRail,
            head: steps.length > 0 ? <WorkHead roll={false} /> : undefined,
            tabs: editingStep ? GEN_TABS : PHONE_TABS, tab: editingStep ? editTab : phoneTab, onTab: editingStep ? setEditTab : setPhoneTab,
            rows: editingStep || phoneTab === 'timeline' ? undefined : [
              { label: 'Mode', control: <ToggleGroup ariaLabel="Mode" className="w-full" options={modeTabs(blocked)} value={mode} onChange={(v) => !blocked[v] && setMorph({ mode: v })} /> },
            ],
            content: editingStep ? stepBody : phoneTab === 'timeline' ? <div className="-mx-(--kol-phone-margin) h-[320px]"><MorphTimeline morph={morph} transport={false} onClose={() => setPhoneTab('settings')} /></div> : morphSettings,
            onCloseCatalog: () => setCatalog(false),
            catalog: catalog ? <PhoneCatalog title="Choose a piece" rows={rows} onPicked={() => setCatalog(false)} onClose={() => setCatalog(false)} /> : null,
          }}>
          <LabsStage phone onMoved={setMoved} />
        </MobileWork>
        <StepPicker />
        <ModalSearchHost mode="morph" />
        <LabsWindows files={false} />
      </>
    )
  }
  return (
    <ChassisEditor docked
      canvasFooter={timelineOn && <MorphTimeline morph={morph} onClose={() => setTimelineOn(false)} />}
      toolbar={!timelineOn && <MorphTransport onTimeline={() => setTimelineOn(true)} />}
      left={<RailResize token="kol-kolbox-rail-left" side="left"><LeftRail variant="labs" rows={rows} onPick={(r) => r.run?.()} /></RailResize>}
      right={<RailResize token="kol-kolbox-rail-right" side="right"><RailTop.Provider value={<RightRailTop onPreview={labsAction('preview')} onExport={labsAction('export')} />}>{editing != null && layer ? (
        /* a step being edited: its own fields, the Labs bodies writing to the step on the stage; the header's arrow goes
           back to the morph's settings */
        <RightRail
          variant="labs"
          title={`Step ${editing + 1}`}
          meta={stepLabel(steps[editing] ?? {}, editing)}
          actions={<Button iconOnly="arrow-left" aria-label="Back to Morph" onClick={endEdit}/>}
          tabs={GEN_TABS}
          tab={editTab}
          onTab={setEditTab}
        >
          {stepBody}
        </RightRail>
      ) : (
        <RightRail variant="labs" title="Morph" meta={morph.fileName} tabs={modeTabs(blocked)} tab={mode} onTab={(v) => !blocked[v] && setMorph({ mode: v })}>
          <LabeledControlSection variant="editor">
            <LabeledControl horizontal label="Type">
              <MenuDropdown fused={false} className="min-w-0 flex-1" value={type} options={MODE_TABS} onChange={(t) => loadMorphPreset(firstMorphPreset(t))} />
            </LabeledControl>
            <LabeledControl horizontal label="Category">
              <MenuDropdown fused={false} className="min-w-0 flex-1" value={category} options={categoriesOf(type)} onChange={(c) => loadMorphPreset(firstMorphPreset(type, c))} />
            </LabeledControl>
            <LabeledControl label="Preset">
              <MenuDropdown fused={false} className="min-w-0 w-full" ariaLabel="Preset" value={current?.id ?? ''} options={current ? presets.map((p) => ({ value: p.id, label: p.label })) : []} onChange={pickPreset} />
            </LabeledControl>
          </LabeledControlSection>
          {morphSettings}
        </RightRail>
      )}</RailTop.Provider></RailResize>}
    >
      <div className="flex h-full p-8">
        {/* `.kol-design-editor` is the root class the engine's sheet scopes to; it stays on this box */}
        <div className="kol-design-editor min-h-0 min-w-0 flex-1" data-output>
          <OutputCanvas />
        </div>
      </div>
      <StepPicker />
      <ModalSearchHost mode="morph" />
      <LabsWindows files={false} />
    </ChassisEditor>
  )
}

/* no draft: the morph's steps are the store's module state, so they outlive a move; each visit opens on the morph in
   the store, or the first time on the first Shape run */
export default function Morph() {
  return (
    <Providers persistDraft={false}>
      <Screen />
    </Providers>
  )
}
