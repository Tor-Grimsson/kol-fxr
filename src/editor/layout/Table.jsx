import { Button, Tooltip } from '@kolkrabbi/kol-component'
import Icon from '../ui/Icon.jsx'
import { ago } from '../ui/FileCard.jsx'

/* Table: fxr's own file list for Home and the Library (plan 64 2.1), carried from kol-component's Table
   `variant="kolbox"` (0.381.0) with its look as utilities, so the DS stylesheet no longer draws it.
   20 under the title row, the head row (39), then one row per file, 48 high, touching. Opens on a double click or Enter.
   `rows` (the files: { id, name, modified, created, size, starred, icon }), `sort` ('modified' | 'created' | 'name': the
   sorted column's name in the ink with its arrow); `onOpen(file)`, `onStar(file)` (the star, lit while `file.starred`),
   `onSettings(file)`, `onRemove(file)` (the cog and the trash; with either, the Size column and the actions gutter),
   `onMenu(file, event)` (right click). Each row carries `data-file-row` (Home's selection reads it). Columns: the star's
   33, Name at half the row, then Last modified, Created and Active in file (and Size) sharing the rest; the row inset 32
   at the right as a margin, so its hover ends there; under 768 Created and Active in file give way. The head and rows
   Inter 11 / 16 at 450, tracked 0.005em; the head muted, the sorted column and the rows in the ink, the name 550; hover
   and keyboard focus the fg-04 lift; the size mono 10 / 14 muted. Dropped from the DS part: the `columns` form (no
   caller in fxr). `variant` is accepted and ignored. */
const COLS = 'grid grid-cols-[33px_50%_repeat(3,minmax(0,1fr))] mr-8 max-md:grid-cols-[33px_minmax(0,1fr)_104px] max-md:mr-4'
const COLS_ACTIONS = 'grid grid-cols-[33px_50%_repeat(4,minmax(0,1fr))_64px] mr-8 max-md:grid-cols-[33px_minmax(0,1fr)_104px_64px_64px] max-md:mr-4'
const PHONE_HIDDEN = 'max-md:hidden'
const TYPE = 'text-[11px] leading-[16px] font-[450] tracking-[0.005em]'

function TableHead({ sort, actions = false }) {
  const col = (key, label, pad = 'pl-2', hide = '') => (
    <span role="columnheader" className={`flex items-center gap-1 whitespace-nowrap ${pad} ${sort === key ? 'text-text' : ''} ${hide}`}>
      {label}{sort === key && <Icon name="arrow-down" size={12} />}
    </span>
  )
  return (
    <div role="row" className={`${TYPE} text-muted ${actions ? COLS_ACTIONS : COLS} h-[39px] shrink-0`} data-file-list-header>
      <span role="columnheader" aria-label="Star" className="self-center" />
      {col('name', 'Name', '')}
      {col('modified', 'Last modified')}
      {col('created', 'Created', 'pl-2', PHONE_HIDDEN)}
      {col('active', 'Active in file', 'pl-2', PHONE_HIDDEN)}
      {actions && col('size', 'Size')}
      {actions && <span role="columnheader" aria-label="Actions" />}
    </div>
  )
}

function TableRow({ file, onOpen, actions = false, onStar, onSettings, onRemove, onMenu }) {
  const stop = (fn) => (e) => { e.stopPropagation(); fn(file, e) }
  return (
    <div
      role="row"
      tabIndex={0}
      aria-label={file.name}
      onDoubleClick={() => onOpen?.(file)}
      onKeyDown={(e) => { if (e.key === 'Enter' && e.target === e.currentTarget) onOpen?.(file) }}
      onContextMenu={onMenu ? (e) => { e.preventDefault(); onMenu(file, e) } : undefined}
      className={`${TYPE} text-text [&:hover]:bg-hover [&:focus-visible]:bg-hover ${actions ? COLS_ACTIONS : COLS} h-12 shrink-0 cursor-default outline-none`}
      data-file-row={file.id}
    >
      <span role="cell" className="flex items-center justify-center">
        {onStar && <Tooltip variant="kolbox" label={file.starred ? 'Unstar' : 'Star'}><Button variant="kolbox" iconOnly="star" aria-label="Star" pressed={!!file.starred} onClick={stop(onStar)} onDoubleClick={(e) => e.stopPropagation()} /></Tooltip>}
      </span>
      <span role="cell" className="flex min-w-0 items-center gap-3 pl-2">
        <span className={file.iconColor ? 'contents' : 'contents text-muted'} style={{ color: file.iconColor }}><Icon name={file.icon ?? 'file'} /></span>
        <span className="truncate font-[550]">{file.name}</span>
      </span>
      <span role="cell" className="flex min-w-0 items-center pl-2"><span className="truncate">{ago(file.modified)}</span></span>
      <span role="cell" className={`flex min-w-0 items-center pl-2 ${PHONE_HIDDEN}`}><span className="truncate">{ago(file.created)}</span></span>
      <span role="cell" className={PHONE_HIDDEN} />
      {actions && <span role="cell" className="flex items-center pl-2 [font-family:var(--kol-font-family-mono)] text-[10px] leading-[14px] text-muted">{file.size}</span>}
      {actions && (
        <span role="cell" className="flex items-center justify-end" onDoubleClick={(e) => e.stopPropagation()}>
          {onSettings && <Tooltip variant="kolbox" label="Settings"><Button variant="kolbox" iconOnly="settings-01" aria-label="Settings" onClick={stop(onSettings)} /></Tooltip>}
          {onRemove && <Tooltip variant="kolbox" label="Delete"><Button variant="kolbox" iconOnly="trash" aria-label="Delete" onClick={stop(onRemove)} /></Tooltip>}
        </span>
      )}
    </div>
  )
}

export default function Table({ rows = [], sort, onOpen, onStar, onSettings, onRemove, onMenu, className = '' }) {
  const actions = !!(onSettings || onRemove)
  return (
    <div role="table" className={`min-h-0 flex-1 overflow-y-auto pt-5 max-md:flex-none max-md:overflow-visible max-md:pb-28 ${className}`.trim()} data-file-list>
      <TableHead sort={sort} actions={actions} />
      {rows.map((f) => <TableRow key={f.id} file={f} onOpen={onOpen} actions={actions} onStar={onStar} onSettings={onSettings} onRemove={onRemove} onMenu={onMenu} />)}
    </div>
  )
}
