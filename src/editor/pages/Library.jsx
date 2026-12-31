import { CatalogLibrary, CatalogFrame, MobileScreen, PhonePage } from '@kolkrabbi/kol-shell'
import { useEffect, useReducer, useState } from 'react'
import { downloadBlob, formatSize, pickImage } from '../home/engine.js'
import { GeneratorLibraryProvider, removeShipped, renameShipped, subscribeShipped, useGeneratorLibrary } from '../library/engine.js'
import { CHROMES, VIEWS, libraryList, loadTunerSeeds, loadTypeSamples } from '../library/files.js'
import LibraryFile from '../library/LibraryFile.jsx'
import { portableFile } from '../files/portable.js'
import { askPrompt } from '../ui/ask.js'
import { askConfirm } from '../ui/ask.js'
import { BrowserTopBar } from '@kolkrabbi/kol-shell'
import RailFile from '../home/RailFile.jsx'
import ModalSearchHost from '../search/ModalSearchHost.jsx'
import { getMediaClient } from '../shell/engine.js'
import { ModalEngineProvider } from '../shell/Windows.jsx'
import { SAMPLE_LINE } from '../app/sampleMedia.js'
import { IconFrame, MediaLibrary, Menu, useMobile } from '@kolkrabbi/kol-component'
import Table from '../layout/Table.jsx'
import { kindTile } from '../files/kindIcon.js'
import { isStarred, toggleStar, usePlaces } from '../files/places.js'

/* The Library (round 4, W10): the real Library page (apps/editor-hub pages/Library.jsx on kol-shell's CatalogPage) in
   kolbox's kit. "Library", "Everything the app ships with, by chrome.", the view strip EDITOR, LABS, RANDOMISER, MORPH
   (its tabs size to their text, plan 77 1.23; under 768 the strip scrolls sideways if they run over, plan 60 5.2);
   under it "All <Chrome>" with the filter (the Group chips and "N of M") and the search (name, group and category), the
   grid or the list. Home's file browser parts carry it: the top bar (its mark is RailSwitcher's since plan-2026-11-20 W1.1), the title row,
   the card and row with their real parts (the chrome's mark, date and size, download, cog, trash, the right-click
   Rename, Duplicate, Delete) and the FILE rail the cog opens. What it lists is library/files.js.
   A double click (the real card's click) opens the file's own page; its Open goes to the file's chrome.
   THE ADDRESS, the real `/library/<chrome>/<id>` with the path in the hash:
     #/library                  the list, on the tab last seen (Labs at first, as the real page)
     #/library/<chrome>         the list on that tab (a tab press writes it, replacing, so back never walks tabs)
     #/library/<chrome>/<id>    the file's own page (a preset's id, `square-circle`; a shipped editor or morph file's id
                                after its `ship:<chrome>:`)
   WHERE YOU WERE: the tab, the chips, the search, grid or list and the scroll are kept for the session (the real
   CatalogPage keeps its place on Back), so back from a file's page or from the chrome a file opened in lands on them.
   THE LIST is kol-shell's `CatalogLibrary` (kol-ds-ui plan-2026-12-09-fxr-forks-home 3.13): the head, the bar, the chips and the
   grid are KOL's; this file hands in the words, the files and the verbs. fxr's own drawing is in
   _local/retired/116-library-home-pages/. */
const kept = { tab: 'labs', groups: [], query: '', filters: false, view: 'grid', scroll: 0, fromList: false }
/* the session's tags, notes and covers of a shipped file (the engine keeps only renames and removals of those; the
   real hub holds all of these in its state) */
const extras = new Map()

const typing = (t) => t?.closest?.('input, textarea, [contenteditable]')

/* MEDIA (plan-2026-11-20 W4.2; its own page since 2026-11-28, the user: "why is library and media the same tab?" — the
   Library is what the app ships with, Media the image buckets): KOL's media browser (kol-ds-ui plan-2026-12-09-fxr-forks-home
   3.13) on the media client the host passed to the editor (or the sample library, which says so in one line). It
   reads; placing a picture is the editor's media window, on the same client. fxr's own browser is in
   _local/retired/116-library-home-pages/. */
const MEDIA = { value: 'media', label: 'MEDIA' }

function Screen() {
  const { addItem } = useGeneratorLibrary()
  const [, bump] = useReducer((n) => n + 1, 0)
  useEffect(() => subscribeShipped(bump), [])
  /* the type lab's samples (plan 68 3.1) load with the Library, then the Type tab fills */
  useEffect(() => { loadTypeSamples().then(bump) }, [])
  /* and the tuner's 24 rolls (plan 72 3.1), the Tuner tab */
  useEffect(() => { loadTunerSeeds().then(bump) }, [])

  /* the address */
  const [, , seg, raw] = window.location.hash.replace(/^#/, '').split('/')
  /* Media is its own page since 2026-11-28 (#/media); an old #/library/media lands there */
  useEffect(() => { if (seg === MEDIA.value) window.location.replace('#/media') }, [seg])
  const tab = CHROMES[seg] ? seg : kept.tab
  kept.tab = tab
  const slug = raw != null ? decodeURIComponent(raw) : null

  const [s, setS] = useState(() => ({ groups: kept.groups, query: kept.query, filters: kept.filters, view: kept.view }))
  const set = (patch) => setS((o) => ({ ...o, ...patch }))
  useEffect(() => { Object.assign(kept, { groups: s.groups, query: s.query, filters: s.filters, view: s.view }) }, [s])
  const [railId, setRailId] = useState(null)
  const [menu, setMenu] = useState(null)
  /* the Library's files act like Home's (plan 115 3.1): a click selects, Cmd and Shift add, the star keeps */
  const [sel, setSel] = useState(() => new Set())
  usePlaces()

  useEffect(() => {
    const on = (e) => {
      if (!(e.metaKey || e.ctrlKey) || e.key.toLowerCase() !== 'k' || typing(e.target)) return
      e.preventDefault()
      window.dispatchEvent(new CustomEvent('kolbox:search'))
    }
    window.addEventListener('keydown', on)
    return () => window.removeEventListener('keydown', on)
  }, [])

  const setTab = (t) => {
    kept.tab = t
    set({ groups: [], query: '' })
    kept.scroll = 0
    setRailId(null)
    window.history.replaceState(window.history.state, '', `#/library/${t}`)
    bump()
  }

  const all = (tab === MEDIA.value ? [] : libraryList(tab)).map((f) => {
    const x = extras.get(f.id) ?? {}
    return {
      ...f, ...x,
      /* ContentCard's and FileListRow's fields */
      thumb: x.cover ?? f.cover, modified: f.date, created: f.date, size: formatSize(f.bytes),
      mark: { icon: CHROMES[f.chrome].icon, label: CHROMES[f.chrome].label },
      kind: f.chrome,
      starred: isStarred(f.id),
    }
  })
  const groups = [...new Set(all.map((f) => f.group).filter(Boolean))]
  const q = s.query.trim().toLowerCase()
  const files = all.filter((f) => (!s.groups.length || s.groups.includes(f.group)) && (!q || [f.name, f.group, f.sub].some((v) => v?.toLowerCase().includes(q))))

  const page = (f) => { kept.fromList = true; window.location.hash = `#/library/${f.chrome}/${encodeURIComponent(f.slug)}` }
  const back = () => { if (kept.fromList) { kept.fromList = false; window.history.back() } else window.location.hash = `#/library/${tab}` }

  const putExtra = (id, patch) => { extras.set(id, { ...extras.get(id), ...patch }); bump() }
  const verbs = {
    rename: (f, name) => renameShipped(f.id, name),
    /* a copy is the user's: it lists on Home (the package's applyDuplicate: "a copy of a shipped file is the user's") */
    duplicate: (f) => addItem('preset', { ...f.spec(), name: `${f.name} copy`, thumb: f.thumb }),
    remove: async (f) => {
      const ok = await askConfirm({ title: `Delete “${f.name || 'Untitled'}”?`, action: 'Delete' })
      if (ok) removeShipped(f.id)
      return ok
    },
    /* the portable file Home's download writes and Open file… reads back (plan 77 1.4: a bare `.json` was "Not a KOL file") */
    download: async (f) => { const out = await portableFile({ ...f.spec(), name: f.name }, f.name); downloadBlob(out.blob, out.name) },
    cover: async (f) => { const src = await pickImage(); if (src) putExtra(f.id, { cover: src }) },
  }
  const askRename = async (f) => {
    const next = await askPrompt({ title: 'Rename:', value: f.name })
    if (next != null && next.trim() && next.trim() !== f.name) verbs.rename(f, next.trim())
  }
  const at = (x, y) => ({ getBoundingClientRect: () => new DOMRect(x, y, 0, 0), contains: () => false })
  const onMenu = (f, e) => setMenu({ file: f, anchor: at(e.clientX, e.clientY) })

  const railFile = all.find((f) => f.id === railId)
  const details = (f) => [
    { label: 'Date', value: new Date(f.date).toISOString().slice(0, 10) },
    { label: 'Size', value: f.size },
    { label: 'Screen', value: f.mark.label },
    ...f.details,
  ]

  const file = slug != null ? all.find((f) => f.slug === slug) : null
  const toggleGroup = (g) => set({ groups: s.groups.includes(g) ? s.groups.filter((x) => x !== g) : [...s.groups, g] })

  return (
    <CatalogFrame>
      <BrowserTopBar
        crumbs={['Library', ...(slug != null ? [file?.name ?? 'File not found'] : [])]}
      />
      {slug != null ? (
        <LibraryFile
          file={file}
          slug={slug}
          onBack={back}
          onOpen={() => file.open()}
          onDuplicate={() => verbs.duplicate(file)}
        />
      ) : (
        <CatalogLibrary
          title="Library"
          subtitle="Everything the app ships with, by chrome."
          tabs={VIEWS} tab={tab} onTab={setTab}
          label={`All ${CHROMES[tab].label}`}
          filters={s.filters} onFilters={(filters) => set({ filters })}
          query={s.query} onQuery={(query) => set({ query })}
          count={s.filters && `${files.length} of ${all.length}`}
          view={s.view} onView={(view) => { kept.scroll = 0; set({ view }) }}
          groups={{ label: 'Group', options: groups, selected: s.groups, onToggle: toggleGroup }}
          cards={files.map((f) => (f.kind ? { ...f, icon: <IconFrame {...kindTile(f.kind)} /> } : f))}
          cardProps={{ onOpen: page, onDownload: verbs.download, onStar: (x) => toggleStar(x.id), onSettings: (x) => setRailId(x.id), onRemove: verbs.remove, onMenu }}
          list={(v) => <Table rows={files} sort="modified" {...v} />}
          selected={sel} onSelect={setSel}
          scroll={kept.scroll} onScroll={(top) => { kept.scroll = top }}
        />
      )}
      {railFile && slug == null && (
        <RailFile
          key={railFile.id}
          file={{ ...railFile, details: details(railFile) }}
          onClose={() => setRailId(null)}
          onRename={(name) => verbs.rename(railFile, name)}
          onTags={(t) => putExtra(railFile.id, { tags: t })}
          onNote={(n) => putExtra(railFile.id, { note: n })}
          onCover={() => verbs.cover(railFile)}
          onDownload={() => verbs.download(railFile)}
          onDuplicate={() => verbs.duplicate(railFile)}
          onRemove={() => verbs.remove(railFile)}
        />
      )}
      <Menu
        aria-label="File"
        anchor={menu?.anchor}
        open={!!menu}
        onClose={() => setMenu(null)}
        onSelect={(row) => row.run?.()}
        groups={menu ? [[
          { label: 'Rename', icon: 'edit', run: () => askRename(menu.file) },
          /* the file's FILE rail, the cog's (plan 90 3.3: the cog left the rows and cards on a fine pointer) */
          { label: 'Settings', icon: 'settings-01', run: () => setRailId(menu.file.id) },
          { label: 'Duplicate', icon: 'copy', run: () => verbs.duplicate(menu.file) },
          { label: menu.file.starred ? 'Unstar' : 'Star', icon: 'star', run: () => toggleStar(menu.file.id) },
          { label: 'Delete', icon: 'trash', run: () => verbs.remove(menu.file) },
        ]] : []}
      />
      <ModalSearchHost mode="library" />
    </CatalogFrame>
  )
}

/* the Media page, #/media: the buckets, on its own (the Library keeps Editor, Labs, Randomiser and Morph). On mobile it is
   KOL's explorer under the large title, as Media the app draws it (review 2026-12-29 P48) */
export function Media() {
  const client = getMediaClient()
  const mobile = useMobile()
  if (mobile) return (
    <ModalEngineProvider>
      {/* the ground is kol-shell's MobileScreen (plan 125 1.3): the screen starts under the phone's status bar */}
      <MobileScreen data-screen="media">
        <PhonePage title="Media" wide>
          {client.sample && <p className="kol-ui-help text-oq-64">{SAMPLE_LINE}</p>}
          <MediaLibrary variant="explorer" titled={false} client={client} title="Media" bucketLevel />
        </PhonePage>
      </MobileScreen>
    </ModalEngineProvider>
  )
  return (
    <ModalEngineProvider>
    <CatalogFrame>
      <BrowserTopBar crumbs={['Media']} />
      <MediaLibrary variant="browse" client={client} title="Media" banner={client.sample ? SAMPLE_LINE : undefined} className="px-8 pt-3 pb-8 max-md:px-4" />
    </CatalogFrame>
    </ModalEngineProvider>
  )
}

export default function Library() {
  return (
    <GeneratorLibraryProvider>
      <Screen />
    </GeneratorLibraryProvider>
  )
}
