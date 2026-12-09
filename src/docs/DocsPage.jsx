/* fxr.kolkrabbi.io/docs (plan 85): the repo's docs as a site of their own, on the reader taken from kol-atlas
 * (apps/website/src/site/pages/Docs.jsx, 2026-12-03) and drawn in fxr's type and colours. fxr owns it: it is the
 * prototype (his ruling 2026-12-03). The top rail, the left rail of every doc, the doc in a reading column, the right rail
 * of its headings. /docs is the front page: a title, a line, search, then a card per group under each section.
 * Links inside the docs move without a reload. Under the top rail the page is kol-shell's ReaderPage (left DocsRail, the
 * right rail and its bar under 1024 its own, the home `bare`); it scrolls its own column. fxr's page before it is in
 * `_local/retired/102-fxr-48-to-kol/src/docs/`. */
import { useEffect, useMemo, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { IconLoader } from '@kolkrabbi/kol-icons'
import { DocsRail, ReaderPage } from '@kolkrabbi/kol-shell'
import Blocks from './Blocks.jsx'
import { GROUPS, RAIL, SECTIONS, groupOf, pageAt, parse, tocOf } from './content.js'
import { Actions, SearchField, TopRail } from './Rails.jsx'
import './docs.css'

const markdownOf = (p) => `# ${p.title}\n\n${p.description ? p.description + '\n\n' : ''}${p.body.trim()}\n`

/* the breadcrumb over the title: Docs, the section, the group (linked unless this is its index), the page */
function Crumbs({ page, group }) {
  return (
    <nav aria-label="Breadcrumb" className="mb-3 flex flex-wrap items-center gap-1.5 text-sm text-oq-64">
      <a href="/docs" className="text-oq-64 no-underline hover:text-surface-on-primary">Docs</a><IconLoader name="chevron-right" size={12} />
      {group && <><span>{group.section}</span><IconLoader name="chevron-right" size={12} /></>}
      {group && !page.isIndex && <><a href={group.pages[0].route} className="text-oq-64 no-underline hover:text-surface-on-primary">{group.title}</a><IconLoader name="chevron-right" size={12} /></>}
      <span aria-current="page" className="text-surface-on-primary">{page.title}</span>
    </nav>
  )
}

/* DocsRail's sections: each section's groups, their pages by address */
const RAIL_SECTIONS = SECTIONS.map(([label]) => ({
  label,
  groups: GROUPS.filter((g) => g.section === label).map((g) => ({ slug: g.slug, title: g.title, icon: g.icon, pages: g.pages.map((p) => ({ href: p.route, title: p.title, description: p.description, isIndex: p.isIndex })) })),
}))

function Home({ onSearch }) {
  return (
    <>
      <section className="flex flex-col gap-5 py-12">
        <p className="m-0 font-mono text-[11px] tracking-wider text-oq-64 uppercase">Docs</p>
        <h1 id="page-top" className="docs-display m-0 text-5xl leading-none text-balance">fxr</h1>
        <p className="m-0 max-w-120 text-base text-oq-64">How fxr works and how to use it: the frame every screen shares, the Editor and its layers, and the apps beside it.</p>
        <SearchField onSearch={onSearch} className="w-full max-w-90" />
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
  const column = useRef(null)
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
    else if (column.current) column.current.scrollTop = 0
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
  const at = page ? RAIL.indexOf(page) : -1
  const foot = (p, label) => p && { label, title: p.title, href: p.route }
  const rail = { left: <DocsRail sections={RAIL_SECTIONS} current={page?.route} onPick={() => setMenu(false)} filterRef={filter} />, leftOpen: menu, onLeftClose: () => setMenu(false), scrollRef: column }
  return (
    <div className="docs flex h-dvh flex-col bg-surface-primary pt-18 text-surface-on-primary" onClick={onClick} data-docs>
      <TopRail sections={sections} current={group?.section} onSearch={search} menuOpen={menu} onMenu={() => setMenu(!menu)} onGo={navigate} />
      {isHome ? (
        <ReaderPage bare {...rail} toc={toc}>
          <main className="mx-auto w-full max-w-320 pb-16"><Home onSearch={search} /></main>
        </ReaderPage>
      ) : page ? (
        <ReaderPage {...rail} crumbs={<Crumbs page={page} group={group} />} title={page.title} lede={page.description || undefined}
          toc={toc} aside={<Actions markdown={markdown} />} prev={foot(RAIL[at - 1], 'Previous')} next={foot(RAIL[at + 1], 'Next')}>
          <div className="docs-prose"><Blocks blocks={blocks} from={page.file} /></div>
        </ReaderPage>
      ) : (
        <ReaderPage {...rail} title="Not here">
          <div className="docs-prose"><p>No doc lives at this address. <a href="/docs">Back to the docs</a>.</p></div>
        </ReaderPage>
      )}
    </div>
  )
}
