/* The docs' top rail (plan 85 1.1), taken from kol-atlas's docs reader (apps/website/src/site/docs/shell and
 * components/TopRail.jsx, 2026-12-03) and drawn in fxr's type and colours, on KOL's Input, Button, TabsRow and Kbd.
 * The left rail is kol-shell's DocsRail and the right rail ReaderPage's own (DocsPage.jsx); fxr's LeftRail, RightRail
 * and TocBar are in `_local/retired/102-fxr-48-to-kol/src/docs/`.
 * Top rail: the fxr mark and a Docs tag, the sections, search (it filters the left rail), the way back to fxr, and under
 * 1024 the Menu button. Actions is the page's Copy page key, in ReaderPage's `aside`. */
import { useState } from 'react'
import { Button, Input, Kbd, TabsRow } from '@kolkrabbi/kol-component'
import mark from '../assets/fxr-mark.svg?raw'

/* the search field: it opens the left rail's filter (the rail is the search), so it holds no text of its own */
export function SearchField({ onSearch, className = '' }) {
  return (
    <Input variant="kolbox" size="md" iconLeft="search" readOnly placeholder="Search the docs" aria-label="Search the docs" aria-keyshortcuts="Meta+K"
      onClick={onSearch} onKeyDown={(e) => e.key === 'Enter' && onSearch()} slotRight={<Kbd size="sm">⌘K</Kbd>} className={className} />
  )
}

export function TopRail({ sections, current, onSearch, onMenu, menuOpen, onGo }) {
  return (
    <header className="fixed inset-x-0 top-0 z-40 flex h-18 items-center gap-6 border-b border-ui-line bg-surface-primary px-4 max-md:gap-3 md:px-6">
      <a href="/docs" aria-label="fxr docs, home" className="flex shrink-0 items-center gap-3 text-surface-on-primary no-underline">
        <span aria-hidden="true" className="size-8 [&>svg]:size-full" dangerouslySetInnerHTML={{ __html: mark }} />
        <span className="docs-display text-xl leading-none">fxr</span>
        <span className="rounded-xs border border-ui-line px-1.5 py-0.5 font-mono text-[11px] text-oq-64 max-sm:hidden">Docs</span>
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

export function Actions({ markdown }) {
  const [done, setDone] = useState(false)
  return (
    <Button variant="nav" iconLeft={done ? 'check' : 'copy'} onClick={() => { navigator.clipboard?.writeText(markdown); setDone(true); setTimeout(() => setDone(false), 1200) }} className="self-start">Copy page</Button>
  )
}
