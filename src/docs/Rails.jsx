/* The docs' three rails (plan 85 1.1), taken from kol-atlas's docs reader (apps/website/src/site/docs/shell and
 * components/TopRail.jsx, 2026-12-03) and drawn in fxr's type and colours. Their controls are the app's (plan 88 3.1):
 * KOL's Input, Button, TabsRow and Kbd, and fxr's own NavRow and LabeledControlSection, as the app's rails draw them.
 * Top rail: the fxr mark and a Docs tag, the sections, search (it filters the left rail), the way back to fxr, and under
 * 1024 the Menu button. Left rail: a filter (focused by "/" or ⌘K), each section's groups with an icon, a count and a
 * chevron, folded but for the open page's. Under 1024 it is an Overlay from the left, closed by Escape or a pick. Right
 * rail: this page's h2 and h3, the one in view lit; under 1280 it folds into one bar at the head of the page (TocBar). */
import { useEffect, useRef, useState } from 'react'
import { Button, Input, Kbd, TabsRow } from '@kolkrabbi/kol-component'
import mark from '../assets/fxr-mark.svg?raw'
import NavRow from '../editor/ui/NavRow.jsx'
import Icon from '../editor/ui/Icon.jsx'
import LabeledControlSection from '../editor/nav/LabeledControlSection.jsx'
import { SECTIONS } from './content.js'

/* the search field: it opens the left rail's filter (the rail is the search), so it holds no text of its own */
export function SearchField({ onSearch, className = '' }) {
  return (
    <Input variant="kolbox" size="md" iconLeft="search" readOnly placeholder="Search the docs" aria-label="Search the docs" aria-keyshortcuts="Meta+K"
      onClick={onSearch} onKeyDown={(e) => e.key === 'Enter' && onSearch()} slotRight={<Kbd size="sm">⌘K</Kbd>} className={className} />
  )
}

export function TopRail({ sections, current, onSearch, onMenu, menuOpen, onGo }) {
  return (
    <header className="fixed inset-x-0 top-0 z-40 flex h-18 items-center gap-6 border-b border-border bg-ground px-4 max-md:gap-3 md:px-6">
      <a href="/docs" aria-label="fxr docs, home" className="flex shrink-0 items-center gap-3 text-text no-underline">
        <span aria-hidden="true" className="size-8 [&>svg]:size-full" dangerouslySetInnerHTML={{ __html: mark }} />
        <span className="docs-display text-xl leading-none">fxr</span>
        <span className="rounded-xs border border-border px-1.5 py-0.5 font-mono text-[11px] text-muted max-sm:hidden">Docs</span>
      </a>
      <nav aria-label="Sections" className="max-lg:hidden">
        <TabsRow variant="kolbox" size="md" tabs={sections.map(([label]) => ({ value: label, label }))} value={current}
          onChange={(v) => onGo(sections.find(([label]) => label === v)[1])} className="bg-transparent!" />
      </nav>
      <div className="ml-auto flex items-center gap-4 max-md:gap-2">
        <SearchField onSearch={onSearch} className="max-md:hidden md:w-60 lg:w-44 xl:w-60" />
        <Button variant="nav" iconOnly="search" aria-label="Search the docs" onClick={onSearch} className="md:hidden" />
        <Button variant="nav" href="/" iconRight="arrow-right" className="max-xl:hidden">Open fxr</Button>
        <Button variant="nav" iconOnly={menuOpen ? 'close' : 'hamburger'} aria-label="Menu" aria-expanded={menuOpen} aria-controls="docs-rail" onClick={onMenu} className="lg:hidden" />
      </div>
    </header>
  )
}

export function LeftRail({ groups, current, open, onClose, filterRef }) {
  const [q, setQ] = useState('')
  const [shut, setShut] = useState({})
  const nav = useRef(null)
  const term = q.trim().toLowerCase()
  useEffect(() => {
    const el = nav.current?.querySelector('[aria-current="page"]'), box = nav.current
    if (!el || !box) return
    const top = el.offsetTop, view = box.scrollTop
    if (top < view + 64 || top > view + box.clientHeight - 64) box.scrollTop = top - box.clientHeight / 3
  }, [current?.route, open])
  useEffect(() => {
    if (!open) return
    const f = (e) => e.key === 'Escape' && onClose()
    addEventListener('keydown', f)
    return () => removeEventListener('keydown', f)
  }, [open])

  const shown = (g) => (term ? g.pages.filter((p) => p.title.toLowerCase().includes(term) || p.description.toLowerCase().includes(term)) : g.pages)
  const any = groups.some((g) => shown(g).length)
  return (
    <>
      {open && <div aria-hidden="true" onClick={onClose} className="fixed inset-0 top-18 z-40 bg-dim lg:hidden" />}
      <nav id="docs-rail" ref={nav} aria-label="Docs"
        className={`fixed top-18 bottom-0 left-0 z-40 w-66 overflow-y-auto overscroll-contain border-r border-border bg-ground pb-10 [scrollbar-width:thin] ${open ? '' : 'max-lg:hidden'}`}>
        <div className="sticky top-0 z-10 bg-ground px-4 pt-4 pb-3">
          {/* the DS's md field is its search field, as Write's library filter draws it */}
          <Input ref={filterRef} variant="kolbox" size="md" text iconLeft="filter" aria-label="Filter" placeholder="Filter" value={q} onChange={(e) => setQ(e.target.value)}
            onKeyDown={(e) => e.key === 'Escape' && (setQ(''), e.currentTarget.blur())} slotRight={<Kbd size="sm">/</Kbd>} className="w-full" />
        </div>
        {!any && <p className="px-6 text-sm text-muted">Nothing matches.</p>}
        {SECTIONS.map(([s]) => [s, groups.filter((g) => g.section === s)]).map(([s, gs]) => (
          <LabeledControlSection key={s} label={s}>
            <div className="-mx-1.5 flex flex-col" data-docs-section={s}>
              {gs.map((g) => {
                const pages = shown(g)
                if (term && !pages.length) return null
                const isOpen = term ? true : shut[g.slug] === undefined ? g.pages.includes(current) : !shut[g.slug]
                return (
                  <div key={g.slug} data-docs-group={g.slug}>
                    <NavRow icon={g.icon} label={g.title} count={pages.length} aria-expanded={isOpen} onClick={() => setShut({ ...shut, [g.slug]: isOpen })}
                      trailing={<Icon name={isOpen ? 'chevron-down' : 'chevron-right'} />} />
                    <ul hidden={!isOpen} className="m-0 flex list-none flex-col p-0 pl-6">
                      {pages.map((p) => (
                        <li key={p.route}>
                          <NavRow href={p.route} label={p.isIndex && p === g.pages[0] ? 'Overview' : p.title} aria-current={p === current ? 'page' : undefined} onClick={onClose} />
                        </li>
                      ))}
                    </ul>
                  </div>
                )
              })}
            </div>
          </LabeledControlSection>
        ))}
      </nav>
    </>
  )
}

/* the heading in view: an IntersectionObserver over the headings with an edge lock, so the first heading is lit at the
 * top of the page and the last at the bottom */
function useActive(ids) {
  const [active, setActive] = useState(ids[0])
  const key = ids.join(',')
  useEffect(() => {
    const els = ids.map((id) => document.getElementById(id)).filter(Boolean)
    if (!els.length) return
    let lock = null
    const edges = () => {
      const y = scrollY, h = innerHeight, full = document.documentElement.scrollHeight
      lock = y < 80 ? 'top' : y + h >= full - 80 ? 'bottom' : null
      if (lock === 'top') setActive(ids[0])
      if (lock === 'bottom') setActive(ids.at(-1))
    }
    const io = new IntersectionObserver((entries) => {
      if (lock) return
      const hit = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0]
      if (hit) setActive(hit.target.id)
    }, { rootMargin: '-88px 0px -70% 0px' })
    els.forEach((el) => io.observe(el))
    addEventListener('scroll', edges, { passive: true })
    edges()
    return () => { io.disconnect(); removeEventListener('scroll', edges) }
  }, [key])
  return active
}

function List({ toc, active, onPick }) {
  return (
    <ul className="m-0 flex list-none flex-col border-l border-border p-0">
      {toc.map((t) => (
        <li key={t.id}>
          <a href={'#' + t.id} onClick={onPick} aria-current={t.id === active ? 'location' : undefined}
            className={`relative -ml-px flex min-h-7 items-center border-l-2 py-1 pr-2 text-[13px] leading-[18px] no-underline transition-colors ${t.level === 3 ? 'pl-6' : 'pl-3'} ${t.id === active ? 'border-accent text-text' : 'border-transparent text-muted hover:text-text'}`}>{t.label}</a>
        </li>
      ))}
    </ul>
  )
}

function Actions({ markdown }) {
  const [done, setDone] = useState(false)
  return (
    <Button variant="nav" iconLeft={done ? 'check' : 'copy'} onClick={() => { navigator.clipboard?.writeText(markdown); setDone(true); setTimeout(() => setDone(false), 1200) }}>Copy page</Button>
  )
}

export function RightRail({ toc, markdown }) {
  const active = useActive(toc.map((t) => t.id))
  return (
    <aside aria-label="On this page" data-docs-outline className="fixed top-18 right-0 bottom-0 w-60 overflow-y-auto px-2 pt-6 pb-10 [scrollbar-width:thin] max-xl:hidden">
      {/* the label is the docs' mono label (DocsPage's "Docs"), not the app rail's section title */}
      {toc.length > 0 && <LabeledControlSection><p className="m-0 font-mono text-[11px] tracking-wider text-muted uppercase">On this page</p><List toc={toc} active={active} /></LabeledControlSection>}
      {markdown && <LabeledControlSection><div><Actions markdown={markdown} /></div></LabeledControlSection>}
    </aside>
  )
}

export function TocBar({ toc, markdown, className = '' }) {
  const [open, setOpen] = useState(false)
  const active = useActive(toc.map((t) => t.id))
  const now = toc.find((t) => t.id === active)
  return (
    <div className={`sticky top-18 z-30 border-b border-border bg-ground ${className}`}>
      <div className="py-2">
        <NavRow size="md" icon="text-align-left" label="On this page" aria-expanded={open} onClick={() => setOpen(!open)}
          trailing={<>{now && <span className="min-w-0 max-w-1/2 truncate text-muted">{now.label}</span>}<Icon name={open ? 'chevron-down' : 'chevron-right'} /></>} />
      </div>
      {open && <div className="flex max-h-[60vh] flex-col gap-4 overflow-y-auto pb-4">{toc.length > 0 && <List toc={toc} active={active} onPick={() => setOpen(false)} />}{markdown && <Actions markdown={markdown} />}</div>}
    </div>
  )
}
