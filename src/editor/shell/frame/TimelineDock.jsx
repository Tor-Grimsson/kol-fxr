import { useRef, useState } from 'react'
import { Button, Tooltip } from '@kolkrabbi/kol-component'
import KolboxGlyph from '../../ui/Icon.jsx'

/* TimelineDock: fxr's own timeline, the Editor's and Morph's (plan 64 3.1, 2026-11-28). Copied from kol-component
   0.381.0's `organisms/TimelineDock.jsx`, its kolbox variant (kolbox's MotionTimeline; the default and folio looks
   dropped, fxr draws neither). The look that lived in kol-theme's `.kol-timeline--kolbox` rules is written here as
   utilities on kolbox's tokens; the name and props are the DS's (`variant` is still passed and read by nobody), so a
   user changes its import line only. Not the engine's motion dock (`../../params/TimelineDock`), which is another part.

   Draws itself only, the full width of its container, 200 high (480 expanded), the panel fill, every line the line ink.
   Header: play, Add a key at the head, the time as seconds and milliseconds, loop; the document's `title` and its layer
   `count`; at the right Keyframes, Fit the loop, the zoom (100, 200, 400 %), Expand; the panel toggle (`onClose`).
   Under it the ruler, "Layers" over the names (the rail's width). Body: a row per track, its name column and its lane on
   the ground (the clip in the field fill, lit stronger; the keys in the ink; the head the accent). Data in seconds:
   `tracks` [{ id, name, keyframes: [t | { t, label }], icon, visible, locked, selected, sub, under, clip }], `time`,
   `duration`. The ruler's press or drag is `onSeek(time)`; onPlay, onLoop, onAddKeyframe, onKeyframe, onSelect,
   onToggleVisible, onToggleLock, onClose, onLaneAdd, onKeyMove, onKeyDelete. A track's `icon` is the set's name. */
const clampK = (v, lo, hi) => Math.min(hi, Math.max(lo, v))
/* the real Timeline's zoom steps: the loop at 100 %, a span of it at 200 and 400 % that follows the head */
const ZOOMS = [1, 2, 4]
/* the timeline's mono face, the theme's own variable as the DS rule read it */
const MONO = '[font-family:var(--kol-font-family-mono)]'
/* the small meta voice: 10 / 14 in the muted ink */
const META = 'text-meta text-muted'

/* a segment of the joined time field: the value mono 12 in the ink, its unit muted, 2 apart, padding 8; commits on
   Enter or blur */
function TimeCell({ value, unit, label, onCommit }) {
  return (
    <label className={`flex shrink-0 items-center gap-0.5 px-2 ${MONO} text-value`} data-time-segment={unit}>
      <input
        key={value}
        aria-label={label}
        defaultValue={value}
        className="field-sizing-content min-w-0 bg-transparent text-text outline-none"
        onBlur={(e) => {
          const n = parseFloat(e.target.value)
          if (Number.isFinite(n)) onCommit(n)
          else e.target.value = value
        }}
        onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
      />
      <span className="text-muted">{unit}</span>
    </label>
  )
}

/* a row's eye or lock: 20 square, radius 4, a 12 glyph, muted (on: the accent); hover the field fill and the ink;
   always drawn, as the real ones */
function RowToggle({ icon, label, on, onClick }) {
  return (
    <button
      type="button"
      aria-label={label}
      aria-pressed={on}
      onClick={(e) => { e.stopPropagation(); onClick?.() }}
      className={`flex size-5 shrink-0 items-center justify-center rounded-control outline-none focus-visible:outline-solid focus-visible:outline-1 focus-visible:outline-accent ${on ? 'text-accent' : 'text-muted'} [&:hover]:bg-field [&:hover]:text-text`}
    >
      <KolboxGlyph name={icon} size={12} />
    </button>
  )
}

export default function TimelineDock({
  tracks = [], time = 0, duration = 12, playing = false, loop = false, title, count,
  onSeek, onPlay, onLoop, onAddKeyframe, onKeyframe, onSelect, onToggleVisible, onToggleLock, onClose,
  onLaneAdd, onKeyMove, onKeyDelete, className = '',
}) {
  const ruler = useRef(null)
  const lanes = useRef(null)
  /* a key's drag, held here and committed once on release: { track, index, t } */
  const [drag, setDrag] = useState(null)
  const [zoom, setZoom] = useState(1)
  const [expanded, setExpanded] = useState(false)
  const [folded, setFolded] = useState(() => new Set())

  /* the window over the loop: the whole loop at 100 %, else a span that follows the head */
  const span = duration / zoom
  const origin = zoom === 1 ? 0 : clampK(time - span / 2, 0, duration - span)
  const X = (t) => (t - origin) / span
  const pct = (t) => `${clampK(X(t), 0, 1) * 100}%`
  const scrub = (e) => {
    const r = ruler.current.getBoundingClientRect()
    onSeek?.(origin + clampK((e.clientX - r.left) / r.width, 0, 1) * span)
  }
  const seconds = Math.floor(time)
  const ms = Math.round((time - seconds) * 1000)
  const step = span < 4 ? 1 : 2
  const ticks = []
  for (let t = Math.ceil(origin / step) * step; t <= origin + span + 1e-9; t += step) ticks.push(t)
  const headIn = X(time) >= 0 && X(time) <= 1
  const timeAt = (e) => { const r = lanes.current.getBoundingClientRect(); return origin + clampK((e.clientX - r.left) / r.width, 0, 1) * span }

  const folds = new Set(tracks.filter((t) => t.under).map((t) => t.under))
  const rows = tracks.filter((t) => !(t.under && folded.has(t.under)))
  const fold = (id) => setFolded((s) => { const n = new Set(s); if (n.has(id)) n.delete(id); else n.add(id); return n })

  return (
    <div data-kol-timeline data-expanded={expanded || undefined} className={`flex w-full flex-col border-t border-border bg-panel ${expanded ? 'h-(--kol-kolbox-timeline-h-expanded)' : 'h-(--kol-kolbox-timeline-h)'} ${className}`.trim()}>
      <div className="flex shrink-0 border-b border-border">
        <div className="flex w-(--kol-kolbox-rail-w) shrink-0 items-center gap-1 border-r border-border p-2">
          <Button variant="kolbox" iconOnly={playing ? 'pause' : 'play'} aria-label={playing ? 'Pause' : 'Play'} onClick={() => onPlay?.(!playing)} />
          {onAddKeyframe ? <Button variant="kolbox" iconOnly="diamond" aria-label="Add a key at the head" onClick={() => onAddKeyframe(time)} />
            : <Tooltip variant="kolbox" label="Select a layer to key"><Button variant="kolbox" iconOnly="diamond" aria-label="Add a key at the head" disabled /></Tooltip>}
          <div className="flex h-(--kol-kolbox-ctl) shrink-0 items-stretch rounded-control bg-field focus-within:outline-1 focus-within:-outline-offset-1 focus-within:outline-accent" data-time-field>
            <TimeCell value={seconds} unit="s" label="Seconds" onCommit={(n) => onSeek?.(clampK(n + ms / 1000, 0, duration))} />
            <span className="w-px shrink-0 bg-border" />
            <TimeCell value={ms} unit="ms" label="Milliseconds" onCommit={(n) => onSeek?.(clampK(seconds + n / 1000, 0, duration))} />
          </div>
          <Button variant="kolbox" iconOnly="repeat" aria-label={loop ? 'Loop off' : 'Loop on'} pressed={loop} onClick={() => onLoop?.(!loop)} />
        </div>
        <div className="flex min-w-0 flex-1 items-center gap-2 px-4" data-timeline-toolbar>
          {title != null && (
            <>
              <KolboxGlyph name="layers" className="text-muted" />
              <span className="min-w-0 truncate text-section text-text">{title}</span>
              {count != null && <span className={`${META} ${MONO} shrink-0`}>{count} {count === 1 ? 'layer' : 'layers'}</span>}
            </>
          )}
          <span className="ml-auto text-label text-muted">Keyframes</span>
          {zoom !== 1 ? <Button variant="kolbox" iconOnly="cap-round" aria-label="Fit the loop" onClick={() => setZoom(1)} />
            : <Tooltip variant="kolbox" label="The whole loop is in view"><Button variant="kolbox" iconOnly="cap-round" aria-label="Fit the loop" disabled /></Tooltip>}
          <button
            type="button"
            aria-label="Zoom the lanes"
            onClick={() => setZoom(ZOOMS[(ZOOMS.indexOf(zoom) + 1) % ZOOMS.length])}
            className={`h-(--kol-kolbox-ctl) shrink-0 rounded-control px-1 ${MONO} text-value text-text tabular-nums outline-none focus-visible:outline-solid focus-visible:outline-1 focus-visible:outline-accent [&:hover]:bg-field`}
          >
            {zoom * 100}%
          </button>
          <Button variant="kolbox" iconOnly="nav-create" aria-label={expanded ? 'Fit the timeline to its lanes' : 'Expand the timeline'} pressed={expanded} onClick={() => setExpanded(!expanded)} />
        </div>
        <div className="flex w-11 shrink-0 items-center justify-center border-l border-border">
          <Button variant="kolbox" iconOnly="panel-bottom" aria-label="Timeline" onClick={onClose} />
        </div>
      </div>
      {/* the ruler: Layers over the names, the seconds over the lanes; a press or a drag on it moves the head */}
      <div className="flex h-6 shrink-0 border-b border-border">
        <div className={`flex w-(--kol-kolbox-rail-w) shrink-0 items-center border-r border-border px-4 ${META}`}>Layers</div>
        <div
          className="relative min-w-0 flex-1 cursor-ew-resize touch-none px-4 select-none"
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture(e.pointerId)
            scrub(e)
          }}
          onPointerMove={(e) => e.currentTarget.hasPointerCapture(e.pointerId) && scrub(e)}
        >
          <div ref={ruler} className="relative h-full">
            {ticks.map((t) => (
              <div key={t} className="absolute inset-y-0 flex flex-col items-start" style={{ left: pct(t) }}>
                <span className="h-1.5 w-px bg-border" />
                <span className={`${META} ${MONO} -translate-x-1/2`}>{t}s</span>
              </div>
            ))}
            {headIn && (
              <div data-kol-playhead className="absolute inset-y-0 flex -translate-x-1/2 flex-col items-center" style={{ left: pct(time) }}>
                <span className="h-4 w-2 rounded-full bg-accent" />
                <span className="w-px flex-1 bg-accent" />
              </div>
            )}
          </div>
        </div>
        <div className="w-11 shrink-0 border-l border-border" />
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto">
        <div className="flex min-h-full">
          <div className="w-(--kol-kolbox-rail-w) shrink-0 border-r border-border px-2 py-1">
            {rows.map((t) => (
              <div
                key={t.id}
                data-timeline-row={t.id}
                aria-current={t.selected || undefined}
                onClick={onSelect && !t.sub ? () => onSelect(t) : undefined}
                className={`flex h-7 items-center gap-2 rounded-sm px-2 ${t.selected ? 'bg-field' : ''} ${t.sub ? 'pl-8' : ''} ${onSelect && !t.sub ? 'cursor-pointer' : ''}`}
              >
                {t.icon && !t.sub && <KolboxGlyph name={t.icon} className="text-muted" />}
                <span className={`min-w-0 flex-1 truncate text-label ${t.sub ? 'text-muted' : 'text-text'}`}>{t.name}</span>
                {folds.has(t.id) && (
                  <Button variant="kolbox"
                    iconOnly={folded.has(t.id) ? 'chevron-right' : 'chevron-down'}
                    aria-label={folded.has(t.id) ? 'Show the morph’s tracks' : 'Hide the morph’s tracks'}
                    onClick={(e) => { e.stopPropagation(); fold(t.id) }}
                    className="size-5!"
                  />
                )}
                {t.visible !== undefined && <RowToggle icon={t.visible ? 'eye-on' : 'eye-off'} label={t.visible ? 'Hide layer' : 'Show layer'} on={false} onClick={() => onToggleVisible?.(t)} />}
                {t.locked !== undefined && <RowToggle icon={t.locked ? 'lock' : 'unlock'} label={t.locked ? 'Unlock layer' : 'Lock layer'} on={t.locked} onClick={() => onToggleLock?.(t)} />}
              </div>
            ))}
          </div>
          <div className="relative min-w-0 flex-1 bg-ground px-4 py-1">
            <div ref={lanes} className="relative h-full overflow-hidden">
              {rows.map((t) => {
                const empty = t.keyframes.length === 0
                const clip = t.clip ?? (empty ? `${duration.toFixed(2)} s` : null)
                return (
                  <div key={t.id} className={`relative h-7 ${onLaneAdd && !empty ? 'cursor-copy' : ''}`}
                    onPointerDown={onLaneAdd && !empty ? (e) => { if (!e.target.closest('[data-keyframe],[data-keyframe-label]')) onLaneAdd(t, timeAt(e)) } : undefined}>
                    {/* the clip: the loop's length on the lane, its name at its left; lit with the row */}
                    <div
                      data-clip
                      className={`absolute inset-y-0.5 rounded-sm ${t.selected ? 'bg-(--kol-kolbox-field-strong)' : 'bg-field'}`}
                      style={{ left: `${X(0) * 100}%`, width: `${(X(duration) - X(0)) * 100}%` }}
                    >
                      {clip && <span className={`${META} pointer-events-none absolute top-1/2 left-2.5 -translate-y-1/2 whitespace-nowrap${t.clip == null ? ` ${MONO}` : ''}`}>{clip}</span>}
                    </div>
                    {t.keyframes.map((key, i) => {
                      const k0 = typeof key === 'number' ? { t: key } : key
                      const k = drag?.track === t.id && drag.index === i ? { ...k0, t: drag.t } : k0
                      const last = i === t.keyframes.length - 1 && k.t > duration / 2
                      return (
                        <span key={i}>
                          <span data-keyframe className="absolute top-1/2 size-2 -translate-1/2 rotate-45 bg-text" style={{ left: `clamp(var(--kol-spacing-1), ${X(k.t) * 100}%, 100% - var(--kol-spacing-1))` }}
                            onPointerDown={(onKeyMove || onKeyDelete) ? (e) => {
                              e.stopPropagation()
                              if (e.altKey) { onKeyDelete?.(t, i); return }
                              if (!onKeyMove) return
                              e.currentTarget.setPointerCapture(e.pointerId)
                              setDrag({ track: t.id, index: i, t: k0.t, from: k0.t })
                            } : undefined}
                            onPointerMove={drag?.track === t.id && drag.index === i ? (e) => setDrag({ ...drag, t: timeAt(e) }) : undefined}
                            onPointerUp={drag?.track === t.id && drag.index === i ? () => { if (drag.t !== drag.from) onKeyMove(t, i, drag.t); setDrag(null) } : undefined} />
                          {/* a key's label after its diamond (the last one before it); pressing it calls onKeyframe */}
                          {k.label && (
                            <button
                              type="button"
                              data-keyframe-label
                              aria-label={`Edit step ${k.label}`}
                              onClick={() => onKeyframe?.(t, i, k)}
                              className={`${META} [&:hover]:text-text absolute inset-y-0 truncate`}
                              style={last
                                ? { right: `calc(${(1 - clampK(X(k.t), 0, 1)) * 100}% + var(--kol-spacing-2))`, maxWidth: `${100 / t.keyframes.length}%` }
                                : { left: `calc(${clampK(X(k.t), 0, 1) * 100}% + var(--kol-spacing-2))`, maxWidth: `${100 / t.keyframes.length}%` }}
                            >
                              {k.label}
                            </button>
                          )}
                        </span>
                      )
                    })}
                  </div>
                )
              })}
              {headIn && <span className="pointer-events-none absolute inset-y-0 w-px -translate-x-1/2 bg-accent" style={{ left: pct(time) }} />}
            </div>
          </div>
          <div className="w-11 shrink-0 bg-ground" />
        </div>
      </div>
    </div>
  )
}
