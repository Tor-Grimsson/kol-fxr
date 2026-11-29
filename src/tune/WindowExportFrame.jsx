import { useEffect, useMemo, useState } from 'react'
import { Button, Input, LabeledControl, TabsRow, downloadBlob } from '@kolkrabbi/kol-component'
import WindowFrame from '../editor/shell/windows/WindowFrame.jsx'
import RailTweaks from '../editor/ui/RailTweaks.jsx'
import { FRAME_SPEC, FRAME_START, RATIOS, framePng, frameSvg } from './exportFrame.js'

/* EXPORT, THE TUNER'S (plan 73 4.3): the canvas's export frame in the Editor's export window (shell/export/WindowExport.jsx:
   the one window frame, the controls in the middle, the preview at the right, Reset, Cancel and Export at the foot).
   The frame's controls are the canvas's own (./exportFrame.js FRAME_SPEC: ratio, fit, foreground, surface,
   transparent), then the format (SVG or PNG) and the file's name. The preview is the very SVG the export writes. The
   settings are remembered while the app is open. `form` is the tuned form `{ d, fillRule }`, `name` the form's name. */
/* a name reaches a filesystem (the Editor's rule, shell/export/render.js safeName) */
const safeName = (t) => String(t ?? '').replace(/[\\/:*?"<>|]+/g, '-').replace(/\s+/g, ' ').trim().slice(0, 80) || 'Untitled'
const last = { ...FRAME_START, format: 'svg' }
const FORMATS = [{ value: 'svg', label: 'SVG' }, { value: 'png', label: 'PNG' }]

export default function WindowExportFrame({ form, name: formName, onClose }) {
  const [o, setO] = useState(() => ({ ...last }))
  const [name, setName] = useState(formName || 'Untitled')
  const [busy, setBusy] = useState(false)
  useEffect(() => { Object.assign(last, o) }, [o])
  const svg = useMemo(() => (form?.d ? frameSvg(form, o) : ''), [form, o])
  const [W, H] = RATIOS[o.ratio] ?? RATIOS['1:1']
  const [preview, setPreview] = useState(null)
  useEffect(() => {
    if (!svg) { setPreview(null); return undefined }
    const url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }))
    setPreview(url)
    return () => URL.revokeObjectURL(url)
  }, [svg])
  const run = async () => {
    if (!svg || busy) return
    setBusy(true)
    try {
      const blob = o.format === 'png' ? await framePng(svg) : new Blob([svg], { type: 'image/svg+xml' })
      downloadBlob(blob, `${safeName(name)}.${o.format}`)
      onClose()
    } finally { setBusy(false) }
  }
  return (
    <WindowFrame movable="tune-export" onClose={onClose} title="Export" kind={o.ratio} dataWindow="tune-export" bodyKey="tune-export"
      aside={(
        <div className="flex flex-col" data-preview-column>
          <header className="flex items-baseline justify-between pb-4">
            <h3 className="text-section text-text">Preview</h3>
          </header>
          <div className="flex aspect-square w-full items-center justify-center overflow-hidden kol-kolbox-checker rounded-well p-4" data-export-preview>
            {preview
              ? <img src={preview} alt={`Preview of ${name}`} className="max-h-full max-w-full object-contain" />
              : <span className="text-help text-muted">Nothing to export yet.</span>}
          </div>
          <div className="flex justify-between pt-3 pb-5">
            <span className="text-help text-muted">1 file</span>
            <span className="font-mono text-meta text-muted" data-export-size>{W} × {H} px</span>
          </div>
        </div>
      )}
      footer={(
        <>
          <Button variant="kolbox" onClick={() => setO({ ...FRAME_START, format: 'svg' })}>Reset</Button>
          <span className="flex-1" />
          <Button variant="kolbox" onClick={onClose}>Cancel</Button>
          <Button variant="kolbox" tone="primary" iconLeft="download" disabled={!svg || busy} onClick={run}>Export</Button>
        </>
      )}>
      <div className="-mx-4 -mt-2 flex flex-col [&>section:first-child]:before:hidden">
        <RailTweaks spec={FRAME_SPEC} values={o} onChange={(k, v) => setO((x) => ({ ...x, [k]: k === 'fit' ? +v : v }))} />
      </div>
      <section className="mt-5 flex flex-col gap-4" data-group="Format">
        <h3 className="text-section text-text">Format</h3>
        <TabsRow variant="kolbox" tabs={FORMATS} value={o.format} onChange={(v) => setO((x) => ({ ...x, format: v }))} className="w-full" data-control="Format" />
        <LabeledControl variant="kolbox" label="Name">
          <div className="flex w-full items-center gap-2">
            <Input variant="kolbox" aria-label="File name" data-control="Name" value={name} onChange={(e) => setName(e.target.value)} className="min-w-0 flex-1" />
            <span className="shrink-0 font-mono text-meta text-muted">.{o.format}</span>
          </div>
        </LabeledControl>
      </section>
    </WindowFrame>
  )
}
