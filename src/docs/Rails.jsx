/* The docs' three rails (plan 85 1.1), taken from kol-atlas's docs reader (apps/website/src/site/docs/shell and
 * components/TopRail.jsx, 2026-12-03) and drawn in fxr's type and colours.
 * Top rail: the fxr mark and a Docs tag, the sections, search (it filters the left rail), the way back to fxr, and under
 * 1024 the Menu button. Left rail: a filter (focused by "/" or ⌘K), each section's groups with an icon, a count and a
 * chevron, folded but for the open page's; the open page lit with a 2 px accent bar. Under 1024 it is an Overlay from the
 * left, closed by Escape or a pick. Right rail: this page's h2 and h3, the one in view lit; under 1280 it folds into one
 * bar at the head of the page (TocBar). */
import { useEffect, useRef, useState } from 'react'
import { IconLoader } from '@kolkrabbi/kol-icons'
import mark from '../assets/fxr-mark.svg?raw'
import { Copy } from './Blocks.jsx'
import { SECTIONS } from './content.js'

export function TopRail({ sections, current, onSearch, onMenu, menuOpen }) {
  return (
    <header className="fixed inset-x-0 top-0 z-40 flex h-18 items-center gap-6 border-b border-border bg-ground px-4 max-md:gap-3 md:px-6">
      <a href="/docs" aria-label="fxr docs, home" className="flex shrink-0 items-center gap-3 text-text no-underline">
        <span aria-hidden="true" className="size-8 [&>svg]:size-full" dangerouslySetInnerHTML={{ __html: mark }} />
        <span className="docs-display text-xl leading-none">fxr</span>
        <span className="rounded-xs border border-border px-1.5 py-0.5 font-mono text-[11px] text-muted max-sm:hidden">Docs</span>
      </a>
      <nav aria-label="Sections" className="flex items-center gap-1 max-lg:hidden">
        {sections.map(([label, href]) => (
          <a key={label} href={href} aria-current={label === current ? 'true' : undefined}
            className={`rounded-sm px-3 py-2 text-sm no-underline transition-colors hover:text-text ${label === current ? 'text-text' : 'text-muted'}`}>{label}</a>
        ))}
      </nav>
      <div className="ml-auto flex items-center gap-4 max-md:gap-2">
        <button type="button" onClick={onSearch} aria-label="Search the docs" aria-keyshortcuts="Meta+K"
          className="flex h-10 cursor-pointer items-center gap-2 rounded-full border border-border px-4 text-muted transition-colors hover:text-text max-md:w-10 max-md:justify-center max-md:px-0 md:w-60 lg:w-44 xl:w-60">
          <IconLoader name="search" size={16} /><span className="text-sm max-md:hidden">Search the docs</span>
          <kbd className="ml-auto rounded-xs border border-border px-1 font-mono text-[11px] max-md:hidden">⌘K</kbd>
        </button>
        <a href="/" className="flex items-center gap-1 text-sm text-muted no-underline hover:text-text max-xl:hidden">Open fxr<IconLoader name="arrow-right" size={14} /></a>
        <button type="button" onClick={onMenu} aria-expanded={menuOpen} aria-controls="docs-rail" aria-label="Menu"
          className="flex size-10 cursor-pointer items-center justify-center rounded-full text-muted transition-colors hover:bg-hover hover:text-text lg:hidden">
          <IconLoader name={menuOpen ? 'close' : 'hamburger'} size={18} />
        </button>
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
          <label className="flex h-8 items-center gap-2 rounded-sm border border-border px-2 text-muted focus-within:text-text">
            <IconLoader name="filter" size={14} />
            <input ref={filterRef} value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={(e) => e.key === 'Escape' && (setQ(''), e.currentTarget.blur())} placeholder="Filter" aria-label="Filter"
              className="min-w-0 flex-1 bg-transparent text-sm text-text outline-none placeholder:text-muted" />
            <kbd className="rounded-xs border border-border px-1 font-mono text-[11px]">/</kbd>
          </label>
        </div>
        {!any && <p className="px-6 text-sm text-muted">Nothing matches.</p>}
        {SECTIONS.map(([s]) => [s, groups.filter((g) => g.section === s)]).map(([s, gs]) => (
          <div key={s} className="flex flex-col gap-1 px-4 pt-4" data-docs-section={s}>
            <p className="px-2 pb-1 font-mono text-[11px] tracking-wider text-muted uppercase">{s}</p>
            {gs.map((g) => {
              const pages = shown(g)
              if (term && !pages.length) return null
              const isOpen = term ? true : shut[g.slug] === undefined ? g.pages.includes(current) : !shut[g.slug]
              return (
                <div key={g.slug} data-docs-group={g.slug}>
                  <button type="button" aria-expanded={isOpen} onClick={() => setShut({ ...shut, [g.slug]: isOpen })}
                    className="flex h-8 w-full cursor-pointer items-center gap-2 rounded-sm px-2 text-left text-sm font-medium text-text hover:bg-hover">
                    <IconLoader name={g.icon} size={16} className="text-muted" />
                    <span className="min-w-0 flex-1 truncate">{g.title}</span>
                    <span className="font-mono text-[11px] text-muted tabular-nums">{pages.length}</span>
                    <IconLoader name={isOpen ? 'chevron-down' : 'chevron-right'} size={14} />
                  </button>
                  <ul hidden={!isOpen} className="m-0 flex list-none flex-col p-0 pl-6">
                    {pages.map((p) => {
                      const on = p === current
                      return (
                        <li key={p.route}>
                          <a href={p.route} aria-current={on ? 'page' : undefined} onClick={onClose}
                            className={`relative flex min-h-7 items-center rounded-sm px-3 py-1 text-sm no-underline transition-colors before:absolute before:inset-y-1 before:left-0 before:w-0.5 before:rounded-full ${on ? 'bg-hover text-text before:bg-accent' : 'text-muted hover:text-text'}`}>
                            {p.isIndex && p === g.pages[0] ? 'Overview' : p.title}
                          </a>
                        </li>
                      )
                    })}
                  </ul>
                </div>
              )
            })}
          </div>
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

const Actions = ({ markdown }) => <div className="flex items-center gap-2 text-sm text-muted"><Copy text={markdown} label="Copy page" /><span>Copy page</span></div>

export function RightRail({ toc, markdown }) {
  const active = useActive(toc.map((t) => t.id))
  return (
    <aside aria-label="On this page" data-docs-outline className="fixed top-18 right-0 bottom-0 w-60 overflow-y-auto px-6 pt-10 pb-10 [scrollbar-width:thin] max-xl:hidden">
      {toc.length > 0 && <>
        <p className="m-0 mb-3 font-mono text-[11px] tracking-wider text-muted uppercase">On this page</p>
        <List toc={toc} active={active} />
      </>}
      {markdown && <div className="mt-6 border-t border-border pt-4"><Actions markdown={markdown} /></div>}
    </aside>
  )
}

export function TocBar({ toc, markdown, className = '' }) {
  const [open, setOpen] = useState(false)
  const active = useActive(toc.map((t) => t.id))
  const now = toc.find((t) => t.id === active)
  return (
    <div className={`sticky top-18 z-30 border-b border-border bg-ground ${className}`}>
      <button type="button" aria-expanded={open} onClick={() => setOpen(!open)} className="flex h-11 w-full cursor-pointer items-center gap-2 text-left text-sm text-muted">
        <IconLoader name="text-align-left" size={16} />
        <span className="text-text">On this page</span>
        {now && <span className="min-w-0 flex-1 truncate">{now.label}</span>}
        <IconLoader name={open ? 'chevron-down' : 'chevron-right'} size={14} className="ml-auto" />
      </button>
      {open && <div className="flex max-h-[60vh] flex-col gap-4 overflow-y-auto pb-4">{toc.length > 0 && <List toc={toc} active={active} onPick={() => setOpen(false)} />}{markdown && <Actions markdown={markdown} />}</div>}
    </div>
  )
}
