import { useEffect, useMemo, useRef, useState } from 'react'
import { Button, MenuDropdown, Input, LabeledControl, LabeledControlSection, TabsRow, WindowFrame, downloadBlob } from '@kolkrabbi/kol-component'
import { exportClip } from './clip.js'

/* EXPORT A CLIP (plan 105 1.5 and 2.4), one window for Type's animation and the Tuner's moving form. `frame(u, { w, h, ink, ground })`
   draws the moment u as an SVG; the window holds the size, the rate, the two colours and the format, and shows the first
   frame. What was chosen last is kept while the app is open. */
const SIZES = { '1:1': [1080, 1080], '4:5': [1080, 1350], '9:16': [1080, 1920], '16:9': [1920, 1080] }
const COLOURS = { paper: { ink: '#111111', ground: '#ffffff' }, ink: { ink: '#ffffff', ground: '#111111' } }
const START = { format: 'mp4', size: '16:9', fps: 30, colours: 'paper' }
let last = null

export default function WindowClip({ name: named, seconds, loop, frame, size, onClose }) {
  const [o, setO] = useState(() => ({ ...START, ...(size ? { size } : {}), ...last }))
  const set = (k) => (v) => setO((x) => { last = { ...x, [k]: v }; return last })
  const [name, setName] = useState(named || 'Untitled')
  const [done, setDone] = useState(null)
  const [failed, setFailed] = useState(null)
  const job = useRef(null)
  useEffect(() => () => job.current?.abort(), [])
  const [w, h] = SIZES[o.size]
  const still = useMemo(() => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(frame(0, { w, h, ...COLOURS[o.colours] }))}`, [frame, w, h, o.colours])
  const run = async () => {
    job.current = new AbortController()
    setFailed(null); setDone(0)
    try {
      const file = await exportClip({ frame: (u) => frame(u, { w, h, ...COLOURS[o.colours] }), width: w, height: h, seconds, loop, fps: o.fps, format: o.format, name, signal: job.current.signal, onProgress: (i, n) => setDone(i / n) })
      downloadBlob(file.blob, file.name)
      onClose()
    } catch (e) { if (e.name !== 'AbortError') { setFailed(e.message); setDone(null) } }
  }
  return (
    <WindowFrame movable="clip-export" onClose={onClose} title="Export" kind={`${seconds} s`} dataWindow="clip-export" bodyKey="clip-export"
      aside={(
        <div className="flex flex-col">
          <h3 className="kol-ui-section pb-4 text-surface-on-primary">First frame</h3>
          <img src={still} alt={`The first frame of ${name}`} data-clip-preview className="block w-full rounded-[var(--kol-radius-4)] outline outline-1 outline-ui-line" />
          <div className="flex justify-between pt-3">
            <span className="kol-ui-help text-oq-64">{Math.round(seconds * o.fps)} frames</span>
            <span className="kol-ui-help text-oq-64">{w} × {h} px</span>
          </div>
        </div>
      )}
      footer={(
        <>
          {failed && <span className="kol-ui-help text-oq-64">{failed}</span>}
          <span className="flex-1" />
          <Button onClick={onClose}>Cancel</Button>
          <Button variant="accent" iconLeft="download" disabled={done != null} onClick={run}>{done == null ? 'Export' : `${Math.round(done * 100)}%`}</Button>
        </>
      )}>
      <LabeledControlSection variant="editor" label="File">
        <LabeledControl label="Format"><TabsRow variant="track" choice ariaLabel="Format" className="w-full" tabs={[{ value: 'mp4', label: 'MP4' }, { value: 'gif', label: 'GIF' }]} value={o.format} onChange={set('format')} /></LabeledControl>
        <LabeledControl label="Name"><Input size="xs" aria-label="File name" value={name} onChange={(e) => setName(e.target.value)} className="w-full" /></LabeledControl>
      </LabeledControlSection>
      <LabeledControlSection variant="editor" label="Picture">
        <LabeledControl label="Size"><TabsRow variant="track" choice ariaLabel="Size" className="w-full" tabs={Object.keys(SIZES).map((k) => ({ value: k, label: k }))} value={o.size} onChange={set('size')} /></LabeledControl>
        <LabeledControl label="Colours"><TabsRow variant="track" choice ariaLabel="Colours" className="w-full" tabs={[{ value: 'paper', label: 'Black on white' }, { value: 'ink', label: 'White on black' }]} value={o.colours} onChange={set('colours')} /></LabeledControl>
        <LabeledControl label="Frames a second"><MenuDropdown fused={false} className="w-full" ariaLabel="Frames a second" value={String(o.fps)} options={['24', '25', '30'].map((v) => ({ value: v, label: v }))} onChange={(v) => set('fps')(+v)} /></LabeledControl>
      </LabeledControlSection>
    </WindowFrame>
  )
}
