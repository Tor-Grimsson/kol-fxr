import { useMediaQuery } from '@kolkrabbi/kol-component'
import Icon from '../ui/Icon.jsx'
import { Button } from '@kolkrabbi/kol-component'
import { MobileScreen } from '@kolkrabbi/kol-shell'
import { deskOnly, SPACES, screenOf } from '../nav/spaces.js'
import { fileOfAddress } from '../files/openFile.js'

/* THE PHONE'S DESK-ONLY CARD (plan 80 1.2, his word 2026-12-02: "mobile should show file from editor, but not editor
   functions, then labs and randomiser"). Under 768 a place outside the phone's (nav/spaces.js PHONE_SPACES: Monitor,
   Type, Tuner, Library, Media) draws this card in its place, as GateNarrow does for the Editor at 768 to 1023:
   the place's name, the file's when the address names one, that it wants a wider window, and the ways on, Labs and the
   Randomiser, then Home. On the phone's sizes (KOL's Button at lg, 44 and up). `path`: the shown address. */
const go = (hash) => () => { window.location.hash = hash }

/* a stored file's name, read from the library's storage, as Home names it ('Untitled' with none); null when it is not there */
const nameOf = (id) => {
  try {
    const lib = JSON.parse(localStorage.getItem('kol.editor.library.v3') || '{}')
    for (const list of Object.values(lib)) if (Array.isArray(list)) { const f = list.find((x) => x?.id === id); if (f) return f.name || 'Untitled' }
  } catch { /* unreadable: no name */ }
  return null
}

export default function GatePhone({ path, children }) {
  const phone = useMediaQuery('(max-width: 767px)')
  if (!phone || !deskOnly(path)) return children
  const place = SPACES.find((r) => r.value === screenOf(path))
  const file = fileOfAddress(path, new URLSearchParams(window.location.search).get('open'))
  const name = file && (nameOf(file.id) ?? file.id)
  return (
    <MobileScreen data-gate-phone={screenOf(path)}>
      <div className="absolute inset-0 flex flex-col justify-center gap-8 px-6">
        <div className="flex flex-col gap-2">
          <span className="flex items-center gap-2 text-[15px] leading-5 text-oq-64">{place && <Icon name={place.icon} />}{place?.label}</span>
          {name && <span className="truncate text-[22px] leading-7 font-medium text-surface-on-primary" data-gate-file>{name}</span>}
          <span className="text-[17px] leading-[22px] text-surface-on-primary">Needs a window at least 768 wide</span>
          <span className="text-[15px] leading-5 text-oq-64">Labs and the randomiser work at this size.</span>
        </div>
        <div className="flex flex-col gap-3">
          <Button size="lg" variant="accent" className="w-full" onClick={go('#/labs')}>Labs</Button>
          <Button size="lg" variant="secondary" className="w-full" onClick={go('#/randomiser')}>Randomiser</Button>
          <Button size="lg" variant="secondary" className="w-full" onClick={go('#/home')}>Home</Button>
        </div>
      </div>
    </MobileScreen>
  )
}
