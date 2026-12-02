import { useMemo } from 'react'
import { Button, Tooltip } from '@kolkrabbi/kol-component'
import Icon from './Icon.jsx'

/* FXR'S FILE CARD (plan 56 W5, 2026-11-27): Home's and the Library's card, owned here so the editor owns its cards (the
   user: "the editor owns its own cards"). Carried from kol-component's ContentCard `variant="kolbox"` (0.381.0) with one
   change, his: the cover art FILLS the 16:9 cover (`object-cover`, centred) instead of sitting whole inside it ("can we
   make it fill rather then this?"); a portrait file shows its middle. The classes stay KOL's (`kol-content-card--kolbox`
   and its parts), so the card keeps the kolbox look the theme draws. Same props: `file` { id, name, thumb, modified, size,
   mark: { icon, label }, starred, icon }, `media`, `meta`, `onOpen`, `onDownload`, `onStar`, `onSettings`, `onRemove`,
   `onMenu`; each part drawn only when given. */

const RTF = new Intl.RelativeTimeFormat('en', { numeric: 'always' })
const STEPS = [['year', 31536e6], ['month', 2592e6], ['week', 6048e5], ['day', 864e5], ['hour', 36e5], ['minute', 6e4], ['second', 1e3]]
export const ago = (t) => {
  if (!t) return ''
  const d = t - Date.now()
  const [unit, ms] = STEPS.find(([, s]) => Math.abs(d) >= s) ?? STEPS[STEPS.length - 1]
  return RTF.format(Math.round(d / ms), unit)
}
const day = (t) => (t ? new Date(t).toISOString().slice(0, 10) : '')

export default function FileCard({ file, media, meta, onOpen, onDownload, onStar, onSettings, onRemove, onMenu }) {
  const stop = (fn) => (e) => { e.stopPropagation(); fn(file, e) }
  /* the vector cover when the file has one (plan 56: sharp at any size), else the saved raster */
  const src = useMemo(() => (file.coverSvg ? `data:image/svg+xml;charset=utf-8,${encodeURIComponent(file.coverSvg)}` : file.thumb), [file.coverSvg, file.thumb])
  return (
    <div
      role="listitem"
      tabIndex={0}
      aria-label={file.name}
      onDoubleClick={() => onOpen?.(file)}
      onKeyDown={(e) => { if (e.key === 'Enter' && e.target === e.currentTarget) onOpen?.(file) }}
      onContextMenu={onMenu ? (e) => { e.preventDefault(); onMenu(file, e) } : undefined}
      className="kol-content-card--kolbox flex cursor-default flex-col overflow-hidden border outline-none"
      data-file-card={file.id}
    >
      <div className="kol-content-card-cover relative aspect-video min-h-0 shrink-0 overflow-hidden" data-file-cover>
        {media != null ? <div className="flex size-full items-center justify-center">{media}</div> : src && <img src={src} alt="" className="size-full object-cover" />}
        {file.mark && (
          <span className="absolute top-4 left-4">
            <Tooltip variant="kolbox" label={file.mark.label}>
              <span role="img" aria-label={file.mark.label} className="kol-content-card-mark kol-content-card-on-panel flex size-6 items-center justify-center" data-file-mark>
                <Icon name={file.mark.icon} />
              </span>
            </Tooltip>
          </span>
        )}
        <span className="absolute top-4 right-4 flex gap-1">
          {onDownload && <Tooltip variant="kolbox" label="Download"><Button variant="kolbox" iconOnly="download" aria-label="Download" onClick={stop(onDownload)} onDoubleClick={(e) => e.stopPropagation()} className="kol-content-card-on-panel size-6!" /></Tooltip>}
          {onStar && <Tooltip variant="kolbox" label={file.starred ? 'Unstar' : 'Star'}><Button variant="kolbox" iconOnly="star" aria-label="Star" pressed={!!file.starred} onClick={stop(onStar)} onDoubleClick={(e) => e.stopPropagation()} className="kol-content-card-on-panel size-6!" /></Tooltip>}
        </span>
      </div>
      <div className="kol-content-card-foot flex h-[59px] shrink-0 items-center gap-3 border-t px-4 py-3">
        <span className="contents" style={{ '--folder-ink': file.iconColor }}><Icon name={file.icon ?? 'file'} className={file.iconColor ? 'kol-content-card-icon text-(--folder-ink)!' : 'kol-content-card-icon'} /></span>
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          <span className="kol-content-card-name truncate">{file.name}</span>
          {meta != null
            ? <span className="kol-content-card-meta flex items-center gap-3 truncate" data-file-meta>{meta}</span>
            : file.size != null
            ? <span className="kol-content-card-meta flex gap-3 truncate" data-file-meta><span>{day(file.modified)}</span><span>{file.size}</span></span>
            : <span className="kol-content-card-edited truncate">Edited {ago(file.modified)}</span>}
        </div>
        {(onSettings || onRemove) && (
          <span className="-mr-2 flex shrink-0 flex-col max-md:flex-row pointer-coarse:flex-row" onDoubleClick={(e) => e.stopPropagation()}>
            {onSettings && <Tooltip variant="kolbox" label="Settings"><Button variant="kolbox" iconOnly="settings-01" aria-label="Settings" onClick={stop(onSettings)} className="size-6!" /></Tooltip>}
            {onRemove && <Tooltip variant="kolbox" label="Delete"><Button variant="kolbox" iconOnly="trash" aria-label="Delete" onClick={stop(onRemove)} className="size-6!" /></Tooltip>}
          </span>
        )}
      </div>
    </div>
  )
}
