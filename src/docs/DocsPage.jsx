/* fxr.kolkrabbi.io/docs (plan 85): the repo's docs as a site of their own, every part KOL's (kol-ds-ui
 * plan-2026-12-09-fxr-forks-home 3.9): kol-shell's DocsTopRail, DocsRail, ReaderPage, DocsHome and DocsCopyPage,
 * kol-component's Breadcrumb, the text kol-framework's MarkdownBody in the `docs` set. fxr keeps the docs and their
 * routes (content.js). /docs is the front page. Links inside the docs move without a reload. fxr's Blocks, Rails and
 * docs.css are in `_local/retired/114-docs-blocks/`. */
import { useEffect, useMemo, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { Breadcrumb } from '@kolkrabbi/kol-component'
import { MarkdownBody, headingId } from '@kolkrabbi/kol-framework'
import { DocsCopyPage, DocsHome, DocsRail, DocsTopRail, ReaderPage } from '@kolkrabbi/kol-shell'
import mark from '../assets/fxr-mark.svg?raw'
import { GROUPS, RAIL, SECTIONS, featureOf, groupOf, headsOf, pageAt, sourceOf } from './content.js'

const RAIL_SECTIONS = SECTIONS.map(([label]) => ({
  label,
  groups: GROUPS.filter((g) => g.section === label).map((g) => ({ slug: g.slug, title: g.title, icon: g.icon, pages: g.pages.map((p) => ({ href: p.route, title: p.title, description: p.description, isIndex: p.isIndex })) })),
}))
const HOME = SECTIONS.map(([s]) => ({ id: s.toLowerCase(), label: s, items: GROUPS.filter((g) => g.section === s).map((g) => ({ href: g.pages[0].route, title: g.title, line: g.description, icon: g.icon })) }))

export default function DocsPage() {
  const { pathname, hash } = useLocation()
  const navigate = useNavigate()
  const [menu, setMenu] = useState(false)
  const filter = useRef(null), column = useRef(null)
  const isHome = pathname.replace(/\/$/, '') === '/docs'
  const page = isHome ? null : pageAt(pathname)
  const group = groupOf(page)
  const source = useMemo(() => (page ? sourceOf(page) : ''), [page])
  const toc = isHome ? [{ id: 'page-top', label: 'fxr', level: 2 }, ...HOME.map((s) => ({ id: s.id, label: s.label, level: 2 }))]
    : page ? [{ id: 'page-top', label: page.title, level: 2 }, ...headsOf(source, headingId)] : []
  const search = () => { if (innerWidth < 1024) setMenu(true); requestAnimationFrame(() => filter.current?.focus()) }
  useEffect(() => { document.title = page ? `${page.title} | fxr docs` : 'fxr docs'; setMenu(false) }, [pathname])
  /* a new page starts at its top, or at the heading its address names */
  useEffect(() => {
    const at = hash && document.getElementById(decodeURIComponent(hash.slice(1)))
    if (at) at.scrollIntoView(); else if (column.current) column.current.scrollTop = 0
  }, [pathname, hash])
  /* "/" and ⌘K filter the rail */
  useEffect(() => {
    const f = (e) => { if (((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') || (e.key === '/' && !e.target.closest?.('input, textarea, select, [contenteditable]'))) { e.preventDefault(); search() } }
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
  const crumbs = page && [{ label: 'Docs', onPress: () => navigate('/docs') }, ...(group ? [{ label: group.section }] : []),
    ...(group && !page.isIndex ? [{ label: group.title, onPress: () => navigate(group.pages[0].route) }] : []), { label: page.title }]
  const rail = { left: <DocsRail sections={RAIL_SECTIONS} current={page?.route} onPick={() => setMenu(false)} filterRef={filter} />, leftOpen: menu, onLeftClose: () => setMenu(false), scrollRef: column }
  return (
    <div className="flex h-dvh flex-col bg-surface-primary pt-18 text-surface-on-primary" onClick={onClick} data-docs>
      <DocsTopRail markSvg={mark} name="fxr" sections={sections} current={group?.section} onSearch={search} menuOpen={menu} onMenu={() => setMenu(!menu)} onGo={navigate} back={{ label: 'Open fxr', href: '/' }} />
      {isHome ? (
        <ReaderPage bare {...rail} toc={toc}>
          <main className="mx-auto w-full max-w-320 pb-16"><DocsHome title="fxr" onSearch={search} sections={HOME}
            line="How fxr works and how to use it: the frame every screen shares, the Editor and its layers, and the apps beside it." /></main>
        </ReaderPage>
      ) : page ? (
        <ReaderPage {...rail} crumbs={<Breadcrumb items={crumbs} className="mb-3" />} title={page.title} lede={page.description || undefined}
          toc={toc} aside={<DocsCopyPage markdown={`# ${page.title}\n\n${page.description ? page.description + '\n\n' : ''}${page.body.trim()}\n`} />}
          prev={foot(RAIL[at - 1], 'Previous')} next={foot(RAIL[at + 1], 'Next')}>
          <MarkdownBody variant="docs" source={source} featureOf={featureOf} />
        </ReaderPage>
      ) : (
        <ReaderPage {...rail} title="Not here" source="No doc lives at this address. [Back to the docs](/docs)." />
      )}
    </div>
  )
}
