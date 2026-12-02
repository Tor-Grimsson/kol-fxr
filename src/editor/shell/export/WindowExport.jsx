import { useEffect, useMemo, useRef, useState } from 'react'
import { useComposeState } from '../engine.js'
import WindowFrame from '../windows/WindowFrame.jsx'
import { FORMATS, LENGTH_MAX, LENGTH_MIN, moves, RATES, regionFile, regionsOf, regionSvg, render, renderFrames, safeName, SCALES, targetsOf, webmSink, writeFiles } from './render.js'
import { atFullRes } from '../../lib/previewScale.js'
import { hasFfmpeg, isMacApp, pickFolder, showInFinder } from './nativeSink.js'
import { cancelRender, leftLabel, queueRender, useRenders } from './renderQueue.jsx'
import { Button, ColorInputRow, Dropdown, Input, LabeledControl, Slider, TabsRow, ToggleSwitch, Tooltip } from '@kolkrabbi/kol-component'
import { PopoverSolid } from '../../ui/PopoverPaint.jsx'
import { MARK_RATIOS, drawnMark, framedMark, markFile, marksOf } from './lineSwellMarks.js'

/* EXPORT (plan-2026-11-19-kolbox-whats-left C8, W30.2): ONE window on the shared frame (WindowFrame), opened by the top
   rail's Export and File › Export…. What is exported (the frame, the selection, every frame), the format (PNG, JPG, SVG,
   PDF, and a WebM video when something in it moves and the browser can encode one), the scale with the size it gives, the
   frame's fill on or off, the file's name, and a preview of the result: the very SVG the export writes, drawn small.
   Video (W11.1) is one loop per picture, the frame, the selection or every frame, several in one .zip; it paints the
   frame's fill and has no fill choice; its progress shows at the foot while it bakes. Video's Length is One loop, or the
   seconds typed (1 to 600); its Rate 24, 25, 30 or 60 frames a second; its Warm up the seconds the sims run before the
   first frame (plan 75 1.3); Cancel stops a bake within a frame and leaves the timeline where it was. The settings are
   remembered while the app is open. Every control writes what it says; a choice that does not apply is not drawn.
   IN THE MAC APP (plan 75 2.2, 2.3) Video also has a Codec (PNG sequence, ProRes 4444, H.264 through the app's ffmpeg, or
   the browser's WebM) and a Folder the files are written to; the scale goes to 8 and Frame fill applies; Export adds a
   line to the Renders list under the preview, and the lines render one after another. In the browser none of it is
   drawn.
   A LINE SWELL MARK (plan 76 W4.4): every Line Swell on the selection is a Content choice of its own, the canvas's export
   frame: the mark at a Ratio (9, short side 1080), its Fit of the short side, in a Foreground on a Surface or
   Transparent, as SVG or PNG (lineSwellMarks.js). */
const last = { target: 'frame', format: 'png', scale: 1, fill: true, pages: 'all', length: '', rate: 30, warm: '0', codec: 'png', ratio: '1:1', fit: 0.7, foreground: null, surface: null, transparent: false }
const MARK_FORMATS = [{ value: 'png', label: 'PNG' }, { value: 'svg', label: 'SVG' }]
/* a typed number held to its range; empty or not a number is `empty` */
const held = (v, lo, hi, empty) => { const n = Number(v); return v === '' || !Number.isFinite(n) ? empty : Math.min(hi, Math.max(lo, n)) }
const VIDEO_SCALES = [1, 2, 3]
const canVideo = () => typeof VideoEncoder !== 'undefined'
/* the Mac app's (plan 75 2.2): what a render is written as, and the scales a render may take */
const CODECS = [{ value: 'png', label: 'PNG sequence' }, { value: 'prores', label: 'ProRes 4444', film: true }, { value: 'h264', label: 'H.264', film: true }, { value: 'webm', label: 'WebM' }]
const MAC_SCALES = [1, 2, 3, 4, 5, 6, 7, 8]
const FOLDER_KEY = 'kolbox.export.folder.v1'
const storedFolder = () => { try { return localStorage.getItem(FOLDER_KEY) || null } catch { return null } }
/* a long path cut in the middle, so its start and its last folders both show */
const middle = (p, n = 34) => (p.length <= n ? p : `${p.slice(0, Math.floor(n * 0.4))}…${p.slice(p.length - Math.ceil(n * 0.6) + 1)}`)

function Group({ title, children }) {
  return (
    <section className="mb-5 flex flex-col gap-4 border-b border-border pb-6 last:mb-0 last:border-b-0 last:pb-0" data-group={title}>
      <h3 className="text-section text-text">{title}</h3>
      {children}
    </section>
  )
}

export default function WindowExport({ onClose }) {
  const state = useComposeState()
  const { palette, aspect, layers, currentPresetName } = state
  const marks = useMemo(() => marksOf(state), [state.layers, state.selectedIds]) // eslint-disable-line react-hooks/exhaustive-deps
  const targets = [...targetsOf(state), ...marks.map(({ value, label }) => ({ value, label }))]
  const [target, setTarget] = useState(targets.some((t) => t.value === last.target) ? last.target : 'frame')
  const mark = marks.find((m) => m.value === target) ?? null
  /* every frame: this page's or every page's, asked only when the file has more than one page */
  const [pages, setPages] = useState(last.pages)
  const manyPages = (state.pages?.length ?? 1) > 1
  const scoped = (t) => (t === 'frames' && (!manyPages || pages === 'all') ? 'frames:all' : t)
  const regions = mark ? [] : regionsOf(state, scoped(target))
  const video = canVideo() && regions.some((r) => moves(r.layers))
  const formats = mark ? MARK_FORMATS : FORMATS.filter((f) => f.value !== 'webm' || video)
  const [format, setFormat] = useState(formats.some((f) => f.value === last.format) ? last.format : 'png')
  const [scale, setScale] = useState(last.scale)
  const [fill, setFill] = useState(last.fill)
  const first = regions[0]
  const many = regions.length > 1
  const [name, setName] = useState(() => (mark ? mark.label.replace(/^Mark: /, '') : many ? currentPresetName || 'Frames' : first?.name ?? 'Untitled'))
  /* the mark's frame (W4.4); its colours start as the mark's own */
  const [ratio, setRatio] = useState(last.ratio)
  const [fit, setFit] = useState(last.fit)
  const [drawn, setDrawn] = useState(null)
  const [foreground, setForeground] = useState(last.foreground)
  const [surface, setSurface] = useState(last.surface)
  const [transparent, setTransparent] = useState(last.transparent)
  useEffect(() => { let live = true; setDrawn(null); if (mark) drawnMark(mark).then((m) => live && setDrawn(m)); return () => { live = false } }, [mark?.value, mark?.values]) // eslint-disable-line react-hooks/exhaustive-deps
  const frameOpts = { ratio, fit, foreground: foreground ?? drawn?.ink, surface: surface ?? drawn?.ground, transparent }
  const framed = mark && drawn ? framedMark(drawn, frameOpts) : null
  const [length, setLength] = useState(last.length)
  const [rate, setRate] = useState(last.rate)
  const [warm, setWarm] = useState(last.warm)
  const [busy, setBusy] = useState(false)
  const [progress, setProgress] = useState(null)
  const stop = useRef(null)
  /* the Mac app's: the codec, the folder, the ffmpeg the films need (undefined while asked, null when there is none) */
  const app = isMacApp()
  const [codecPick, setCodec] = useState(last.codec)
  const [folder, setFolder] = useState(storedFolder)
  const [ffmpeg, setFfmpeg] = useState(undefined)
  useEffect(() => { if (app) hasFfmpeg().then(setFfmpeg, () => setFfmpeg(null)) }, [app])
  const renders = useRenders()
  useEffect(() => { Object.assign(last, { target, format, scale, fill, pages, length, rate, warm, codec: codecPick, ratio, fit, foreground, surface, transparent }) }, [target, format, scale, fill, pages, length, rate, warm, codecPick, ratio, fit, foreground, surface, transparent])
  /* a format the target no longer offers falls back to PNG; video scales are 1 to 3 (to 8 in the app) */
  const fmt = formats.some((f) => f.value === format) ? format : 'png'
  const codec = !app ? 'webm' : CODECS.find((c) => c.value === codecPick)?.film && !ffmpeg ? 'png' : codecPick
  const native = fmt === 'webm' && codec !== 'webm'
  const videoScales = native ? MAC_SCALES : VIDEO_SCALES
  const k = fmt === 'webm' ? (videoScales.includes(scale) ? scale : 1) : scale
  const scales = (fmt === 'webm' ? videoScales : SCALES).map((s) => ({ value: s, label: first ? `@${s}x / ${Math.round(first.w * s)} × ${Math.round(first.h * s)}` : `@${s}x` }))
  const fillShown = (fmt !== 'webm' || native) && regions.some((r) => r.framed)
  /* H.264 takes even sides only: the frame is written one pixel short where a side is odd */
  const outW = first ? Math.round(first.w * k) : 0, outH = first ? Math.round(first.h * k) : 0
  const even = (n) => n - (n % 2)
  const evened = native && codec === 'h264' && first && (outW % 2 || outH % 2)

  /* the preview: the first file's SVG, as it will be written */
  const [preview, setPreview] = useState(null)
  const key = useMemo(() => JSON.stringify([target, pages, fill, fmt, native, regions.length, first?.w, first?.h]), [target, pages, fill, fmt, native, regions.length, first?.w, first?.h])
  const markSvg = framed?.ok ? framed.svg : null
  useEffect(() => {
    if (mark) {
      if (!markSvg) { setPreview(null); return undefined }
      const url = URL.createObjectURL(new Blob([markSvg], { type: 'image/svg+xml' }))
      setPreview(url)
      return () => URL.revokeObjectURL(url)
    }
    if (!first) { setPreview(null); return undefined }
    let url = null, alive = true
    regionSvg(first, { palette, aspect, fill: (fmt === 'webm' && !native) || fill }).then((svg) => {
      if (!alive) return
      url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }))
      setPreview(url)
    }).catch(() => alive && setPreview(null))
    return () => { alive = false; if (url) URL.revokeObjectURL(url) }
  }, [key, layers, mark, markSvg]) // eslint-disable-line react-hooks/exhaustive-deps

  /* what a video writes, said from the settings: one loop, or the seconds typed at the rate */
  const seconds = held(length, LENGTH_MIN, LENGTH_MAX, 'loop')
  const videoLine = seconds === 'loop' ? 'One loop of the timeline, rendered frame by frame.'
    : `${seconds} s at ${rate} fps, ${renderFrames(seconds, rate).toLocaleString('en-US')} frames, rendered frame by frame.`
  const ext = mark ? fmt : native ? (codec === 'png' ? 'png' : codec === 'prores' ? 'mov' : 'mp4') : many ? 'zip' : fmt
  const run = async () => {
    if (mark) {
      if (!drawn || busy) return
      setBusy(true)
      try { const file = await markFile(drawn, frameOpts, { format: fmt, name }); if (file) { await writeFiles([file], name); onClose() } } finally { setBusy(false) }
      return
    }
    if (!regions.length || busy) return
    /* the app: one line per file on the queue, the window stays open on it */
    if (native) {
      if (!folder) return
      regions.forEach((region, i) => queueRender({
        name: many ? `${safeName(name)} ${String(i + 1).padStart(2, '0')} ${region.name}` : safeName(name), region, fps: rate, seconds,
        warmUp: held(warm, 0, LENGTH_MAX, 0), scale: k, fill: fillShown ? fill : true, palette, aspect, dir: folder, format: codec,
      }))
      return
    }
    setBusy(true)
    stop.current = new AbortController()
    try {
      const names = regions.map((r, i) => (many ? `${safeName(name)} ${String(i + 1).padStart(2, '0')} ${r.name}` : name))
      const files = fmt === 'webm'
        ? await render({
          regions, fps: rate, seconds, warmUp: held(warm, 0, LENGTH_MAX, 0), scale: k,
          palette, aspect, names, sink: webmSink(), signal: stop.current.signal, onProgress: (done, total) => setProgress({ done, total }),
        })
        /* stills at full resolution too, as video is: the live canvases they read are lifted first */
        : await atFullRes(() => Promise.all(regions.map((r, i) => regionFile(r, { format: fmt, scale: k, fill, palette, aspect, name: names[i] }))))
      await writeFiles(files ?? [], name)
      onClose()
    } catch (e) {
      if (e?.name !== 'AbortError') throw e
    } finally { stop.current = null; setBusy(false); setProgress(null) }
  }
  const reset = () => { setTarget('frame'); setFormat('png'); setScale(1); setFill(true); setName(regionsOf(state, 'frame')[0]?.name ?? 'Untitled') }
  const choose = async () => {
    const dir = await pickFolder()
    if (!dir) return
    setFolder(dir)
    try { localStorage.setItem(FOLDER_KEY, dir) } catch { /* kept for this window only */ }
  }
  const live = renders.find((j) => j.state === 'running')
  const shown = [...renders].reverse().find((j) => j.state === 'done' && j.path)

  return (
    <WindowFrame
      movable="export"
      onClose={onClose}
      title="Export"
      kind={targets.find((t) => t.value === target)?.label}
      dataWindow="export"
      bodyKey="export"
      aside={(
        <div className="flex flex-col" data-preview-column>
          <header className="flex items-baseline justify-between pb-4">
            <h3 className="text-section text-text">Preview</h3>
            <span className="text-help text-muted">{many ? `1 of ${regions.length}` : fmt === 'webm' ? 'First frame' : '●  Live'}</span>
          </header>
          <div className="flex aspect-square w-full items-center justify-center overflow-hidden kol-kolbox-checker rounded-well p-4" data-export-preview>
            {preview
              ? <img src={preview} alt={`Preview of ${mark ? name : first.name}`} className="max-h-full max-w-full object-contain" />
              : <span className="text-help text-muted">Nothing to export: draw a frame or add a layer first.</span>}
          </div>
          <div className="flex justify-between border-b border-border pt-3 pb-5">
            <span className="text-help text-muted">{mark || regions.length === 1 ? '1 file' : `${regions.length} files in one .zip`}</span>
            {framed?.ok && <span className="font-mono text-meta text-muted" data-export-size>{`${framed.W} × ${framed.H}`} px</span>}
            {first && <span className="font-mono text-meta text-muted" data-export-size>{fmt === 'svg' ? `${first.w} × ${first.h}` : evened ? `${even(outW)} × ${even(outH)}` : `${outW} × ${outH}`} px</span>}
          </div>
          {!mark && <p className="pt-6 text-help text-muted">{fmt === 'svg' ? 'Vector: text as outlines, photos written into the file.' : fmt === 'webm' ? videoLine : fmt === 'pdf' ? 'One page the frame\'s size, its picture at the scale you pick.' : 'Pixels at the scale you pick.'}</p>}
          {app && renders.length > 0 && (
            <section className="mt-6 flex flex-col gap-3 border-t border-border pt-5" data-renders>
              <h3 className="text-section text-text">Renders</h3>
              {renders.map((j) => (
                <div key={j.id} className="flex flex-col gap-1" data-render-line={j.id} data-state={j.state} data-done={j.done} data-total={j.total} data-path={j.path ?? undefined} data-seconds={j.seconds ?? undefined}>
                  <div className="flex items-center gap-2">
                    <span className="min-w-0 flex-1 truncate text-help text-text">{j.name}</span>
                    {(j.state === 'queued' || j.state === 'running') && <Button variant="kolbox" data-control="Cancel render" onClick={() => cancelRender(j.id)}>Cancel</Button>}
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="font-mono text-meta text-muted">{`${j.done} / ${j.total}`}</span>
                    <span className="text-help text-muted">{j.state === 'running' ? leftLabel(j.left) : j.state === 'queued' ? 'Waiting' : j.state === 'done' ? 'Done' : j.state === 'cancelled' ? 'Cancelled' : 'Failed'}</span>
                  </div>
                </div>
              ))}
            </section>
          )}
        </div>
      )}
      footer={(
        <>
          <Button variant="kolbox" onClick={reset}>Reset</Button>
          <span className="flex-1 text-help text-muted" data-export-progress>{progress ? `Baking ${progress.done} / ${progress.total}` : live?.total ? `Rendering ${live.done} / ${live.total}${live.left != null ? `, ${leftLabel(live.left)}` : ''}` : null}</span>
          {app && shown && <Button variant="kolbox" data-control="Show in Finder" onClick={() => showInFinder(shown.path)}>Show in Finder</Button>}
          <Button variant="kolbox" data-control="Cancel" onClick={() => (stop.current ? stop.current.abort() : onClose())}>Cancel</Button>
          <Tooltip variant="kolbox" label={regions.length ? (native && !folder ? 'Choose a folder first.' : null) : 'Nothing to export: draw a frame or add a layer first.'}>
            <Button variant="kolbox" tone="primary" iconLeft="download" disabled={mark ? !framed?.ok || busy : !regions.length || busy || (native && !folder)} onClick={run}>Export</Button>
          </Tooltip>
        </>
      )}
    >
      <Group title="What">
        <LabeledControl variant="kolbox" label="Content">
          <Dropdown variant="kolbox" ariaLabel="Content" data-control="Content" options={targets} value={target} onChange={(v) => { setTarget(v); const m = marks.find((x) => x.value === v); const r = m ? [] : regionsOf(state, scoped(v)); setName(m ? m.label.replace(/^Mark: /, '') : r.length > 1 ? currentPresetName || 'Frames' : r[0]?.name ?? 'Untitled') }} className="w-full" />
        </LabeledControl>
        {target === 'frames' && manyPages && (
          <LabeledControl variant="kolbox" label="Pages">
            <TabsRow variant="kolbox" tabs={[{ value: 'page', label: 'This page' }, { value: 'all', label: 'All pages' }]} value={pages} onChange={setPages} className="w-full" data-control="Pages" />
          </LabeledControl>
        )}
        <LabeledControl variant="kolbox" label="Name">
          <div className="flex w-full items-center gap-2">
            <Input variant="kolbox" aria-label="File name" data-control="Name" value={name} onChange={(e) => setName(e.target.value)} className="min-w-0 flex-1" />
            <span className="shrink-0 font-mono text-meta text-muted">.{ext}</span>
          </div>
        </LabeledControl>
      </Group>
      <Group title="Format">
        <TabsRow variant="kolbox" tabs={formats.map((f) => ({ value: f.value, label: f.value === 'webm' ? 'Video' : f.label }))} value={fmt} onChange={setFormat} className="w-full" data-control="Format" />
        {app && fmt === 'webm' && (
          <LabeledControl variant="kolbox" label="Codec">
            <div className="flex w-full flex-col gap-2">
              <TabsRow variant="kolbox" tabs={CODECS.map((c) => ({ value: c.value, label: c.label, disabled: c.film && !ffmpeg }))} value={codec} onChange={setCodec} className="w-full" data-control="Codec" />
              {ffmpeg === null && <p className="text-help text-muted">Needs ffmpeg. See the Mac app's doc.</p>}
              {codec === 'h264' && !fill && fillShown && <p className="text-help text-muted">H.264 has no transparency. Clear areas come out black.</p>}
              {evened && <p className="text-help text-muted">{`H.264 needs an even width and height, so it is written at ${even(outW)} × ${even(outH)}.`}</p>}
            </div>
          </LabeledControl>
        )}
        {native && (
          <LabeledControl variant="kolbox" label="Folder">
            <div className="flex w-full items-center gap-2">
              <span className="min-w-0 flex-1 truncate font-mono text-meta text-muted" title={folder ?? undefined} data-export-folder>{folder ? middle(folder) : 'No folder chosen'}</span>
              <Button variant="kolbox" data-control="Choose folder" onClick={choose}>Choose…</Button>
            </div>
          </LabeledControl>
        )}
        {!mark && fmt !== 'svg' && (
          <LabeledControl variant="kolbox" label="Scale">
            <Dropdown variant="kolbox" ariaLabel="Scale" data-control="Scale" options={scales} value={k} onChange={(v) => setScale(Number(v))} className="w-full" />
          </LabeledControl>
        )}
        {fmt === 'webm' && (
          <>
            <LabeledControl variant="kolbox" label="Length">
              <div className="flex w-full items-center gap-2">
                <Input variant="kolbox" aria-label="Length" data-control="Length" type="number" min={LENGTH_MIN} max={LENGTH_MAX} placeholder="One loop" value={length} onChange={(e) => setLength(e.target.value)} className="min-w-0 flex-1" />
                <span className="shrink-0 font-mono text-meta text-muted">s</span>
              </div>
            </LabeledControl>
            <LabeledControl variant="kolbox" label="Rate">
              <TabsRow variant="kolbox" tabs={RATES.map((r) => ({ value: r, label: String(r) }))} value={rate} onChange={(v) => setRate(Number(v))} className="w-full" data-control="Rate" />
            </LabeledControl>
            <LabeledControl variant="kolbox" label="Warm up">
              <div className="flex w-full items-center gap-2">
                <Input variant="kolbox" aria-label="Warm up" data-control="Warm up" type="number" min={0} max={LENGTH_MAX} value={warm} onChange={(e) => setWarm(e.target.value)} className="min-w-0 flex-1" />
                <span className="shrink-0 font-mono text-meta text-muted">s</span>
              </div>
            </LabeledControl>
          </>
        )}
        {fillShown && (
          <LabeledControl variant="kolbox" horizontal labelWidth={160} label="Frame fill">
            <ToggleSwitch variant="kolbox" aria-label="Frame fill" checked={fill} onChange={setFill} />
          </LabeledControl>
        )}
      </Group>
      {mark && (
        <Group title="Frame">
          <LabeledControl variant="kolbox" label="Ratio">
            <Dropdown variant="kolbox" ariaLabel="Ratio" data-control="Ratio" options={MARK_RATIOS} value={ratio} onChange={setRatio} className="w-full" />
          </LabeledControl>
          <LabeledControl variant="kolbox" label="Fit">
            <Slider variant="kolbox" readout="input" className="w-full" aria-label="Fit" data-control="Fit" value={fit} min={0.2} max={1} step={0.01} formatValue={(v) => Number(v).toFixed(2)} onChange={setFit} />
          </LabeledControl>
          <LabeledControl variant="kolbox" label="Foreground">
            <ColorInputRow variant="kolbox" picker={PopoverSolid} label="Foreground" value={frameOpts.foreground ?? '#1e1e1e'} onChange={setForeground} />
          </LabeledControl>
          {!transparent && (
            <LabeledControl variant="kolbox" label="Surface">
              <ColorInputRow variant="kolbox" picker={PopoverSolid} label="Surface" value={frameOpts.surface ?? '#fafafa'} onChange={setSurface} />
            </LabeledControl>
          )}
          <LabeledControl variant="kolbox" horizontal labelWidth={160} label="Transparent">
            <ToggleSwitch variant="kolbox" aria-label="Transparent" checked={transparent} onChange={setTransparent} />
          </LabeledControl>
        </Group>
      )}
    </WindowFrame>
  )
}
