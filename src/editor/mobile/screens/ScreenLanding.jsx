import { useEffect, useMemo, useRef, useState } from 'react'
import { ButtonSplit, ToolRailSlot } from '@kolkrabbi/kol-component'
import MenuMain, { appRows } from '../../ui/MenuMain.jsx'
import MobileScreen from '../MobileScreen.jsx'
import AppCarousel from './AppCarousel.jsx'
import { CHROMES, libraryList } from '../../library/files.js'

/* THE LANDING (plan 63 8.1; the user, 2026-11-28: "this shouldnt be standard presentation! just the loading/landing"):
   what fxr opens on, a row of cards alone on the ground, no title, no tab bar and no rail. A card opens what it shows.
   `desk`: a window 768 and wider, over the whole window (the left strip is under it: "this wouldnt have the rail.. its
   a loading intro").
   Round it, as his reference (GSAP's infinite card slider) places them: the mark top left (the main menu), the two arrows bottom left, and
   top right the picker of what the row holds (his, 2026-11-28: "it just needs a dropdown somewhere or a button to enter
   category", "could we not enter the types to get to the presets… like a different full-screen library view"): Apps,
   or one of the Library's lists (Editor, Labs, Randomiser, Morph); a list with groups gets a second picker for the
   group. A library card is the file's own cover and name, and opens it as the Library does.
   All three controls are one size, the split button's (his, 2026-11-28: "use this goddamn size everwhere"): 32 high
   tiles with 24 glyphs. Home and the two arrows are KOL's ToolRailSlot (variant action, filled), the arrows two tiles 1 apart, as
   the split button's halves stand. Top right is KOL's ButtonSplit, variant action (fxr's SplitButton until plan 90 4.9; the kind he
   asked for, on Figma's Present button): its main half opens the centre card (Enter does too), its arrow opens the
   menu of what the row holds, the pick ticked; a list with groups has them as its submenu.
   Escape always works: back to where he came from, or Home when there is nowhere to go back to. The arrow keys step. */
const leave = () => { if (window.history.length > 1) window.history.back(); else window.location.hash = '#/home' }
const LISTS = ['editor', 'labs', 'randomiser', 'morph']
/* the ground: the panel's neutral grey washed 45% with black (his, 2026-11-28: "darker background, or wash it with
   dark"), so the cards stand off it; neutral, never the theme's green-cast ground */
const GROUND = 'bg-[color-mix(in_srgb,black_45%,var(--color-panel))]!'

export default function ScreenLanding({ desk = false }) {
  const api = useRef(null)
  const mark = useRef(null)
  const [menuOpen, setMenuOpen] = useState(false)
  const [centre, setCentre] = useState(null)
  const [what, setWhat] = useState('apps')
  const [group, setGroup] = useState(null)
  const files = useMemo(() => (what === 'apps' ? [] : libraryList(what)), [what])
  const groups = useMemo(() => [...new Set(files.map((f) => f.group).filter(Boolean))], [files])
  const shown = groups.includes(group) ? group : groups[0]
  /* the row's cards: undefined is the apps (AppCarousel's own); else the list's files, the group's when it has groups */
  const items = useMemo(() => (what === 'apps' ? undefined : files.filter((f) => !groups.length || f.group === shown)
    .map((f) => ({ id: f.id, label: f.name, icon: CHROMES[f.chrome]?.icon, still: f.cover, run: f.open }))), [what, files, groups, shown])
  useEffect(() => {
    const onKey = (e) => {
      if (e.target.closest?.('input, textarea, [contenteditable], [role="menu"], [role="listbox"]')) return
      if (e.key === 'Escape') { e.preventDefault(); leave() }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); api.current?.step(-1) }
      else if (e.key === 'ArrowRight') { e.preventDefault(); api.current?.step(1) }
      else if (e.key === 'Enter' && !e.target.closest?.('button, a')) { e.preventDefault(); api.current?.open() }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])
  /* the arrow's menu: Apps, then the Library's lists; a list with groups opens on a group from its submenu */
  const pick = (v, g = null) => () => { setWhat(v); setGroup(g) }
  const menu = [
    [{ label: 'Apps', check: what === 'apps', run: pick('apps') }],
    LISTS.map((c) => {
      const gs = [...new Set(libraryList(c).map((f) => f.group).filter(Boolean))]
      return gs.length > 1
        ? { label: CHROMES[c].label, icon: CHROMES[c].icon, check: what === c, submenu: [gs.map((g) => ({ label: g, check: what === c && shown === g, run: pick(c, g) }))] }
        : { label: CHROMES[c].label, icon: CHROMES[c].icon, check: what === c, run: pick(c) }
    }),
  ]
  const around = (
    <>
      {/* the mark, as on every screen (his, 2026-11-28: "home should just open same as [the main menu] and use wave
          logo"): the wave opens the main menu, whose first row is Home */}
      <div className="absolute top-5 left-5 z-20" data-landing-mark>
        <ToolRailSlot ref={mark} variant="action" filled iconSize={18} icon="wave" label="Main menu" active={menuOpen} aria-haspopup="menu" aria-expanded={menuOpen} onClick={() => setMenuOpen((o) => !o)} />
        <MenuMain anchor={mark} open={menuOpen} onClose={() => setMenuOpen(false)} app={appRows({ mode: 'home' })} />
      </div>
      <div className="absolute bottom-5 left-5 z-20 flex gap-px" data-landing-arrows>
        <ToolRailSlot variant="action" filled icon="chevron-left" iconSize={12} label="Previous" join="right" onClick={() => api.current?.step(-1)} />
        <ToolRailSlot variant="action" filled icon="chevron-right" iconSize={12} label="Next" join="left" onClick={() => api.current?.step(1)} />
      </div>
      {/* where the row is (his, 2026-11-28: "can we get a breadcrumb bottom right? in mono?"): what it holds, the group,
          and the card in the centre, the last in the ink */}
      <div className="absolute right-5 bottom-5 z-20 flex h-8 max-w-[60vw] items-center gap-2 font-mono text-[11px] leading-4 whitespace-nowrap text-muted antialiased" data-landing-crumb>
        {[what === 'apps' ? 'Apps' : CHROMES[what].label, what !== 'apps' && groups.length > 1 ? shown : null, centre].filter(Boolean).map((part, i, all) => (
          <span key={i} className="flex min-w-0 items-center gap-2">
            {i > 0 && <span aria-hidden>/</span>}
            <span className={`truncate ${i === all.length - 1 ? 'text-text' : ''}`}>{part}</span>
          </span>
        ))}
      </div>
      <div className="absolute top-5 right-5 z-20" data-landing-pick>
        <ButtonSplit variant="action" filled iconOnly="play" iconSize={32} aria-label="Open" tooltip="Open" onClick={() => api.current?.open()} menuLabel="Show" onSelect={(r) => r.run?.()} groups={menu} />
      </div>
    </>
  )
  /* a new row for a new pick, so it starts on its first card */
  const row = <AppCarousel key={`${what}:${shown ?? ''}`} large desk={desk} items={items} api={api} onCentre={(it) => setCentre(it?.label ?? null)} />
  if (desk) return (
    <div className={`fixed inset-0 z-40 flex items-center font-sans text-text ${GROUND}`} data-screen="landing">
      {around}{row}
    </div>
  )
  return (
    <MobileScreen className={GROUND} data-screen="landing">
      <div className="absolute inset-0 flex items-center">{row}</div>
      {around}
    </MobileScreen>
  )
}
