import { useEffect, useRef, useState } from 'react'
import { hostClient, hostStore } from '../host.js'
import { sampleMediaClient } from '../app/sampleMedia.js'
import {
  CANVAS_W, firstPresetPatch, groupOfPreset, KINETIC_PRESETS, loopById, OutputCanvas, presetById,
  presetComp, presetLayerPatch, PRESET_SIZES, setMediaClient, setMountedView, setSettingsStore, transport, useComposeState,
  useTool,
} from '../randomiser/engine.js'
import { EntryScreen, CategoryScreen, SourceScreen, leave, useSheetFrame } from '../randomiser/Screens.jsx'
import RailRandomiser from '../randomiser/RailRandomiser.jsx'
import { WindowMediaPickerHost } from '../shell/windows/WindowMediaPicker.jsx'
import { SaveAsHost } from '../shell/windows/WindowSaveAs.jsx'
import { randomGenerate } from '../generate/labsGenerate'
import { randomSeed } from '../labs/engine.js'
import Providers from '../app/Providers.jsx'
import MenuMain, { appRows } from '../ui/MenuMain.jsx'
import ModalSearchHost from '../search/ModalSearchHost.jsx'
import { Button, useMediaQuery, useMobile } from '@kolkrabbi/kol-component'
import { setRailOpen } from '../phone/phone.js'

/* The Randomiser (round 4, W11): the real MobileView (packages/design-editor/src/editor/mobile/MobileView.jsx), its
   flow and rules, in kolbox's kit, on the engine through this screen's own providers. His ruling: a simplified Labs,
   mainly for a phone, reached from Labs' rail (and the mark's Screens, search and a Randomiser file), never a tab on the
   mode track; a phone opens on it.
   Flow: entry (Generate or Effects) → category (the generators, Insert image or video, Back) → live (the stage and the
   panel, randomiser/RailRandomiser.jsx). Effects makes the empty photo layer and asks for its media first (From library,
   Upload, Camera, Back); once it lands, the effect list opens. The session is EPHEMERAL, as the real one: no draft,
   nothing autosaved; a reload starts fresh. A file opened by address (`?open=`) lands live; a Randomiser file from the
   Library (`?preset=<id>&cat=<group>`, kolbox's form of the pick) lands live on that preset; `?start=category|effects`
   skips the entry card, as the real Home's phone doors do. The doors' params are read once and dropped.
   The stage: 4:5 in the space the panel leaves, letterboxed (Fill covers the display); one tap plays and pauses (not on
   Penrose, whose presses are the piece), two fingers pinch about their midpoint and move it, until Start over.
   The way out is the KOL mark with the one menu, as Home has it, held above the cards' dim. */
/* the host's media, or the sample library when it passed none (W4.2) */
setMediaClient(hostClient() ?? sampleMediaClient)
setSettingsStore(hostStore('kolbox-randomiser'))

const viewCss = (v) => `translate(${v.x}px, ${v.y}px) scale(${v.s})`

function Body() {
  const { layers, addLayer, removeLayer, updateLayer, canvasW, canvasH, aspect, setAspect } = useComposeState()
  const { setTool } = useTool()
  const sheet = useSheetFrame()
  const start = () => {
    const q = new URLSearchParams(window.location.search)
    return q.get('open') || q.get('preset') ? 'live' : q.get('start') === 'category' ? 'category' : 'entry'
  }
  const [screen, setScreen] = useState(start)
  const [fxFlow, setFxFlow] = useState(false)
  const [activeId, setActiveId] = useState(null)
  const [stageFit, setStageFit] = useState('contain')
  const [railShown, setRailShown] = useState(false)
  const [sheetH, setSheetH] = useState(null)

  useEffect(() => { setMountedView('randomiser'); return () => setMountedView(null) }, [])
  /* ON A PHONE (plan 102 3.1): the picture keeps its place, full width from the top, and the panel goes over it; the
     app's bar goes while the panel is up, as it does under Labs' rail */
  const phone = useMobile()
  /* on a tablet held upright the rail and the cards stand at the side (phone/phone.css), the picture whole beside them, and the bar stays */
  const wide = useMediaQuery('(min-width: 768px)')
  const side = phone && wide
  useEffect(() => { setRailOpen('randomiser', phone && !side && screen === 'live') }, [phone, side, screen])
  useEffect(() => () => setRailOpen('randomiser', false), [])
  useEffect(() => {
    /* the provider seeds 1080 square under a 4:5 aspect; the real body sets 4:5 again, and the orbit tool for good */
    setAspect('4:5')
    setTool('orbit')
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  const active = layers.find((l) => l.id === activeId) ?? (layers.length === 1 ? layers[0] : null)
  const pickerOpen = screen === 'live' && active?.type === 'photo' && !active.src && active.srcType !== 'webcam'
  /* the real Modal law: playback stops while the source picker is open (SourceScreen's sheet chrome) */

  /* THE STAGE DRAWS FROM THE FIRST SCREEN (plan 59 W7.3): under the entry card and the generator list the stage holds a
     roll of the dice (a Generate layer) rather than an empty frame; picking a generator swaps it as the live hop does,
     Insert and Effects clear it first, and swiping the entry card away lands live on it */
  useEffect(() => {
    if ((screen === 'entry' || screen === 'category') && layers.length === 0) setActiveId(addLayer('generate', randomGenerate(null, randomSeed())))
  }, [screen, layers.length]) // eslint-disable-line react-hooks/exhaustive-deps
  const startGenerative = (entry) => {
    if (active) { switchCategory(entry); setScreen('live'); return }
    const type = entry.generate ? 'generate' : 'loop'
    const patch = entry.generate ? randomGenerate(null, randomSeed()) : firstPresetPatch(entry)
    if (!patch) return
    setActiveId(addLayer(type, patch))
    setScreen('live')
  }
  /* a hop across kinds (a loop and a generate layer) swaps the layer; within a kind it patches in place (plan 54) */
  const switchCategory = (entry) => {
    if (!active) return
    const type = entry.generate ? 'generate' : 'loop'
    const patch = entry.generate ? randomGenerate(active, randomSeed()) : firstPresetPatch(entry)
    if (!patch) return
    if (active.type === type) { updateLayer(active.id, patch); return }
    removeLayer(active.id)
    setActiveId(addLayer(type, patch))
  }
  const startInsert = () => {
    for (const l of [...layers]) removeLayer(l.id)
    const h = Math.round(CANVAS_W * canvasH / canvasW)
    setActiveId(addLayer('photo', { fit: 'cover', x: 0, y: 0, w: CANVAS_W, h }))
    setScreen('live')
  }

  /* the doors in the address, read once and dropped */
  useEffect(() => {
    const url = new URL(window.location.href)
    const door = url.searchParams.get('start')
    if (door === 'effects') { setFxFlow(true); startInsert() }
    const id = url.searchParams.get('preset')
    if (id) {
      const group = url.searchParams.get('cat') || groupOfPreset(id)
      const kt = KINETIC_PRESETS.find((p) => p.id === id)
      if (group && presetById(id)) setActiveId(addLayer('loop', presetLayerPatch(presetById(id), group)))
      else if (kt) setActiveId(addLayer('kinetic', { presetId: kt.id, presetLabel: kt.label, comp: presetComp(kt) }))
      else setScreen('entry')
    }
    if (!door && !id) return
    for (const k of ['start', 'preset', 'cat']) url.searchParams.delete(k)
    window.history.replaceState(window.history.state, '', url.pathname + url.search + url.hash)
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  /* Output's aspect: a real aspect re-frames the composition and refits the layer to it; Fill only covers the display */
  const setStageAspect = (id) => {
    if (id === 'fill') { setStageFit('cover'); return }
    setStageFit('contain')
    setAspect(id)
    const sz = PRESET_SIZES[id]
    if (active && sz) updateLayer(active.id, { x: 0, y: 0, w: CANVAS_W, h: Math.round(CANVAS_W * sz.h / sz.w) })
  }

  /* the stage's view: pinch about the fingers and two-finger move; one tap plays and pauses */
  const [stageView, setStageView] = useState({ s: 1, x: 0, y: 0 })
  const stageRef = useRef(null)
  const pinch = useRef({ pts: new Map(), start: null, live: { s: 1, x: 0, y: 0 }, tap: null })
  const two = () => { const [a, b] = [...pinch.current.pts.values()]; return { d: Math.hypot(a.x - b.x, a.y - b.y), mx: (a.x + b.x) / 2, my: (a.y + b.y) / 2 } }
  const onDown = (e) => {
    const p = pinch.current
    p.pts.set(e.pointerId, { x: e.clientX, y: e.clientY })
    p.tap = p.pts.size === 1 ? { id: e.pointerId, x: e.clientX, y: e.clientY, t: performance.now() } : null
    if (p.pts.size === 2) {
      const r = stageRef.current?.getBoundingClientRect()
      const g = two()
      const ox = (r?.left ?? 0) - stageView.x, oy = (r?.top ?? 0) - stageView.y
      p.start = { ...g, ox, oy, v: stageView, px: (g.mx - ox - stageView.x) / stageView.s, py: (g.my - oy - stageView.y) / stageView.s }
      p.live = stageView
      transport.setStagePointer?.(null)
      e.stopPropagation()
    }
  }
  const onMove = (e) => {
    const p = pinch.current
    if (!p.pts.has(e.pointerId)) return
    p.pts.set(e.pointerId, { x: e.clientX, y: e.clientY })
    if (p.pts.size >= 2 && p.start) {
      e.stopPropagation()
      const g = two(), st = p.start
      const s = Math.min(4, Math.max(0.5, st.v.s * (g.d / st.d)))
      p.live = { s, x: g.mx - st.ox - s * st.px, y: g.my - st.oy - s * st.py }
      if (stageRef.current) stageRef.current.style.transform = viewCss(p.live)
    }
  }
  const onUp = (e) => {
    const p = pinch.current, tap = p.tap
    if (tap && tap.id === e.pointerId && e.type === 'pointerup' && screen === 'live'
        && performance.now() - tap.t < 350 && Math.hypot(e.clientX - tap.x, e.clientY - tap.y) < 12) {
      const def = active?.type === 'loop' ? loopById(active.loopId) : null
      if (def?.group !== 'penrose') transport.toggle()
    }
    if (tap?.id === e.pointerId) p.tap = null
    p.pts.delete(e.pointerId)
    if (p.pts.size < 2 && p.start) { p.start = null; setStageView(p.live) }
  }

  const restart = () => {
    for (const l of [...layers]) removeLayer(l.id)
    setActiveId(null)
    setStageView({ s: 1, x: 0, y: 0 })
    setFxFlow(false)
    setScreen(start())
  }

  /* the way out: the mark and the one menu, as Home has them; ⌘K asks for the search modal, as Home sends it */
  const markRef = useRef(null)
  const [mainOpen, setMainOpen] = useState(false)
  useEffect(() => {
    const on = (e) => {
      if (!(e.metaKey || e.ctrlKey) || e.key.toLowerCase() !== 'k' || e.target.closest?.('input, textarea, [contenteditable]')) return
      e.preventDefault()
      window.dispatchEvent(new CustomEvent('kolbox:search'))
    }
    window.addEventListener('keydown', on)
    return () => window.removeEventListener('keydown', on)
  }, [])

  return (
    <div className="relative h-full overflow-hidden bg-surface-primary" data-randomiser>
      <div
        ref={stageRef}
        className="absolute inset-y-0 left-0 touch-none overflow-hidden"
        style={{ transform: viewCss(stageView), transformOrigin: '0 0', right: railShown ? 'var(--spacing-rail)' : 0,
          ...(side && stageFit !== 'cover' ? { left: 16, top: 72, right: 'auto', bottom: 'auto', width: 'calc(100vw - var(--kol-phone-rail-w) - 32px)', aspectRatio: `${canvasW} / ${canvasH}`, maxHeight: 'calc(100dvh - 144px - var(--kol-phone-nav-clear, 0px))' }
            : side ? { right: 'var(--kol-phone-rail-w)', bottom: 0 }
            : phone && stageFit !== 'cover' ? { bottom: 'auto', height: `min(100dvh, 100vw * ${canvasH / canvasW})` } : { bottom: sheetH ?? 0 }) }}
        onPointerDownCapture={onDown}
        onPointerMoveCapture={onMove}
        onPointerUpCapture={onUp}
        onPointerCancelCapture={onUp}
        onPointerLeave={onUp}
        data-stage
      >
        {/* the frame's fill never shows past the picture (plan 103 1.3) */}
        <div className="kol-design-editor absolute inset-0 [&_[data-canvas-frame]]:[clip-path:inset(1px)]" data-output><OutputCanvas fit={stageFit} /></div>
      </div>
      {screen === 'entry' && <EntryScreen onGenerate={() => setScreen('category')} onEffects={() => { setFxFlow(true); startInsert() }} onDismiss={() => (active ? setScreen('live') : leave())} onSheet={setSheetH} />}
      {screen === 'category' && <CategoryScreen onPick={startGenerative} onInsert={startInsert} onBack={() => setScreen('entry')} onSheet={setSheetH} />}
      {screen === 'live' && !pickerOpen && (
        <RailRandomiser
          layer={active}
          onSwitchCategory={switchCategory}
          onInsert={() => { restart(); startInsert() }}
          onRestart={restart}
          aspectValue={stageFit === 'cover' ? 'fill' : aspect}
          openEffects={fxFlow && !pickerOpen}
          onAspect={setStageAspect}
          rail={!sheet || side}
          onRail={setRailShown}
          onSheet={setSheetH}
        />
      )}
      {pickerOpen && <SourceScreen layer={active} onBack={restart} />}
      {/* the phone's way to the main menu: on a wide screen RailSwitcher's mark is (plan-2026-11-20 W1.1), on mobile
          the switcher steps aside and this mark, the retired top rail's, stays over the stage's corner */}
      <Button
        ref={markRef}
        variant="accent"
        iconOnly="wave"
        aria-label="Main menu"
        aria-haspopup="menu"
        aria-expanded={mainOpen}
        onClick={() => setMainOpen((o) => !o)}
        data-mark
        className="fixed top-3 left-3 z-[60] size-11! mobile:md:top-4 mobile:md:left-4 desk:hidden"
      />
      <MenuMain anchor={markRef} open={mainOpen} onClose={() => setMainOpen(false)} app={appRows({ mode: 'randomiser' })} />
      <ModalSearchHost mode="randomiser" />
      <WindowMediaPickerHost />
      <SaveAsHost />
    </div>
  )
}

/* the real MobileView's providers: no draft, nothing autosaved */
export default function Randomiser() {
  return (
    <Providers persistDraft={false}>
      <Body />
    </Providers>
  )
}
