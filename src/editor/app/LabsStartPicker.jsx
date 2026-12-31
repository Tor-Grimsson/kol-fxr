import { useState } from 'react'
import Icon from '../ui/Icon.jsx'
import { ModalShell, OptionRow, PopoverLayer } from '@kolkrabbi/kol-component'

/* The Labs start picker (round 4, W9): the real LabsCatalogCard in kolbox's kit. Labs opens on it while the stage is
   empty: titled "Labs", the catalog's sections as rows (Color, Effects, Generative, Morph, Vector, Composition), each
   with its icon at both ends; a section with groups opens its second level (titled with the section) ending in Back;
   a pick runs the row and the card goes. Effects works on media, so on a stage with none it asks for the media first
   (onNeedMedia) and the card comes back on Effects once the media lands (`initialOpen`). No close button, as the
   real card has none: a press on the dim or Escape closes it. Its dim covers the window (the top rail it once stopped
   under is retired, plan-2026-11-20 W1.2).
   rows: the Labs catalog (labs/useCatalog.js: { key, icon, label, run, sub }). */
const MEDIA_DOORS = new Set(['sec:effects'])

/* a row is KOL's list row (kol-component 0.491.0); fxr's stretched Button is in `_local/retired/216-kol-0-492-swaps/` */
const Row = ({ icon, label, onClick }) => (
  <OptionRow as="button" icon={icon} label={label} trailing={<Icon name={icon} />} onClick={onClick} />
)

export default function LabsStartPicker({ rows, initialOpen = null, hasMedia = true, onNeedMedia, onPicked, onClose }) {
  const [open, setOpen] = useState(initialOpen)
  const section = rows.find((r) => r.key === open) ?? null
  const list = section ? section.sub : rows
  return (
    <PopoverLayer open placement="center" kind="modal" onClose={onClose}>
      <ModalShell title={section ? section.label : 'Labs'} width="var(--kol-modal-w)" aria-modal="true" data-labs-start-picker="">
        <div className="flex flex-col gap-2 px-4 pb-4">
          {list.map((row) => (
            <Row
              key={row.key}
              icon={row.icon}
              label={row.label}
              onClick={() => {
                if (!section && MEDIA_DOORS.has(row.key) && !hasMedia && onNeedMedia) { onNeedMedia(row.key); return }
                if (!section && row.sub?.length) { setOpen(row.key); return }
                row.run?.()
                onPicked?.()
              }}
            />
          ))}
          {section && <Row icon="arrow-left" label="Back" onClick={() => setOpen(null)} />}
        </div>
      </ModalShell>
    </PopoverLayer>
  )
}
