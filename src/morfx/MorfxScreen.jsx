/* MORFX, A SCREEN IN FXR (plan 118, the prototype, 2026-12-21; his word: "a set of font video tools, promotional and
   experimental"; the name and its MFX mark his). A line of type that melts under a field (./engine.js, its outlines from
   ./outline.js): the left rail the type, the canvas the frame with the field's construction and its handles
   (./construction.js), the right rail the field. Drawn on KOL's parts as FX's frame is (EditorShell, Rail, RailHeader). No
   file kind yet: the settings live for the visit; Capture writes a PNG and Record one loop as WebM, on the Editor's video
   writer (shell/export/render.js). */
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Bezier, Button, EditorShell, LabeledControl, LabeledControlSection, MenuDropdown, Rail, RailHeader, RailResize, Textarea, Tooltip, downloadBlob, toast } from '@kolkrabbi/kol-component'
import { mainMenus } from '@kolkrabbi/kol-folio'
import opentype from 'opentype.js'
import { useMainMenu } from '../editor/app/chrome.js'
import { appRows } from '../editor/ui/MenuMain.jsx'
import { isBinding, resolveValue, RESPONSES } from '../editor/params/resolve.js'
import { FONTS, fontByKey } from '../kinetic/fonts.js'
import { drawSvg, webmSink } from '../editor/shell/export/render.js'
import { Rows } from '../fx/Rows.jsx'
import { alongDiagonal, dragHandle } from './construction.js'
import { frameSvg, pointAt } from './engine.js'
import { shapeOf } from './outline.js'
import { FIELD_ROWS, SIZES, START, TEXT_ROWS } from './settings.js'

/* a font you bring: its axes read from the file, kept for the visit as an address its outlines are read from */
const YOURS = []
async function bringFont(file) {
  const buf = await file.arrayBuffer()
  const parsed = opentype.parse(buf)
  const axes = (parsed.tables.fvar?.axes ?? []).map((a) => ({ tag: a.tag, min: a.minValue, max: a.maxValue, def: a.defaultValue }))
  const key = `yours-${YOURS.length + 1}`
  const font = { key, label: file.name, url: URL.createObjectURL(file), axes }
  YOURS.push(font)
  return font
}
const fontOf = (key) => YOURS.find((f) => f.key === key) ?? fontByKey(key)

/* the right rail's own width, FX's 288, so the value fields are not cut */
const RIGHT = 'kol-morfx-rail-right'
if (!document.documentElement.style.getPropertyValue(`--${RIGHT}-w`)) document.documentElement.style.setProperty(`--${RIGHT}-w`, '288px')

/* THE STAGE (plan 118 1.2): the clock lives here, so a tick redraws the frame and nothing else; t runs 0 to 1 over the
   loop while playing. Ticking the whole screen redrew both rails every frame and dropped one frame in ten. The drawing sits
   in a shadow root: put into the page itself, every new frame made the browser match the whole screen's styles again,
   14 ms a frame. */
function Stage({ clock, run, seconds, draw, onHandle }) {
  const [t, setT] = useState(clock.current.t)
  const box = useRef(null)
  /* the handle in hand: the point waits while it is dragged */
  const held = useRef(null)
  useEffect(() => {
    if (!run) return undefined
    let raf
    const step = (now) => {
      const c = clock.current
      if (c.last != null && !held.current) { c.t = (c.t + (now - c.last) / (seconds * 1000)) % 1; setT(c.t) }
      c.last = now
      raf = requestAnimationFrame(step)
    }
    raf = requestAnimationFrame(step)
    return () => { cancelAnimationFrame(raf); clock.current.last = null }
  }, [run, seconds, clock])
  const svg = draw(t)
  useLayoutEffect(() => {
    const root = box.current.shadowRoot ?? box.current.attachShadow({ mode: 'open' })
    root.innerHTML = `<style>svg{display:block;width:100%;height:100%;overflow:visible}</style>${svg}`
  }, [svg])
  /* the drawing is replaced every frame, so the pointer is held by the box round it */
  const place = (e) => new DOMPoint(e.clientX, e.clientY).matrixTransform(box.current.shadowRoot.querySelector('svg').getScreenCTM().inverse())
  return (
    <div ref={box} className="h-full w-full" data-morfx-frame
      onPointerDown={(e) => {
        const id = e.nativeEvent.composedPath()[0].closest?.('[data-morfx-handle]')?.dataset.morfxHandle
        if (!id || e.button) return
        e.preventDefault(); held.current = id; box.current.setPointerCapture(e.pointerId)
      }}
      onPointerMove={(e) => { if (held.current) held.current = onHandle(held.current, place(e), clock.current.t) }}
      onPointerUp={() => { held.current = null }} onPointerCancel={() => { held.current = null }} />
  )
}

function MainMenu({ menus }) {
  useMainMenu({ menus: mainMenus(menus), app: appRows({ mode: 'morfx' }) })
  return null
}

export default function MorfxScreen() {
  const [s, setS] = useState(START)
  const set = (k, v) => setS((x) => ({ ...x, [k]: v }))
  const [playing, setPlaying] = useState(true)
  const [guides, setGuides] = useState(true)
  const [left, setLeft] = useState(true)
  const [right, setRight] = useState(true)
  const [recording, setRecording] = useState(false)
  const font = fontOf(s.font)
  const [w, h] = SIZES[s.ratio] ?? SIZES['4:5']
  /* the font's outlines; the one before stays on the frame while the next is read */
  const [shapes, setShapes] = useState(null)
  useEffect(() => {
    let live = true
    shapeOf(font).then((shape) => live && setShapes({ font, shape })).catch(() => live && toast({ message: 'That font could not be read' }))
    return () => { live = false }
  }, [font])

  /* the moment on screen, kept by the Stage's clock, read by Capture */
  const clock = useRef({ t: 0, last: null })

  /* a bound setting (the rows' bind dots) read at t */
  const at = useCallback((tt) => Object.fromEntries(Object.entries(s).map(([k, v]) => [k, isBinding(v) ? resolveValue(v, { t: tt }) : v])), [s])

  const frame = (tt, guides, quick) => (shapes ? frameSvg(at(tt), shapes.font, tt, { w, h, shape: shapes.shape, guides, quick }) : '')
  /* a handle on the frame dragged to a place: the curve's point or the reach it stands for */
  const onHandle = (id, place, tt) => {
    const now = at(tt)
    const next = dragHandle({ ...s, reach: isBinding(s.reach) ? s.reach : now.reach }, id, alongDiagonal(place, pointAt(now, tt, w, h), w, h))
    setS((x) => ({ ...x, ...next.patch }))
    return next.id
  }

  /* OUT: a still and one loop, the field's construction left out, the letters as paths */
  const name = (s.text.split('\n')[0] || 'Morfx').slice(0, 40)
  const capture = async () => {
    if (!shapes) return
    const canvas = Object.assign(document.createElement('canvas'), { width: w, height: h })
    await drawSvg(canvas.getContext('2d'), frame(clock.current.t), w, h)
    canvas.toBlob((b) => b && downloadBlob(b, `${name}.png`), 'image/png')
  }
  const record = async () => {
    if (recording || !shapes) return
    setRecording(true)
    try {
      const fps = 30, frames = Math.round(s.seconds * fps)
      const canvas = Object.assign(document.createElement('canvas'), { width: w, height: h })
      const g = canvas.getContext('2d', { willReadFrequently: true })
      const sink = webmSink()
      await sink.open({ width: w, height: h, fps, frames, name })
      for (let i = 0; i < frames; i++) {
        const tt = i / frames
        await drawSvg(g, frame(tt), w, h)
        await sink.write(canvas, i)
      }
      const out = await sink.close()
      downloadBlob(out.blob, out.name)
    } catch (e) { toast({ message: e.message || 'The loop could not be written' }) } finally { setRecording(false) }
  }
  const upload = () => {
    const input = Object.assign(document.createElement('input'), { type: 'file', accept: '.ttf,.otf,.woff,font/ttf,font/otf,font/woff' })
    input.onchange = async () => {
      const f = input.files?.[0]
      if (!f) return
      try { const font2 = await bringFont(f); set('font', font2.key) } catch { toast({ message: 'That font could not be read' }) }
    }
    input.click()
  }

  /* KEYS: Space plays, [ and ] the rails */
  useEffect(() => {
    const onKey = (e) => {
      if (e.target.closest?.('input, textarea, select, [contenteditable], [role=dialog], [role=menu]') || e.metaKey || e.ctrlKey || e.altKey) return
      if (e.code === 'Space') { e.preventDefault(); setPlaying((p) => !p) }
      if (e.code === 'BracketLeft') setLeft((v) => !v)
      if (e.code === 'BracketRight') setRight((v) => !v)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const menus = [
    ['File', [['Upload font…', upload], '-', ['Capture', capture], ['Record one loop', record], '-', ['Reset', () => setS(START())]]],
    ['View', [[playing ? 'Pause' : 'Play', () => setPlaying((p) => !p), 'Space'], ['Show field', () => setGuides((v) => !v), '', guides], '-',
      ['Left rail', () => setLeft((v) => !v), '[', left], ['Right rail', () => setRight((v) => !v), ']', right]]],
  ]
  const fontOptions = [...FONTS, ...YOURS].map((f) => ({ value: f.key, label: f.label }))
  const curveName = Object.entries(RESPONSES).find(([, v]) => JSON.stringify(v) === JSON.stringify(s.curve))?.[0]

  return (
    <div className="h-full overflow-hidden" data-morfx-screen>
      <MainMenu menus={menus} />
      <EditorShell docked
        left={left && (
          <RailResize token="kol-kolbox-rail-left" side="left">
            <Rail mode="docked" side="left" aria-label="Type" header={<RailHeader docked size="sm" title="Morfx" subtitle="Type under a field" />}>
              <LabeledControlSection variant="rail" label="Text">
                <Textarea aria-label="Text" rows={3} value={s.text} onChange={(e) => set('text', e.target.value)} data-morfx-text />
              </LabeledControlSection>
              <LabeledControlSection variant="rail" label="Font">
                <MenuDropdown fused={false} ariaLabel="Font" className="w-full" value={s.font} options={fontOptions} onChange={(v) => set('font', v)} data-morfx-font />
                <Button variant="secondary" iconLeft="upload" onClick={upload} data-morfx-upload>Upload font</Button>
                <p className="kol-ui-help text-oq-64">{font.axes.map((a) => `${a.tag} ${a.min} to ${a.max}`).join(', ') || 'No axes: swell, melt, stretch, slant and pull move it.'}</p>
              </LabeledControlSection>
              <Rows schema={TEXT_ROWS} values={s} set={set} />
            </Rail>
          </RailResize>
        )}
        right={right && (
          <RailResize token={RIGHT} side="right">
            <Rail mode="docked" side="right" aria-label="Field" header={<RailHeader docked size="sm" title="Field" />}>
              <LabeledControlSection variant="rail" label="Falloff">
                <LabeledControl horizontal labelWidth={92} label="Curve">
                  <MenuDropdown fused={false} ariaLabel="Curve" className="min-w-0 flex-1" value={curveName ?? 'drawn'}
                    options={[...Object.keys(RESPONSES).map((k) => ({ value: k, label: k[0].toUpperCase() + k.slice(1) })), ...(curveName ? [] : [{ value: 'drawn', label: 'Drawn' }])]}
                    onChange={(v) => v !== 'drawn' && set('curve', RESPONSES[v])} />
                </LabeledControl>
                <div className="h-40" data-morfx-curve><Bezier value={s.curve} onChange={(v) => set('curve', v)} size="xs" ariaLabel="Falloff curve" className="size-full" /></div>
              </LabeledControlSection>
              <Rows schema={FIELD_ROWS} values={s} set={set} />
            </Rail>
          </RailResize>
        )}>
        {/* the frame starts under the bar, so a handle at its corner is never behind it */}
        <div className="relative flex h-full items-center justify-center p-8 pt-16" data-morfx-stage>
          <Stage clock={clock} run={playing && !recording} seconds={s.seconds} draw={(t) => frame(t, guides, playing && !recording)} onHandle={onHandle} />
          <div className="kol-overlay-surface absolute top-3 right-3 z-10 flex items-center gap-1 rounded-[var(--kol-radius-12)] bg-surface-secondary p-1" data-morfx-bar>
            <Tooltip label={playing ? 'Pause' : 'Play'} shortcut="Space"><Button iconOnly={playing ? 'pause' : 'play'} aria-label={playing ? 'Pause' : 'Play'} onClick={() => setPlaying((p) => !p)} data-morfx-play /></Tooltip>
            <Tooltip label={guides ? 'Hide the field' : 'Show the field'}><Button iconOnly={guides ? 'eye-on' : 'eye-off'} aria-label="Show the field" onClick={() => setGuides((v) => !v)} data-morfx-guides /></Tooltip>
            <Tooltip label="Capture"><Button iconOnly="camera" aria-label="Capture" onClick={capture} data-morfx-capture /></Tooltip>
            <Button variant="ghost" iconLeft="video" onClick={record} disabled={recording} data-morfx-record>{recording ? 'Recording…' : 'Record loop'}</Button>
          </div>
        </div>
      </EditorShell>
    </div>
  )
}
