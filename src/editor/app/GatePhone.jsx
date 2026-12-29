import { useEffect } from 'react'
import { useMediaQuery, useMobile } from '@kolkrabbi/kol-component'
import { MobileScreen } from '@kolkrabbi/kol-shell'
import CardGate, { HOME, LABS, RANDOMISER } from './CardGate.jsx'
import { deskOnly, SPACES, screenOf } from '../nav/spaces.js'
import { fileOfAddress } from '../files/openFile.js'

/* MOBILE'S DESK-ONLY CARD (plan 80 1.2, his word 2026-12-02: "mobile should show file from editor, but not editor
   functions, then labs and randomiser"). On KOL's mobile rule a place outside mobile's (nav/spaces.js PHONE_SPACES) draws CardGate in
   its place, as GateNarrow does for the Editor: the place's name, the file's when the address names one, that it wants a
   wider window, and the ways on, Labs and the Randomiser, then Home. The Library opens there as the second tab of Files. `path`: the shown address. */

/* a stored file's name, read from the library's storage, as Home names it ('Untitled' with none); null when it is not there */
const nameOf = (id) => {
  try {
    const lib = JSON.parse(localStorage.getItem('kol.editor.library.v3') || '{}')
    for (const list of Object.values(lib)) if (Array.isArray(list)) { const f = list.find((x) => x?.id === id); if (f) return f.name || 'Untitled' }
  } catch { /* unreadable: no name */ }
  return null
}

export default function GatePhone({ path, children }) {
  const mobile = useMobile()
  const wide = useMediaQuery('(min-width: 768px)')
  const at = screenOf(path)
  const library = mobile && at === '/library'
  /* `/library/<chrome>/<id>`: the tab, on that chrome */
  const chrome = path.split('/')[2]
  useEffect(() => { if (library) window.location.replace(`#/home/library${chrome ? `/${chrome}` : ''}`) }, [library]) // eslint-disable-line react-hooks/exhaustive-deps
  if (library) return null
  if (!mobile || !deskOnly(path)) return children
  const file = fileOfAddress(path, new URLSearchParams(window.location.search).get('open'))
  const name = file && (nameOf(file.id) ?? file.id)
  return (
    <MobileScreen data-gate-phone={at}>
      <CardGate title={SPACES.find((r) => r.value === at)?.label} name={name} width={wide ? 1101 : 768} doors={[LABS, RANDOMISER, HOME]} />
    </MobileScreen>
  )
}
