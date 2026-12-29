/* fxr's docs (plan 85), at /docs in the Chassis like its other pages (review 2026-12-29 P11): the switcher at the left on
 * a desk, the places bar on a phone, KOL's DocsArticle beside it, the text KOL's MarkdownBody. fxr keeps the docs and
 * their addresses (content.js). They open signed out too, where the only ways on are the docs and the landing. The page
 * they were on their own is in `_local/retired/140-docs-page-alone/`. */
import { useEffect, useMemo, useRef, useState } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import { Button, CommandOverlay, Menu, RailSwitcher, useMobile } from '@kolkrabbi/kol-component'
import { MarkdownBody } from '@kolkrabbi/kol-framework'
import { DocsArticle, DocsCards, DocsCopyPage, PhoneNav } from '@kolkrabbi/kol-shell'
import { PHONE_ITEMS, SPACES } from '../editor/nav/spaces.js'
import { signedOut } from '../landing/boot.js'
import { GROUPS, RAIL, SECTIONS, featureOf, groupOf, movedTo, pageAt, sourceOf } from './content.js'

const FRONT = '/docs'
const leave = (path) => { window.location.href = path === '/home' ? '/' : `/#${path}` }
const row = (p, label, icon) => ({ at: p.route, href: p.route, label, icon })
const folder = (g) => (g.pages.length === 1 ? row(g.pages[0], g.title, g.icon)
  : { at: `folder:${g.slug}`, label: g.title, icon: g.icon, pages: g.pages.map((p) => row(p, p.title, 'file-text')) })
const FRONT_ROW = { at: FRONT, href: FRONT, label: 'Front page', icon: 'home-01' }
/* a phone's rail draws one level of folders, so it takes the groups; a desk's, each section over its groups */
const PHONE_PAGES = [FRONT_ROW, ...GROUPS.map(folder)]
const PAGES = [FRONT_ROW, ...SECTIONS.map(([label]) => ({ at: `section:${label}`, label, pages: GROUPS.filter((g) => g.section === label).map(folder) }))]
const FOUND = RAIL.map((p) => ({ id: p.route, label: p.title, icon: groupOf(p).icon, group: groupOf(p).title, body: p.description, words: `${p.title} ${p.description}`.toLowerCase() }))

const DOCS = { value: FRONT, icon: 'book-open', label: 'Docs' }
const TILES = [...['/editor', '/home'].map((v) => SPACES.find((s) => s.value === v)), DOCS]
const FOOT = [{ value: '/settings', icon: 'nav-settings', label: 'Settings' }]
const go = (path) => (path === FRONT ? undefined : leave(path))

function Switcher() {
  const mark = useRef(null)
  const [open, setOpen] = useState(false)
  if (signedOut()) return <RailSwitcher markLabel="fxr" onMark={() => leave('/home')} items={[DOCS]} value={FRONT} />
  return (
    <>
      <RailSwitcher ref={mark} markOpen={open} onMark={() => setOpen((o) => !o)} items={TILES} foot={FOOT} value={FRONT} onSelect={(r) => go(r.value)} />
      <Menu aria-label="Main menu" anchor={mark} open={open} onClose={() => setOpen(false)} placement="right-start" onSelect={(r) => leave(r.value)}
        groups={[SPACES.map(({ value, icon, label }) => ({ value, icon, label })), FOOT]} />
    </>
  )
}

const places = () => (signedOut() ? [{ path: '/home', icon: 'home-01', label: 'Home' }, { path: FRONT, icon: DOCS.icon, label: DOCS.label }] : PHONE_ITEMS)

export default function DocsPage() {
  const phone = useMobile()
  const { pathname, hash, key } = useLocation()
  const navigate = useNavigate()
  const [find, setFind] = useState(false)
  const [query, setQuery] = useState('')
  const isFront = pathname.replace(/\/$/, '') === FRONT
  const page = isFront ? null : pageAt(pathname)
  const group = groupOf(page)
  const source = useMemo(() => (page ? sourceOf(page) : ''), [page])
  const moved = movedTo(pathname)
  useEffect(() => { document.title = page ? `${page.title} | fxr docs` : 'fxr docs' }, [page])
  /* a new page starts at its top, or at the heading its address names */
  useEffect(() => {
    const at = hash && document.getElementById(decodeURIComponent(hash.slice(1)))
    if (at) at.scrollIntoView({ block: 'start' }); else document.querySelector('[data-reader-text]')?.scrollTo(0, 0)
  }, [key, hash])
  /* "/" and ⌘K search the docs */
  useEffect(() => {
    const f = (e) => { if (((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') || (e.key === '/' && !e.target.closest?.('input, textarea, select, [contenteditable]'))) { e.preventDefault(); setFind(true) } }
    addEventListener('keydown', f)
    return () => removeEventListener('keydown', f)
  }, [])
  /* a click on a link on the site moves without a reload */
  const onClick = (e) => {
    const a = e.target.closest('a[href]')
    if (!a || a.origin !== location.origin || e.metaKey || e.ctrlKey || e.shiftKey || a.target || e.defaultPrevented) return
    if (!a.pathname.startsWith(FRONT) || (a.pathname === location.pathname && a.hash)) return
    e.preventDefault()
    navigate(a.pathname + a.hash)
  }
  if (moved) return <Navigate to={moved} replace />

  const title = isFront ? 'fxr' : page?.title ?? 'Not here'
  const crumbs = [{ label: 'fxr', onPress: () => leave('/home') }, isFront ? 'Docs' : { label: 'Docs', onPress: () => navigate(FRONT) },
    ...(group && !page.isIndex && group.pages.length > 1 ? [{ label: group.title, onPress: () => navigate(group.pages[0].route) }] : []), ...(isFront ? [] : [title])]
  const words = query.toLowerCase().split(/\s+/).filter(Boolean)
  const text = isFront ? SECTIONS.map(([label]) => (
    <section key={label}>
      <h2 id={label.toLowerCase()}>{label}</h2>
      <DocsCards items={GROUPS.filter((g) => g.section === label).map((g) => ({ href: g.pages[0].route, title: g.title, line: g.description, icon: g.icon }))} className="my-5" />
    </section>
  )) : <MarkdownBody key={pathname} variant="docs" source={page ? source : 'No doc lives at this address. [Back to the docs](/docs).'} featureOf={featureOf} />
  return (
    <div className="flex h-dvh bg-surface-primary text-surface-on-primary" onClick={onClick} data-docs>
      {!phone && <Switcher />}
      <div className="h-full min-w-0 flex-1">
        <DocsArticle current={isFront ? FRONT : page?.route} file="fxr" pages={phone ? PHONE_PAGES : PAGES} onNavigate={(href) => navigate(href)} phone={phone}
          foldersOpen="current" headingLevels={[2, 3]} title={title} crumbs={crumbs}
          lede={isFront ? 'How fxr works and how to use it: the frame every screen shares, the Editor and its layers, and the apps beside it.' : page?.description || undefined}
          actions={<>
            <Button variant="ghost" iconOnly="search" aria-label="Search the docs" onClick={() => setFind(true)} />
            {page && <DocsCopyPage markdown={`# ${page.title}\n\n${page.description ? page.description + '\n\n' : ''}${page.body.trim()}\n`} />}
          </>}>
          {text}
        </DocsArticle>
      </div>
      {phone && <PhoneNav items={places()} currentPath={FRONT} onNavigate={go} />}
      <CommandOverlay open={find} onClose={() => { setFind(false); setQuery('') }} aria-label="Search the docs" placeholder="Search the docs" query={query} onQueryChange={setQuery}
        suggestions={FOUND} results={FOUND.filter((r) => words.every((w) => r.words.includes(w)))} onSelect={(r) => navigate(r.id)} />
    </div>
  )
}
