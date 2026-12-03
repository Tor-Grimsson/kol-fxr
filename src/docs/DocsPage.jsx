/* fxr.kolkrabbi.io/docs (plan 85): the repo's docs as a site of their own, on the reader taken from kol-atlas
 * (apps/website/src/site/pages/Docs.jsx, 2026-12-03) and drawn in fxr's type and colours. fxr owns it: it is the
 * prototype (his ruling 2026-12-03). The top rail, the left rail of every doc, the doc in a reading column, the right rail
 * of its headings. /docs is the front page: a title, a line, search, then a card per group under each section.
 * Links inside the docs move without a reload. */
import { useEffect, useMemo, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { IconLoader } from '@kolkrabbi/kol-icons'
import Blocks from './Blocks.jsx'
import { GROUPS, RAIL, SECTIONS, groupOf, pageAt, parse, tocOf } from './content.js'
import { LeftRail, RightRail, TocBar, TopRail } from './Rails.jsx'
import './docs.css'

const markdownOf = (p) => `# ${p.title}\n\n${p.description ? p.description + '\n\n' : ''}${p.body.trim()}\n`

function PageHead({ page, group }) {
  return (
    <header className="docs-head">
      <nav aria-label="Breadcrumb" className="mb-3 flex flex-wrap items-center gap-1.5 text-sm text-muted">
        <a href="/docs" className="text-muted no-underline hover:text-text">Docs</a><IconLoader name="chevron-right" size={12} />
        {group && <><span>{group.section}</span><IconLoader name="chevron-right" size={12} /></>}
        {group && !page.isIndex && <><a href={group.pages[0].route} className="text-muted no-underline hover:text-text">{group.title}</a><IconLoader name="chevron-right" size={12} /></>}
        <span aria-current="page" className="text-text">{page.title}</span>
      </nav>
      <h1 id="page-top">{page.title}</h1>
      {page.description && <p className="docs-lede">{page.description}</p>}
    </header>
  )
}

/* previous and next in the rail's order */
function PrevNext({ page }) {
  const at = RAIL.indexOf(page)
  const prev = RAIL[at - 1], next = RAIL[at + 1]
  const link = (p, label, end) => (
    <a href={p.route} className={`flex min-w-0 flex-1 flex-col gap-1 rounded-sm p-3 no-underline hover:bg-hover ${end ? 'items-end text-right' : ''}`}>
      <span className="font-mono text-[11px] text-muted uppercase">{label}</span>
      <span className="flex items-center gap-2 text-base font-medium text-text">{!end && <IconLoader name="arrow-left" size={16} />}{p.title}{end && <IconLoader name="arrow-right" size={16} />}</span>
    </a>
  )
  return <nav aria-label="Previous and next" className="mt-16 flex gap-4 border-t border-border pt-4">{prev ? link(prev, 'Previous') : <span className="flex-1" />}{next && link(next, 'Next', true)}</nav>
}

function Home({ onSearch }) {
  return (
    <>
      <section className="flex flex-col gap-5 py-12">
        <p className="m-0 font-mono text-[11px] tracking-wider text-muted uppercase">Docs</p>
        <h1 id="page-top" className="docs-display m-0 text-5xl leading-none text-balance">fxr</h1>
        <p className="m-0 max-w-120 text-base text-muted">How fxr works and how to use it: the frame every screen shares, the Editor and its layers, and the apps beside it.</p>
        <button type="button" onClick={onSearch} className="flex h-10 max-w-90 cursor-pointer items-center gap-2 rounded-sm border border-border px-3 text-muted hover:text-text">
          <IconLoader name="search" size={16} /><span className="text-sm">Search the docs</span><kbd className="ml-auto rounded-xs border border-border px-1 font-mono text-[11px]">⌘K</kbd>
        </button>
      </section>
      {SECTIONS.map(([s]) => (
        <section key={s} className="docs-prose max-w-none pb-8">
          <h2 id={s.toLowerCase()} className="docs-h">{s}</h2>
          <ul className="docs-cards">
            {GROUPS.filter((g) => g.section === s).map((g) => (
              <li key={g.slug}><a href={g.pages[0].route} data-docs-card={g.slug}>
                <IconLoader name={g.icon} size={24} className="docs-card-icon" />
                <span className="docs-card-title">{g.title}<IconLoader name="arrow-right" size={16} /></span>
                <span className="docs-card-line">{g.description}</span>
              </a></li>
            ))}
          </ul>
        </section>
      ))}
    </>
  )
}

export default function DocsPage() {
  const { pathname, hash } = useLocation()
  const navigate = useNavigate()
  const [menu, setMenu] = useState(false)
  const filter = useRef(null)
  const isHome = pathname.replace(/\/$/, '') === '/docs'
  const page = isHome ? null : pageAt(pathname)
  const group = groupOf(page)
  const blocks = useMemo(() => (page ? parse(page.body) : []), [page])
  const toc = useMemo(() => isHome
    ? [{ id: 'page-top', label: 'fxr', level: 2 }, ...SECTIONS.map(([s]) => ({ id: s.toLowerCase(), label: s, level: 2 }))]
    : page ? [{ id: 'page-top', label: page.title, level: 2 }, ...tocOf(blocks)] : [], [blocks, isHome, page])
  const markdown = page ? markdownOf(page) : ''

  const search = () => { if (innerWidth < 1024) setMenu(true); requestAnimationFrame(() => filter.current?.focus()) }
  useEffect(() => { document.title = page ? `${page.title} | fxr docs` : 'fxr docs'; setMenu(false) }, [pathname])
  /* a new page starts at its top, or at the heading its address names */
  useEffect(() => {
    const at = hash && document.getElementById(decodeURIComponent(hash.slice(1)))
    if (at) at.scrollIntoView()
    else scrollTo(0, 0)
  }, [pathname, hash])
  /* "/" and ⌘K filter the rail */
  useEffect(() => {
    const f = (e) => {
      const typing = e.target.closest?.('input, textarea, select, [contenteditable]')
      if (((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') || (e.key === '/' && !typing)) { e.preventDefault(); search() }
    }
    addEventListener('keydown', f)
    return () => removeEventListener('keydown', f)
  }, [])
  /* a click on a link on the site moves without a reload */
  const onClick = (e) => {
    const a = e.target.closest('a[href]')
    if (!a || a.origin !== location.origin || e.metaKey || e.ctrlKey || e.shiftKey || a.target || e.defaultPrevented) return
    if (!a.pathname.startsWith('/docs') || (a.pathname === location.pathname && a.hash)) return
    e.preventDefault()
    navigate(a.pathname + a.hash)
  }

  const sections = SECTIONS.map(([s]) => [s, GROUPS.find((g) => g.section === s)?.pages[0].route]).filter(([, h]) => h)
  return (
    <div className="docs min-h-screen bg-ground text-text" onClick={onClick} data-docs>
      <TopRail sections={sections} current={group?.section} onSearch={search} menuOpen={menu} onMenu={() => setMenu(!menu)} />
      <LeftRail groups={GROUPS} current={page} open={menu} onClose={() => setMenu(false)} filterRef={filter} />
      {(isHome || page) && <RightRail toc={toc} markdown={markdown} />}
      <div className="flex min-h-screen flex-col px-4 pt-18 md:px-8 lg:ml-66 lg:px-12 xl:mr-60">
        <main className={`mx-auto w-full flex-1 pb-16 ${isHome ? 'max-w-320' : 'max-w-190'}`}>
          {isHome ? <Home onSearch={search} /> : page ? <>
            <div className="pt-8"><PageHead page={page} group={group} /></div>
            <TocBar toc={toc} markdown={markdown} className="mt-6 xl:hidden" />
            <article className="docs-prose pt-6"><Blocks blocks={blocks} from={page.file} /></article>
            <PrevNext page={page} />
          </> : (
            <div className="docs-prose py-16"><h1 className="docs-display text-3xl">Not here</h1><p>No doc lives at this address. <a href="/docs">Back to the docs</a>.</p></div>
          )}
        </main>
      </div>
    </div>
  )
}
