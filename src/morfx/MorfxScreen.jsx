/* MORFX, A SCREEN IN FXR (plan 118, the prototype, 2026-12-21; his word: "a set of font video tools, promotional and
   experimental"; the name and its MFX mark his). A line of type under a field (./engine.js): the left rail the type, the
   canvas the frame, the right rail the field. Drawn on KOL's parts as FX's frame is (EditorShell, Rail, RailHeader). No
   file kind yet: the settings live for the visit; Capture writes a PNG and Record one loop as WebM, on the Editor's video
   writer (shell/export/render.js). */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Bezier, Button, EditorShell, LabeledControl, LabeledControlSection, MenuDropdown, Rail, RailHeader, RailResize, Textarea, Tooltip, downloadBlob, toast } from '@kolkrabbi/kol-component'
import { mainMenus } from '@kolkrabbi/kol-folio'
import opentype from 'opentype.js'
import { useMainMenu } from '../editor/app/chrome.js'
import { appRows } from '../editor/ui/MenuMain.jsx'
import { isBinding, resolveValue, RESPONSES } from '../editor/params/resolve.js'
import { FONTS, fontByKey, loadFonts, warmFontCss, kineticFontCss } from '../kinetic/fonts.js'
import { drawSvg, webmSink } from '../editor/shell/export/render.js'
import { Rows } from '../fx/Rows.jsx'
import { frameSvg } from './engine.js'
import { FIELD_ROWS, SIZES, START, TEXT_ROWS } from './settings.js'

/* a font you bring: its axes read from the file, registered for the visit, kept as a data address so the export embeds it */
const YOURS = []
async function bringFont(file) {
  const buf = await file.arrayBuffer()
  const parsed = opentype.parse(buf)
  const axes = (parsed.tables.fvar?.axes ?? []).map((a) => ({ tag: a.tag, min: a.minValue, max: a.maxValue, def: a.defaultValue }))
  const key = `yours-${YOURS.length + 1}`
  const family = `Morfx ${file.name.replace(/\.[^.]+$/, '')}`
  const url = await new Promise((res) => { const r = new FileReader(); r.onload = () => res(r.result); r.readAsDataURL(file) })
  const w = axes.find((a) => a.tag === 'wght')
  const face = new FontFace(family, buf, w ? { weight: `${w.min} ${w.max}` } : {})
  await face.load(); document.fonts.add(face)
  const font = { key, label: file.name, family, url, axes, css: `@font-face{font-family:"${family}";src:url(${url});${w ? `font-weight:${w.min} ${w.max};` : ''}}` }
  YOURS.push(font)
  return font
}
const fontOf = (key) => YOURS.find((f) => f.key === key) ?? fontByKey(key)

/* each letter's advance at its axes, read from a hidden SVG text in the page (cached per letter, axes and size) */
function useMeasure() {
  const cache = useRef(new Map())
  const el = useRef(null)
  /* a face that finishes loading after a letter was measured in the fallback: measure again */
  useEffect(() => {
    const clear = () => cache.current.clear()
    document.fonts.addEventListener('loadingdone', clear)
    return () => document.fonts.removeEventListener('loadingdone', clear)
  }, [])
  /* one advance at size 100 on a grid point, read from the page (cached) */
  const at = (family, ch, wght, wdth) => {
    const k = `${family}|${ch}|${wght ?? ''}|${wdth ?? ''}`
    const hit = cache.current.get(k)
    if (hit != null) return hit
    if (!el.current) {
      const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
      svg.setAttribute('style', 'position:absolute;left:-9999px;top:0;width:10px;height:10px;visibility:hidden')
      el.current = document.createElementNS('http://www.w3.org/2000/svg', 'text')
      svg.appendChild(el.current); document.body.appendChild(svg)
    }
    const t = el.current
    t.setAttribute('font-family', family); t.setAttribute('font-size', 100)
    t.style.fontVariationSettings = [wght != null && `'wght' ${wght}`, wdth != null && `'wdth' ${wdth}`].filter(Boolean).join(', ') || 'normal'
    t.textContent = ch === ' ' ? '\u00a0' : ch
    const w = t.getComputedTextLength()
    if (cache.current.size > 20000) cache.current.clear()
    cache.current.set(k, w)
    return w
  }
  /* AN ADVANCE AT ANY AXES (plan 118 1.2): a variable font's advance runs linearly between axis values, so it is read on a
     grid (every 50 units, at size 100) and the point between read by lerp; measuring every frame's exact weights cost
     about 200 ms a frame, since no two frames shared a weight */
  const GRID = 50
  return useCallback((font) => (ch, vf, size) => {
    /* the two grid points around v, kept inside the axis (the last step may be shorter than 50) */
    const span = (v, tag) => {
      if (v == null) return [[null, 1]]
      const ax = font.axes.find((x) => x.tag === tag)
      const lo = Math.max(ax?.min ?? -Infinity, Math.floor(v / GRID) * GRID), hi = Math.min(ax?.max ?? Infinity, lo + GRID)
      const k = hi > lo ? (v - lo) / (hi - lo) : 0
      return [[lo, 1 - k], [hi, k]]
    }
    let w = 0
    for (const [a, ka] of span(vf.wght, 'wght')) for (const [b, kb] of span(vf.wdth, 'wdth')) if (ka * kb > 0) w += ka * kb * at(font.family, ch, a, b)
    return (w * size) / 100
  }, [])
}

/* the right rail's own width, FX's 288, so the value fields are not cut */
const RIGHT = 'kol-morfx-rail-right'
if (!document.documentElement.style.getPropertyValue(`--${RIGHT}-w`)) document.documentElement.style.setProperty(`--${RIGHT}-w`, '288px')

/* THE STAGE (plan 118 1.2): the clock lives here, so a tick redraws the frame and nothing else; t runs 0 to 1 over the
   loop while playing. Ticking the whole screen redrew both rails every frame and dropped one frame in ten. */
function Stage({ clock, run, seconds, draw }) {
  const [t, setT] = useState(clock.current.t)
  useEffect(() => {
    if (!run) return undefined
    let raf
    const step = (now) => {
      const c = clock.current
      if (c.last != null) c.t = (c.t + (now - c.last) / (seconds * 1000)) % 1
      c.last = now
      setT(c.t)
      raf = requestAnimationFrame(step)
    }
    raf = requestAnimationFrame(step)
    return () => { cancelAnimationFrame(raf); clock.current.last = null }
  }, [run, seconds, clock])
  return <div className="h-full w-full [&>svg]:h-full [&>svg]:w-full" dangerouslySetInnerHTML={{ __html: draw(t) }} />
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
  const [, setFontsReady] = useState(0)
  const [recording, setRecording] = useState(false)
  const measureFor = useMeasure()
  const font = fontOf(s.font)
  const [w, h] = SIZES[s.ratio] ?? SIZES['4:5']
  const measure = useMemo(() => measureFor(font), [measureFor, font])

  useEffect(() => { loadFonts(); warmFontCss(); document.fonts.ready.then(() => setFontsReady((n) => n + 1)) }, [])

  /* the moment on screen, kept by the Stage's clock, read by Capture */
  const clock = useRef({ t: 0, last: null })

  /* a bound setting (the rows' bind dots) read at t */
  const at = useCallback((tt) => Object.fromEntries(Object.entries(s).map(([k, v]) => [k, isBinding(v) ? resolveValue(v, { t: tt }) : v])), [s])

  /* OUT: a still and one loop, the field's guides left out, the face embedded */
  const fontCss = () => font.css ?? kineticFontCss({ instances: [{ font: font.key }] })
  const name = (s.text.split('\n')[0] || 'Morfx').slice(0, 40)
  const capture = async () => {
    const canvas = Object.assign(document.createElement('canvas'), { width: w, height: h })
    await drawSvg(canvas.getContext('2d'), frameSvg(at(clock.current.t), font, clock.current.t, { w, h, measure, fontCss: fontCss() }), w, h)
    canvas.toBlob((b) => b && downloadBlob(b, `${name}.png`), 'image/png')
  }
  const record = async () => {
    if (recording) return
    setRecording(true)
    try {
      await warmFontCss()
      const fps = 30, frames = Math.round(s.seconds * fps)
      const canvas = Object.assign(document.createElement('canvas'), { width: w, height: h })
      const g = canvas.getContext('2d', { willReadFrequently: true })
      const sink = webmSink()
      await sink.open({ width: w, height: h, fps, frames, name })
      const css = fontCss()
      for (let i = 0; i < frames; i++) {
        const tt = i / frames
        await drawSvg(g, frameSvg(at(tt), font, tt, { w, h, measure, fontCss: css }), w, h)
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
                <p className="kol-ui-help text-oq-64">{font.axes.map((a) => `${a.tag} ${a.min} to ${a.max}`).join(', ') || 'No axes: only stretch, slant and pull move it.'}</p>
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
        <div className="relative flex h-full items-center justify-center p-8" data-morfx-stage>
          <Stage clock={clock} run={playing && !recording} seconds={s.seconds} draw={(t) => frameSvg(at(t), font, t, { w, h, measure, guides })} />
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
