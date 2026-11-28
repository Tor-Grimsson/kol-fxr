import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { createPortal } from 'react-dom'
import {
  effectHost, ensureWebcam, FILTERS, flatCategories, GENERATIVE_TREE, GROUP_ICONS, stillToDataUrl, transport, useComposeState, useLayerEdit,
} from './engine.js'
import { pickMedia } from '../shell/windows/WindowMediaPicker.jsx'
import Icon from '../ui/Icon.jsx'
import { Button, ModalShell } from '@kolkrabbi/kol-component'
import Rail from '../nav/Rail.jsx'

/* The randomiser's full-screen cards (the real editor/mobile EntryScreen, CategoryScreen, EffectScreen and the
   randomiser's source picker), in kolbox's kit: the Labs start picker's card (app/LabsStartPicker.jsx), a PopoverShell on
   the dim. 480 wide as kolbox's Modal, never wider than the window less 16 a side. The real's rules: Escape closes a sheet
   (its onDismiss, else its Back), playback pauses while a sheet covers the stage and resumes if it was playing
   (useSheetChrome); the entry card has neither. The dim leaves the KOL mark reachable (it sits above it), as the real
   card leaves the hub's rail live.
   ON A PHONE (plan 59 W7.3, the phone norms): the card is a Rail along the bottom edge, as tall as its rows (at most
   the room under a full-width stage, useRailCap, then it scrolls), with a grabber; a swipe down on its head closes it, as a tap on the dim does. The
   way back is a labelled Back at the head's left; a row is its glyph and label on the left, with a chevron when it
   opens another list. */
const WIDTH = 'min(var(--spacing-modal), calc(100vw - var(--spacing-4) * 2))'

/* the real frame rule (mobile/device.js): a touch device, or a window under 768, takes the bottom rail */
const NARROW = '(max-width: 767px), (pointer: coarse)'
const subscribe = (cb) => { const mq = window.matchMedia(NARROW); mq.addEventListener('change', cb); return () => mq.removeEventListener('change', cb) }
export const useSheetFrame = () => useSyncExternalStore(subscribe, () => window.matchMedia(NARROW).matches)

/* THE PHONE'S SPLIT (plan 59 W7.3): a bottom Rail is at most the room the frame leaves under a full-width stage (never
   under 40% of the screen; ponytail: 40 is a floor for tall aspects, by eye), so the stage keeps the full width above
   it on every screen. The live panel and the menus read the same cap */
export const useRailCap = () => {
  const { canvasW, canvasH } = useComposeState()
  return `max(calc(100dvh - 100vw * ${canvasH / canvasW}), 40dvh)`
}

/* a swipe down past this closes a bottom Rail; under it the Rail settles back */
const SWIPE_CLOSE = 80

/* a card pauses the transport while it is up. Escape is ScreenCard's, on every card (below), so it is not taken here too */
function useSheetChrome() {
  useEffect(() => {
    const wasPlaying = transport.isPlaying()
    transport.pause()
    return () => { if (wasPlaying) transport.play() }
  }, [])
}

/* the head's swipe: it follows the finger down, and past SWIPE_CLOSE closes. The pointer is captured only once it moved,
   so a tap on the head's Back stays a click */
function useSwipeDown(onClose) {
  const [dy, setDy] = useState(0)
  const d = useRef({ y: null, id: null, moved: false })
  return [dy, {
    onPointerDown: (e) => { d.current = { y: e.clientY, id: e.pointerId, moved: false } },
    onPointerMove: (e) => {
      const s = d.current
      if (s.y === null || e.pointerId !== s.id) return
      const v = Math.max(0, e.clientY - s.y)
      if (!s.moved && v > 6) { s.moved = true; e.currentTarget.setPointerCapture?.(e.pointerId) }
      if (s.moved) setDy(v)
    },
    onPointerUp: (e) => {
      const s = d.current
      if (s.y === null) return
      const v = e.clientY - s.y
      d.current = { y: null, id: null, moved: false }
      setDy(0)
      if (s.moved && v >= SWIPE_CLOSE) onClose?.()
    },
    onPointerCancel: () => { d.current = { y: null, id: null, moved: false }; setDy(0) },
  }]
}

/* ESCAPE ALWAYS WORKS (his, 2026-11-28: "ESC shoul ALWAYS work, if not close dialog, then at least take you back"): on
   a card it is Back when the card has one, else its close; a card with neither (the entry card with nothing made yet)
   leaves the screen, back to where he came from, or Home when there is nowhere to go back to. */
export const leave = () => { if (window.history.length > 1) window.history.back(); else window.location.hash = '#/home' }
function ScreenCard({ title, onBack, onClose, onSheet, children }) {
  const phone = useSheetFrame()
  const esc = useRef(null); esc.current = onBack ?? onClose ?? leave
  useEffect(() => {
    /* the media picker or a menu over the card takes its own Escape */
    const onKey = (e) => { if (e.key === 'Escape' && document.querySelectorAll('[data-kolbox-overlay]').length <= 1) { e.preventDefault(); esc.current() } }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])
  const cap = useRailCap()
  const [dy, swipe] = useSwipeDown(onClose)
  /* the page stands the stage on the Rail's height (as the live panel's onSheet) */
  const railRef = useRef(null)
  useEffect(() => {
    const el = railRef.current
    if (!phone || !el || !onSheet) return undefined
    const ro = new ResizeObserver(() => onSheet(`${Math.round(el.getBoundingClientRect().height)}px`))
    ro.observe(el)
    return () => { ro.disconnect(); onSheet(null) }
  }, [phone]) // eslint-disable-line react-hooks/exhaustive-deps
  if (phone) {
    const head = (
      <div className="touch-none" {...swipe} data-rail-head>
        <div className="flex h-6 items-center justify-center"><span className="h-1 w-9 rounded-full bg-border" /></div>
        <div className="flex h-12 items-center gap-2 px-4">
          {onBack && <Button variant="kolbox" tone="ghost" iconLeft="arrow-left" className="-ml-3" onClick={onBack} data-back="">Back</Button>}
          {title && <span className="truncate text-section text-text">{title}</span>}
        </div>
      </div>
    )
    return createPortal(
      <div data-kolbox-overlay="modal" className="fixed inset-0 z-50 flex flex-col justify-end bg-dim" onClick={(e) => { if (e.target === e.currentTarget) onClose?.() }}>
        <div ref={railRef} className="flex min-h-0 flex-col" style={{ maxHeight: cap, ...(dy ? { transform: `translateY(${dy}px)` } : {}) }} data-randomiser-card="">
          <Rail variant="kolbox" side="bottom" aria-label={title ?? 'Randomiser'} header={head} className="w-full! min-h-0">
            <div className="flex flex-col gap-4 px-4 pb-[max(var(--spacing-4),env(safe-area-inset-bottom))]">{children}</div>
          </Rail>
        </div>
      </div>,
      document.body,
    )
  }
  return createPortal(
    <div data-kolbox-overlay="modal" className="fixed inset-0 z-50 flex flex-col items-center overflow-y-auto bg-dim p-4" onClick={(e) => { if (e.target === e.currentTarget) esc.current() }}>
      <ModalShell variant="kolbox" title={title} aria-label={title ?? 'Randomiser'} width={WIDTH} aria-modal="true" className="my-auto max-h-none! shrink-0" data-randomiser-card="">
        <div className="flex flex-col gap-4 px-4 pb-4">
          {children}
          {onBack && <Row icon="arrow-left" label="Back" tone="ghost" onClick={onBack} />}
        </div>
      </ModalShell>
    </div>,
    document.body,
  )
}

/* a row: the glyph and the label on the left; `leads` (it opens another list) adds the chevron at the right */
export const Row = ({ icon, label, tone = 'secondary', leads = false, onClick }) => (
  <Button variant="kolbox" tone={tone} className="w-full justify-start!" iconLeft={icon} onClick={onClick}>
    <span className="min-w-0 truncate">{label}</span>
    {leads && <Icon name="chevron-right" className="ml-auto" />}
  </Button>
)
const Rows = ({ children }) => <div className="flex flex-col gap-2">{children}</div>

/* the opening card: "Randomiser", Generate, Effects */
export function EntryScreen({ onGenerate, onEffects, onDismiss, onSheet }) {
  return (
    <ScreenCard title="Randomiser" onClose={onDismiss} onSheet={onSheet}>
      <Rows>
        <Row icon="refresh" label="Generate" leads onClick={onGenerate} />
        <Row icon="filter" label="Effects" leads onClick={onEffects} />
      </Rows>
    </ScreenCard>
  )
}

/* the ONE generator list (entry flow and the Generator button): the generators, then Insert image or video and Back */
export function CategoryScreen({ onPick, onInsert, onBack, onDismiss, onSheet }) {
  useSheetChrome(onDismiss ?? onBack)
  return (
    <ScreenCard title="Pick a generator" onBack={onBack} onClose={onDismiss ?? onBack} onSheet={onSheet}>
      <Rows>
        {GENERATIVE_TREE.map((entry) => {
          const icon = GROUP_ICONS[`gen:${entry.label}`] ?? 'square'
          return <Row key={entry.label} icon={icon} label={entry.label} onClick={() => onPick(entry)} />
        })}
        {/* plan 54 § 2.1, brought back in plan 56 W3: the dice picks a Generate style and preset, then rolls it */}
        <Row icon="gen-wave" label="Generate" onClick={() => onPick({ label: 'Generate', generate: true })} />
      </Rows>
      {onInsert && <Row icon="image" label="Insert image or video" tone="ghost" onClick={onInsert} />}
    </ScreenCard>
  )
}

/* Add effect: the categories, then a category's effects; Back unwinds one level, then closes */
export function EffectScreen({ layer, chain, onPick, onBack }) {
  const [catId, setCatId] = useState(null)
  useSheetChrome(onBack)
  const { engineHost } = effectHost(layer)
  const engineOk = engineHost && !chain.some((s) => s.def?.kind === 'engine')
  const categories = flatCategories(FILTERS.filter((f) => f.kind !== 'engine' || engineOk))
  const category = categories.find((c) => c.id === catId) ?? null
  return (
    <ScreenCard title={category ? category.label : 'Pick an effect'} onBack={() => (category ? setCatId(null) : onBack())} onClose={onBack}>
      <Rows>
        {(category ? category.filters : categories).map((item) => (
          <Row key={item.id} icon={category ? 'filter' : undefined} leads={!category} label={item.label} onClick={() => (category ? onPick(item.id) : setCatId(item.id))} />
        ))}
      </Rows>
    </ScreenCard>
  )
}

/* Effects' first step: the media it works on, From library (the kit's media picker), Upload or Camera, then Back,
   which unwinds the empty layer. The writes are the real useSourceInput's (LabsSourcePicker.jsx), as Labs' SourceCard
   makes them. A camera refused or missing says so under the rows, in the browser's words, and the step stays. */
export function SourceScreen({ layer, onBack }) {
  const { patch } = useLayerEdit(layer.id)
  const fileRef = useRef(null)
  const [camera, setCamera] = useState(null)
  useSheetChrome(onBack)
  const onCamera = () => {
    setCamera(null)
    const refused = (err) => setCamera(`Camera: ${err?.message || err?.name || 'not available'}`)
    try { ensureWebcam(layer.id).then(() => patch({ src: null, srcType: 'webcam' }), refused) } catch (err) { refused(err) }
  }
  const onFile = (e) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    if (file.type.startsWith('video/')) patch({ src: URL.createObjectURL(file), srcType: 'video' })
    else stillToDataUrl(file).then((src) => patch({ src, srcType: 'image' }))
  }
  return (
    <ScreenCard onBack={onBack} onClose={onBack}>
      <input ref={fileRef} type="file" accept="image/*,video/*" className="hidden" onChange={onFile} />
      <Rows>
        <Row icon="image" label="From library" onClick={() => pickMedia({ accept: ['image', 'video'], layerId: layer.id })} />
        <Row icon="upload" label="Upload" onClick={() => fileRef.current?.click()} />
        <Row icon="camera" label="Camera" onClick={onCamera} />
      </Rows>
      {camera && <p role="alert" className="text-help text-muted" data-camera-refused>{camera}</p>}
    </ScreenCard>
  )
}
