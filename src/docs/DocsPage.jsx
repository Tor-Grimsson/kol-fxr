/* fxr.kolkrabbi.io/docs (plan 84 3.1): the repo's docs (`docs/documentation/`, read as they stand, one glob, no copy)
 * through KOL's reader (@kolkrabbi/kol-workshop). The left rail lists the sections and their docs, the reader draws the
 * doc, the outline of the page is the reader's right rail. A doc's build notes (from its `## Build notes` heading on)
 * are the repo's, not the site's: the site shows how a feature is used (plan 84 4.1). Under 768 the sections fold
 * behind Contents and the outline is not drawn. */

import { useEffect, useMemo, useState } from 'react'
import { Link, Navigate, Route, Routes, useLocation, useParams } from 'react-router-dom'
import { DocFigure, DocumentationReader, ShellTocContext } from '@kolkrabbi/kol-workshop'
import { buildInventory } from '@kolkrabbi/kol-workshop/engine'
import './docs.css'

const raw = import.meta.glob('/docs/documentation/**/*.md', { eager: true, query: '?raw', import: 'default' })
/* the site's part of a doc: everything above its build notes */
export const usePart = (md) => md.split(/\n## Build notes\b/)[0]
const modules = Object.fromEntries(Object.entries(raw).map(([k, v]) => [k, usePart(v)]))
const inventory = buildInventory(modules)
/* the docs' pictures (each section's _assets), by file name, for the reader's `![[file|caption]]` */
const pictures = Object.fromEntries(Object.entries(import.meta.glob('/docs/documentation/**/_assets/*.{png,jpg,jpeg,webp,gif,svg}', { eager: true, query: '?url', import: 'default' })).map(([k, v]) => [k.split('/').pop(), v]))
const blocks = {
  media: (block, { key }) => block.items.every((m) => pictures[m.file.split('/').pop()]) ? (
    <div key={key} className="flex flex-col gap-4">
      {block.items.map((m) => <DocFigure key={m.file} caption={m.caption || null}><img src={pictures[m.file.split('/').pop()]} alt={m.caption || m.file} loading="lazy" className="block w-full" /></DocFigure>)}
    </div>
  ) : null,
}

/* the sections, in their folders' order, each led by its INDEX */
const folderOf = (doc) => doc.file.split('/').at(-2)
const SECTIONS = [...new Set(inventory.map(folderOf))].filter((f) => f !== 'documentation').sort().map((folder) => {
  const docs = inventory.filter((d) => folderOf(d) === folder)
  const index = docs.find((d) => /\/INDEX\.md$/.test(d.file))
  return { folder, title: index?.title ?? folder, index, docs: docs.filter((d) => d !== index).sort((a, b) => a.file.localeCompare(b.file)) }
})
const HOME = inventory.find((d) => d.file === 'docs/documentation/INDEX.md')
const docHref = (id) => `/docs/${id}`
const routes = { docsIndex: '/docs', components: '/docs', tagHref: () => '/docs', docFilePath: (id) => inventory.find((d) => d.id === id)?.file ?? id }

function Nav({ docId, onPick }) {
  return (
    <nav className="flex flex-col gap-4 p-4" data-docs-nav>
      {HOME && <Link to={docHref(HOME.id)} onClick={onPick} className={`text-sm ${docId === HOME.id ? 'text-text' : 'text-muted hover:text-text'}`}>{HOME.title}</Link>}
      {SECTIONS.map((s) => (
        <section key={s.folder} className="flex flex-col gap-1" data-docs-section={s.folder}>
          {s.index
            ? <Link to={docHref(s.index.id)} onClick={onPick} className="text-sm font-medium text-text">{s.title}</Link>
            : <span className="text-sm font-medium text-text">{s.title}</span>}
          {s.docs.map((d) => (
            <Link key={d.id} to={docHref(d.id)} onClick={onPick} data-docs-link={d.id}
              className={`pl-2 text-sm ${d.id === docId ? 'text-text' : 'text-muted hover:text-text'}`}>{d.title}</Link>
          ))}
        </section>
      ))}
    </nav>
  )
}

function Doc() {
  const { docId } = useParams()
  const [toc, setToc] = useState(null)
  const [open, setOpen] = useState(false)
  const { hash } = useLocation()
  /* a new doc starts at its top, or at the heading its link names */
  useEffect(() => {
    const el = document.getElementById('shell-scroll')
    const at = hash && document.getElementById(decodeURIComponent(hash.slice(1)))
    if (at) at.scrollIntoView()
    else if (el) el.scrollTop = 0
  }, [docId, hash])
  if (!inventory.some((d) => d.id === docId)) return <Navigate to={docHref(HOME?.id ?? inventory[0].id)} replace />
  return (
    <ShellTocContext.Provider value={setToc}>
      <div className="fixed inset-0 flex bg-ground text-text" data-docs>
        <aside className="hidden w-64 shrink-0 overflow-y-auto border-r border-border md:block">{<Nav docId={docId} />}</aside>
        <div className="flex min-w-0 flex-1 flex-col">
          <div className="flex items-center gap-3 border-b border-border px-4 py-2 md:hidden">
            <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open} className="min-h-11 text-sm text-text" data-docs-contents>Contents</button>
          </div>
          {open && <div className="min-h-0 flex-1 overflow-y-auto md:hidden"><Nav docId={docId} onPick={() => setOpen(false)} /></div>}
          <main id="shell-scroll" className={`min-h-0 flex-1 overflow-y-auto px-4 py-8 md:px-12 ${open ? 'hidden' : ''}`}>
            <DocumentationReader inventory={inventory} modules={modules} docHref={docHref} routes={routes} showFrontmatter={false} blocks={blocks} />
          </main>
        </div>
        {toc && <aside className="hidden w-60 shrink-0 overflow-y-auto border-l border-border p-4 lg:block" data-docs-outline>{toc}</aside>}
      </div>
    </ShellTocContext.Provider>
  )
}

export default function DocsPage() {
  const first = useMemo(() => docHref(HOME?.id ?? inventory[0].id), [])
  return (
    <Routes>
      <Route index element={<Navigate to={first} replace />} />
      <Route path=":docId" element={<Doc />} />
    </Routes>
  )
}
