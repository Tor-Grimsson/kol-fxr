import { IconToggle } from '@kolkrabbi/kol-component'
import Icon from './Icon.jsx'
import { ago } from './FileCard.jsx'

/* FXR'S FOLDER CARD (plan 94 1.2, 2026-12-04): a folder in All folders' grid, as Figma's (its page read in Chrome at
   1680 wide: a card 124 high, corners 13, one line round it; three covers 16 in from the top and the sides, 10 apart,
   16:9, corners 8, an empty one in the field fill; under them a foot 12 down and 16 in: the folder's glyph at 24, 12 to
   the name at 550 with "Updated N ago" under it, muted, and the star at the right end). `folder` { id, name, icon,
   iconColor, modified, starred, covers: up to three image sources, the newest files in it }. The classes are KOL's
   card's, so the line and the corners are the theme's; `data-file-card` keeps Home's selection, menu and drop. */
export default function FolderCard({ folder, onOpen, onStar, onMenu }) {
  return (
    <div
      role="listitem"
      tabIndex={0}
      aria-label={folder.name}
      onDoubleClick={() => onOpen?.(folder)}
      onKeyDown={(e) => { if (e.key === 'Enter' && e.target === e.currentTarget) onOpen?.(folder) }}
      onContextMenu={onMenu ? (e) => { e.preventDefault(); onMenu(folder, e) } : undefined}
      className="kol-content-card--record group flex cursor-default flex-col overflow-hidden border outline-none"
      data-file-card={folder.id}
      data-folder-card
    >
      <div className="grid shrink-0 grid-cols-3 gap-2.5 px-4 pt-4" data-folder-covers>
        {[0, 1, 2].map((i) => (
          <span key={i} className="aspect-video overflow-hidden rounded-lg bg-field" data-folder-cover>
            {folder.covers?.[i] && <img src={folder.covers[i]} alt="" className="size-full object-cover" />}
          </span>
        ))}
      </div>
      <div className="flex shrink-0 items-center gap-3 px-4 py-3">
        <span className="contents" style={{ '--folder-ink': folder.iconColor }}><Icon name={folder.icon ?? 'folder'} size={24} className={folder.iconColor ? 'shrink-0 text-(--folder-ink)!' : 'shrink-0 text-muted'} /></span>
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          <span className="kol-content-card-name truncate">{folder.name}</span>
          <span className="kol-content-card-edited truncate">{folder.trashed ? `Trashed ${ago(folder.trashed)}` : `Updated ${ago(folder.modified)}`}</span>
        </div>
        {onStar && <IconToggle size="xs" icon="star" iconOn="star-solid" label="Star" title={folder.starred ? 'Unstar' : 'Star'} pressed={!!folder.starred} onChange={() => onStar(folder)} onDoubleClick={(e) => e.stopPropagation()} className={folder.starred ? '' : 'invisible group-hover:visible group-focus-within:visible'} />}
      </div>
    </div>
  )
}
