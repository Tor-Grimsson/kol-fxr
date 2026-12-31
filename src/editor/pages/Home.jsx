import { BrowserTopBar, ChassisHome, CatalogFrame, CatalogSearch, useThemeAction } from '@kolkrabbi/kol-shell'
import { createSearch, dateFilter } from '@kolkrabbi/kol-search'
import { useEffect, useMemo, useRef, useState } from 'react'
import { KIND_ICON, kindIcon, kindTile } from '../files/kindIcon.js'
import { FRAME_MODEL, GeneratorLibraryProvider, LAYER_MODEL, downloadBlob, formatSize, getAppSettings, pickImage, useGeneratorLibrary } from '../home/engine.js'
import Icon from '../ui/Icon.jsx'
import { IconIdentity } from '@kolkrabbi/kol-identity'
import { askPrompt } from '../ui/ask.js'
import { askConfirm } from '../ui/ask.js'
import RailFile from '../home/RailFile.jsx'
import ModalSearchHost from '../search/ModalSearchHost.jsx'
import { openSettings, signIn } from '../app/SettingsHost.jsx'
import { SPACES } from '../nav/spaces.js'
import ScreenHome from '../mobile/screens/ScreenHome.jsx'
import { openLanding } from '../../landing/boot.js'
import { childFolders, createFolder, DRAFTS, expiredTrash, folderOf, forget, isStarred, listFolders, moveFile, moveFolder, pathOf, placeOf, purgeFolder, removeFolder, renameFolder, restoreFile, restoreFolder, setFolderColor, starredIds, toggleStar, trashedAt, trashedFolders, trashFile, usePlaces } from '../files/places.js'
import { pickFolder, pickPortable, portableFile, readGlyphsPackageFiles, readPortable } from '../files/portable.js'
import { sessionUser, signOut } from '../files/account.js'
import { useSampleFiles } from '../home/samples.js'
import { openFile, whenStored } from '../files/openFile.js'
import { downloadForMonitor } from '../files/PatchHost.jsx'
import { takeCreate } from '../tabs/tabs.js'
import { Button, ContentCard, HomeRail, IconFrame, Menu, TabsRow, Toggle, Tooltip, useMobile, useSearch, ButtonBase, WindowNew } from '@kolkrabbi/kol-component'
import { GROUPS, KINDS, aspectFor, readMine, saveMine } from '../home/newSizes.js'
import Table from '../layout/Table.jsx'
import { useLiveCovers } from '../home/liveCovers.js'
import { PopoverSolid } from '../ui/PopoverPaint.jsx'
import { colord } from 'colord'

/* the files' drag type: a rail row with `onDrop` takes it, lit while it is over the row */
const FILES_TYPE = 'application/x-kolbox-files'
/* the recent searches, newest first, five kept in this browser (none when storage is blocked) */
const SEARCHES = 'kol.editor.home.searches'
const readSearches = () => { try { return JSON.parse(localStorage.getItem(SEARCHES)) ?? [] } catch { return [] } }
const writeSearches = (next) => { try { localStorage.setItem(SEARCHES, JSON.stringify(next)) } catch { /* storage blocked: not kept */ } }
/* Home's search address (ticket OneSearch): Home's address is the plain one, so the search is its query (`/?q=…`) */
const readAddress = () => (window.location.hash ? '' : window.location.search.replace(/^\?/, ''))
const writeAddress = (text, { replace } = {}) => window.history[replace ? 'replaceState' : 'pushState'](window.history.state, '', `${window.location.pathname}${text ? `?${text}` : ''}`)
const iso = (t) => (t ? new Date(t).toISOString() : undefined)
const rtf = new Intl.RelativeTimeFormat(undefined, { numeric: 'auto' })
const STEPS = [[60, 'second'], [60, 'minute'], [24, 'hour'], [7, 'day'], [4.35, 'week'], [12, 'month'], [Infinity, 'year']]
const ago = (t) => {
  let v = (t - Date.now()) / 1000
  for (const [n, unit] of STEPS) { if (Math.abs(v) < n) return rtf.format(Math.round(v), unit); v /= n }
}
/* fxr's mark in Home's head (16 in the trigger, 24 in the menu head) */
const MARK = (size) => <IconIdentity name="fxr" size={size} className="kol-icon-hairline shrink-0" />

/* Home (round 3 plan 5.1): HomeRail beside the file browser, grid or list, on the engine's own file library (the
   Files window's). Recents lists every live file; Drafts, the folders, Starred and Trash are files/places.js (C8 and
   T3.1 below).
   Opening a file goes to the screen that made it (files/openFile.js): Labs, the Randomiser and Morph files by the
   package's `?open=` intent, which the screen loads on mount, a document, a type project or a tuned form by its
   address; an Editor file in the Editor (round 4, W9; plan 77 1.2).
   Round 4, W13, the real Home's verbs (editor-hub AppLayout `home`, on the library's own calls): each card and row
   has the cog (the FILE rail, home/RailFile.jsx), the trash ("Delete “…”?", Delete), the cover's download (the stored
   file as one portable `<name>.kol.json`, files/portable.js) and the right-click menu (Rename, Duplicate, Delete); the card shows its date, size and the
   chrome's mark. Rename, Duplicate, Delete and the cover are the library's renameItem, duplicateItem, removeItem and
   setThumb, so they outlive a reload. Tags and the note are the file's own (`tags`, `note`, kept by the preset
   validator since plan 77 1.3, written by updateItem), so they outlive a reload and travel with the file; the Tags
   filter and its count read them.
   Round 4, W12, the way out: the KOL mark before the breadcrumb opens the one menu (MenuMain with appRows: Home, the
   Screens, Settings…, the one Settings through app/SettingsHost.jsx).
   C8 (plan-2026-11-19-kolbox-whats-left, W30.3 and 30.4): Drafts and the account's folders are real (files/places.js):
   Drafts lists the files that live there, a folder its own; the rail's Folders group makes one; a file moves by its
   menu's Move to; Create makes the new file in the folder on screen, or opens a portable file (files/portable.js) into
   it; a cover's download is that portable file. The account chip sits at the rail's foot with its menu; signed out it
   says so and offers Sign in, whose window explains the account is not connected in this build.
   T3.1: the places the local library can hold are live, as Figma's file browser has them: Delete moves a file to Trash
   (no confirm, it comes back), Trash lists it with Restore and Permanently delete; the star on a card, a row and a
   folder's top bar, and the rail's Starred group; All folders lists the folders; a folder's title menu holds Rename and
   Delete.
   W3.1 (plan-2026-11-20, his ruling: "we wont have community resources share or notifications. admin and adjust just
   sounds like settings"): Community, Resources, Admin and the bell are off; Settings is RailSwitcher's foot, and so is
   the mark (W1.1). Their code is in _tmp/2026-11-20-w3-w4/retired-home-rows.jsx. Share (the address to the clipboard)
   and View options (the grid or list, sort and type) came back on the top bar.
   W3.2, several files at once, as Figma's file browser: a press selects one, ⇧ press a range from the last pressed, ⌘
   press adds or takes one away, a drag over the empty ground selects what it crosses, a press on the ground clears.
   The menu's Move to, Duplicate, Delete, Star and, in Trash, Restore act on the whole selection; Delete and Backspace
   move it to Trash. A file or the selection drags onto a folder in the rail (Drafts, the account's folders, Trash) or
   onto a folder card in All folders, the folder lit while it is over it.
   THE PAGE is kol-shell's `ChassisHome` (kol-ds-ui plan-2026-12-09-fxr-forks-home 3.13): the head, the listing and the
   selection's press, range, band, drag and keys are KOL's; this file holds the selection and hands in the places, the
   files and the verbs. fxr's own drawing is in _local/retired/116-library-home-pages/. */

const SORTS = [{ value: 'modified', label: 'Last modified' }, { value: 'created', label: 'Created' }, { value: 'name', label: 'Name' }]
const BY = {
  modified: (a, b) => b.modified - a.modified,
  created: (a, b) => b.created - a.created,
  name: (a, b) => a.name.localeCompare(b.name),
  trashed: (a, b) => b.trashed - a.trashed,
}
/* Trash's own order first (plan 94 1.4, Figma's "Date trashed") */
const TRASH_SORTS = [{ value: 'trashed', label: 'Date trashed' }, ...SORTS]
/* a file's type is the chrome it was saved from (the spec's `mode`, editor when older files carry none) */
const TYPE_LABEL = { editor: 'Editor', labs: 'Labs', morph: 'Labs', randomiser: 'Labs', monitor: 'Monitor', write: 'Write', type: 'Type', tune: 'Generate', deck: 'Deck', fx: 'FX', lyr: 'LYR' }
/* DESIGNS AND MOTION (2026-11-28, the user: "editor files are figma files while labs files are mostly if not
   predominatly motion files"): two places of their own; a design is an Editor file, motion is what Labs, Morph and the
   Randomiser make. Each card still opens in the screen that made it. */
const MOTION = new Set(['labs', 'morph', 'randomiser'])
const kindOf = (t) => (MOTION.has(t) ? 'labs' : t)
/* a kind's own address (#/home?place=lyr, and the Filetypes and User rows' old ones) is Recents with its Type filter set
   (review 2026-12-29 P30) */
const TYPE_AT = { designs: 'editor', motion: 'labs', patches: 'monitor', documents: 'write', type: 'type', decks: 'deck', fx: 'fx', lyr: 'lyr', filetypes: 'all', user: 'all' }
/* places that are views over the files, not folders a file lives in */
const VIEWS = ['recents', 'folders', 'trash']

/* a file opens in the screen that made it (files/openFile.js, plan 77 1.2) */
const open = openFile

function Screen() {
  const { library, addItem, updateItem, renameItem, duplicateItem, removeItem, setThumb } = useGeneratorLibrary()
  /* a library with no files of its own gets the sample files, once (home/samples.js) */
  useSampleFiles()
  usePlaces()
  /* a file 30 days in the Trash is deleted for good when Home opens (plan 115 2.2) */
  useEffect(() => { expiredTrash().forEach((id) => { removeItem('preset', id); forget(id) }) }, [removeItem])
  const [createOpen, setCreateOpen] = useState(false)
  /* plan 116 2.3: the New window (KOL's WindowNew), its kind and the user's own sizes */
  const [newKind, setNewKind] = useState(null)
  const [mine, setMine] = useState(readMine)
  const [adjustOpen, setAdjustOpen] = useState(false)
  const adjustRef = useRef(null)
  const createRef = useRef(null)
  const [, setTick] = useState(0)
  /* where the screen has been (plan 93 2.2, Figma's back and forward arrows): the places gone to, in order, and which
     of them is on screen; going somewhere new drops what lay ahead. Figma in a browser has no arrows of its own
     (his pictures 14 to 17); the arrows are the app's (pictures 08 and 09) */
  /* #/home?place=<id> opens on that place (plan 113 1.5: #/tune lands on LYR), a folder too (plan 115 4.1: a file's place
     line in the left rail links here) */
  const askedPlace = () => {
    const asked = new URLSearchParams(window.location.hash.split('?')[1] ?? '').get('place')
    if (asked && Object.hasOwn(TYPE_AT, asked)) return { id: 'recents', type: TYPE_AT[asked] }
    return listFolders().some((d) => d.id === asked) ? { id: asked } : null
  }
  const [trail, setTrail] = useState(() => ({ list: [askedPlace()?.id ?? 'recents'], at: 0 }))
  const place = trail.list[trail.at]
  const setPlace = (id) => setTrail((t) => (t.list[t.at] === id ? t : { list: [...t.list.slice(0, t.at + 1), id], at: t.at + 1 }))
  const step = (d) => setTrail((t) => ({ ...t, at: Math.min(t.list.length - 1, Math.max(0, t.at + d)) }))
  /* the same address while Home is already up */
  useEffect(() => {
    const on = () => { const to = askedPlace(); if (to) { setPlace(to.id); if (to.type) setType(to.type) } }
    window.addEventListener('hashchange', on)
    return () => window.removeEventListener('hashchange', on)
  }, []) // eslint-disable-line react-hooks/exhaustive-deps
  const [view, setView] = useState('list')
  const [sort, setSort] = useState('modified')
  /* Trash keeps its own order and its own tab (plan 94 1.4): files or folders */
  const [trashSort, setTrashSort] = useState('trashed')
  const [trashTab, setTrashTab] = useState('files')
  const [type, setType] = useState(() => askedPlace()?.type ?? 'all')
  const [tagFilter, setTagFilter] = useState('all')
  const [railId, setRailId] = useState(null)
  const [menu, setMenu] = useState(null)
  const [railHidden, setRailHidden] = useState(false)
  const phone = useMobile()
  /* the folder's colour picker, opened from the title row's glyph (plan 77 2.3) */
  const glyphRef = useRef(null)
  const [inkOpen, setInkOpen] = useState(false)

  /* the tabs' + (plan 77 10.2) opens Create, on arrival or while Home is up */
  useEffect(() => {
    const on = () => { if (takeCreate()) setCreateOpen(true) }
    on()
    window.addEventListener('fxr:create', on)
    return () => window.removeEventListener('fxr:create', on)
  }, [])
  /* Home has no top rail, so it sends the search event on ⌘K itself, as TopRail does on the other screens */
  useEffect(() => {
    const on = (e) => {
      if (!(e.metaKey || e.ctrlKey) || e.key.toLowerCase() !== 'k' || e.target.closest?.('input, textarea, [contenteditable]')) return
      e.preventDefault()
      window.dispatchEvent(new CustomEvent('kolbox:search'))
    }
    window.addEventListener('keydown', on)
    return () => window.removeEventListener('keydown', on)
  }, [])
  /* ⇧\ hides and shows the rail, the real shell's rail key (round 4, the shell's hide rail), never while typing */
  useEffect(() => {
    const on = (e) => {
      if (e.code !== 'Backslash' || !e.shiftKey || e.metaKey || e.ctrlKey || e.altKey || e.target.closest?.('input, textarea, [contenteditable]')) return
      e.preventDefault()
      setRailHidden((v) => !v)
    }
    window.addEventListener('keydown', on)
    return () => window.removeEventListener('keydown', on)
  }, [])
  /* Back and Forward over a search (ticket OneSearch): the address changed under Home, so it reads it again */
  useEffect(() => {
    const on = () => setTick((n) => n + 1)
    window.addEventListener('popstate', on)
    return () => window.removeEventListener('popstate', on)
  }, [])
  /* the account row reads the shell's sign-in, again when it changes */
  useEffect(() => {
    const on = () => setTick((n) => n + 1)
    window.addEventListener('kolbox:account', on)
    return () => window.removeEventListener('kolbox:account', on)
  }, [])

  /* a kept rule set (mode 'rules', plan 113 3.2) is Generate's starting point, not a file */
  const stored = useMemo(() => (library.preset ?? []).filter((p) => !p.shipped && p.mode !== 'rules'), [library])
  const liveCovers = useLiveCovers(stored)
  const all = stored.map((p) => {
    const type = p.mode ?? 'editor'
    return {
      id: p.id,
      name: p.name || 'Untitled',
      type,
      thumb: p.thumb,
      coverSvg: p.coverSvg ?? liveCovers[p.id],
      modified: p.updatedAt ?? p.savedAt,
      created: p.savedAt,
      /* the real hub's: the stored file's JSON length, as formatSize prints it */
      size: formatSize(new Blob([JSON.stringify(p)]).size),
      mark: { icon: kindIcon(type), label: TYPE_LABEL[type] ?? type },
      /* the row's and card's glyph is its kind's (the rail's place icon), not one file icon for every kind */
      icon: kindIcon(type),
      /* its kind, for the colour tile the row, card and search row draw (plan 90 3.8) */
      kind: type,
      tags: p.tags ?? [],
      note: p.note ?? '',
      starred: isStarred(p.id),
      trashed: trashedAt(p.id),
    }
  })
  const live = all.filter((f) => !f.trashed)
  /* a randomiser or morph file filters as Labs (plan 115 2.3) */
  const types = [...new Set([...all.map((f) => kindOf(f.type)), ...(type === 'all' ? [] : [type])])]
  const tags = [...new Set(all.flatMap((f) => f.tags))]
  /* the folders in one place as cards (All folders: the top ones; a folder's page: the ones inside it, plan 125 3.4):
     last modified is their newest file's */
  const folderCards = (parent = null) => childFolders(parent).map((d) => {
    const inside = live.filter((f) => placeOf(f.id) === d.id)
    /* the three newest files in it are its covers (plan 94 1.2) */
    const covers = [...inside].sort(BY.modified).slice(0, 3).map((f) => (f.coverSvg ? `data:image/svg+xml;charset=utf-8,${encodeURIComponent(f.coverSvg)}` : f.thumb)).filter(Boolean)
    return { id: d.id, name: d.name, icon: 'folder-solid', iconColor: d.color, folder: true, starred: isStarred(d.id), created: d.created, modified: Math.max(d.created ?? 0, ...inside.map((f) => f.modified ?? 0)), covers }
  })
  const inTrashFolders = place === 'trash' && trashTab === 'folders'
  const trashFolderCards = () => trashedFolders().map((d) => ({ id: d.id, name: d.name, icon: 'folder-solid', iconColor: d.color, folder: true, trashedFolder: true, trashed: d.trashed, created: d.created, modified: d.trashed }))
  /* where the screen is: Recents holds every live file, Drafts and a folder the files that live there, Trash the
     trashed ones, All folders the folders */
  /* a folder of the account lists its own folders too, first, then its files (Figma's, his picture 17) */
  const nests = !VIEWS.includes(place) && place !== DRAFTS.id
  const pool = place === 'folders' ? folderCards() : inTrashFolders ? trashFolderCards() : place === 'trash' ? all.filter((f) => f.trashed)
    : [...(nests ? folderCards(place) : []), ...live.filter((f) => place === 'recents' || placeOf(f.id) === place)]
  /* the Type filter's Folder shows the folders alone; a file kind hides them */
  const files = pool
    .filter((f) => (f.folder ? !nests || type === 'all' || type === 'folder' : type !== 'folder' && (type === 'all' || kindOf(f.type) === type) && (tagFilter === 'all' || f.tags.includes(tagFilter))))
    .sort(BY[place === 'trash' ? trashSort : sort])
    .sort((a, b) => (nests ? !!b.folder - !!a.folder : 0))

  /* CREATE BY KIND (plan 61 W3, Figma's create row): a new, empty file of each kind in the library, in the folder on
     screen, then opened in its own screen */
  const make = async (spec, hash) => {
    const id = addItem('preset', spec)
    if (id) { moveFile(id, here); await whenStored(id); open(id, spec.mode, hash) }
  }
  const aspectOf = () => { const aspect = getAppSettings().defaultAspect; return aspect && aspect !== 'custom' ? { aspect } : {} }
  /* a design: marked in today's models, so it opens as an empty page (C1); unmarked, the editor read it as an old file and gave it a frame */
  const create = () => make({ mode: 'editor', layers: [], frameModel: FRAME_MODEL, layerModel: LAYER_MODEL, ...aspectOf() })
  /* motion: an empty Labs file, opened in Labs (`?open=`), so Labs' Save writes it */
  const createMotion = () => make({ mode: 'labs', layers: [], intent: 'whole', palette: null, ...aspectOf() }, '#/labs')
  /* a document: an empty Text file in the writer, as #/write and the library rail's plus make (plan 77 1.20; it was
     Markdown here alone); its Format menu changes it */
  const createDocument = () => make({ mode: 'write', intent: 'whole', aspect: '1:1', palette: null, layers: [], write: { ext: 'html', source: '', title: 'Untitled' } })
  /* a type project: the lab's new project, its cover drawn with its own letters (typelab/typeFiles.js, loaded here) */
  const createType = async () => {
    const [{ newProject }, { fileSpec }] = await Promise.all([import('../../typelab/project.js'), import('../../typelab/typeFiles.js')])
    make(fileSpec(newProject(`Untitled ${stored.filter((p) => p.mode === 'type').length + 1}`, { blank: true })))
  }
  /* an FX file (plan 110 1.1): the torus knot through Floyd-Steinberg, its cover drawn on its first save (fx/fxFiles.js) */
  const createFx = async () => {
    const { fileSpec, newFx } = await import('../../fx/fxFiles.js')
    make(fileSpec(newFx(`Untitled ${stored.filter((p) => p.mode === 'fx').length + 1}`)))
  }
  /* an LYR file (plan 113 1.1): one frame, opened locked in the Editor (lyr/lyr.js). Plan 116 2.1, his word: "it
     shouldnt ask for a size": it opens at the newest LYR file's size, 1080 × 1080 the first time; File › Document size
     changes it */
  const createLyr = async (size) => {
    const { lyrSpec } = await import('../../lyr/lyr.js')
    const last = stored.filter((p) => p.mode === 'lyr' && p.lyr?.w && !trashedAt(p.id)).sort((a, b) => (b.savedAt ?? 0) - (a.savedAt ?? 0))[0]?.lyr
    make({ ...lyrSpec(size?.w ? size : last ?? { w: 1080, h: 1080 }), name: `Untitled ${stored.filter((p) => p.mode === 'lyr').length + 1}` })
  }
  /* plan 116 2.3: what the New window's Create makes, by kind; Design and LYR are one frame at the size, Labs the
     aspect nearest it */
  const createSized = async ({ kind, w, h, transparent }) => {
    setNewKind(null)
    const { lyrSpec, frameLayer } = await import('../../lyr/lyr.js')
    const fill = transparent ? null : '#ffffff'
    if (kind === 'lyr') return createLyrAt({ w, h }, fill, lyrSpec)
    if (kind === 'labs') return make({ mode: 'labs', layers: [], intent: 'whole', palette: null, aspect: aspectFor(w, h) }, '#/labs')
    make({ mode: 'editor', layers: [frameLayer(w, h, undefined, fill)], frameModel: FRAME_MODEL, layerModel: LAYER_MODEL, aspect: 'custom' })
  }
  const createLyrAt = (size, fill, lyrSpec) => make({ ...lyrSpec(size, { fill }), name: `Untitled ${stored.filter((p) => p.mode === 'lyr').length + 1}` })
  /* ⌘N opens the New window on Home, in the Mac app (a browser tab keeps ⌘N for its own new window, so the plus is
     the door there); not while a field is typed in or another window is open */
  useEffect(() => {
    const onKey = (e) => {
      if (!e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.key.toLowerCase() !== 'n') return
      if (e.target?.closest?.('input, textarea, [contenteditable="true"]') || document.querySelector('[role="dialog"]')) return
      e.preventDefault(); setNewKind((k) => k ?? 'editor')
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])
  /* a deck: one blank slide, its cover that slide (deck/deckFiles.js, loaded here) */
  const createDeck = async () => {
    const { fileSpec, newDeck } = await import('../../deck/deckFiles.js')
    make(fileSpec(newDeck(`Untitled ${stored.filter((p) => p.mode === 'deck').length + 1}`)))
  }
  /* the folder a new file lands in: the one on screen, Drafts from Recents */
  const here = place === 'recents' ? DRAFTS.id : place
  /* Open file…: a portable file from disk, a new file in the folder on screen, then opened */
  const openPortable = async () => {
    const file = await pickPortable(true)
    if (!file) return
    try {
      const spec = await readPortable(file)
      const id = addItem('preset', spec)
      if (id) { moveFile(id, here); await whenStored(id); open(id, spec.mode) }
    } catch (e) { askConfirm({ title: e.message, action: 'OK', cancel: null }) }
  }
  /* a Glyphs package folder (plan 68 3.2), the lab's own row: a type project, as Open file makes one of a .glyphs file */
  const openPackage = async () => {
    const files = await pickFolder()
    if (!files) return
    try {
      const spec = await readGlyphsPackageFiles(files)
      const id = addItem('preset', spec)
      if (id) { moveFile(id, here); await whenStored(id); open(id, spec.mode) }
    } catch (e) { askConfirm({ title: e.message, action: 'OK', cancel: null }) }
  }
  const newFolder = async () => {
    const n = (await askPrompt({ title: 'New folder', value: '', placeholder: 'Folder name', action: 'Create' }))?.trim()
    /* made in the folder on screen; anywhere else, at the top */
    const id = n && createFolder(n, folder?.id)
    if (id) setPlace(id)
    return id
  }

  /* the verbs, each the library's own call (the real AppLayout `home` handlers, with the stored file in place of its
     session copy); the prompts and the confirm in the real words */
  /* a tag or the note is written into the stored file (plan 77 1.3) */
  const putExtra = (id, patch) => { const p = stored.find((x) => x.id === id); if (p) updateItem('preset', id, { ...p, ...patch }) }
  const verbs = {
    rename: (f, name) => renameItem('preset', f.id, name),
    duplicate: (f) => {
      const id = duplicateItem('preset', f.id)
      if (id) moveFile(id, placeOf(f.id))
    },
    /* Delete moves the file to Trash, as Figma's Move to trash: no confirm, Restore brings it back */
    remove: async (f) => { trashFile(f.id); return true },
    restore: (f) => restoreFile(f.id),
    purge: async (f) => {
      const ok = await askConfirm({ title: `Permanently delete “${f.name || 'Untitled'}”?`, action: 'Delete' })
      if (ok) { removeItem('preset', f.id); forget(f.id) }
      return ok
    },
    star: (f) => toggleStar(f.id),
    /* the stored file as one portable file (files/portable.js), which Open file… reads back */
    download: async (f) => {
      const p = stored.find((x) => x.id === f.id)
      if (p) { const out = await portableFile(p, f.name); downloadBlob(out.blob, out.name) }
    },
    /* patches as the one file Monitor's Import reads (files/portable.js monitorFile) */
    toMonitor: (list) => downloadForMonitor(stored.filter((p) => list.some((f) => f.id === p.id))),
    cover: async (f) => { const src = await pickImage(); if (src) setThumb('preset', f.id, src) },
  }
  const askRename = async (f) => {
    const next = await askPrompt({ title: 'Rename:', value: f.name })
    if (next != null && next.trim() && next.trim() !== f.name) verbs.rename(f, next.trim())
  }

  /* the right-click menu, at the pointer: a point for an anchor */
  const at = (x, y) => ({ getBoundingClientRect: () => new DOMRect(x, y, 0, 0), contains: () => false })
  /* SEVERAL FILES (W3.2): the selection; KOL's ChassisHome draws it (the press, the range, the band, the drag, the keys) */
  const [sel, setSel] = useState(() => new Set())
  useEffect(() => { setSel(new Set()) }, [place])
  /* the files a verb acts on: the selection when the pressed file is in it, else that file alone */
  const targetsOf = (f) => (sel.has(f.id) ? files.filter((x) => sel.has(x.id)) : [f])
  /* a folder in the list moves into the folder it is dropped on (Drafts: back to the top) and goes to Trash with what is
     in it; a file as before */
  const isFolder = (id) => listFolders().some((d) => d.id === id && !d.builtIn)
  const moveAll = (list, to) => { list.forEach((id) => (isFolder(id) ? moveFolder(id, to) : isFolder(to) || to === DRAFTS.id ? moveFile(id, to) : null)); setSel(new Set()) }
  const trashAll = (list) => { list.forEach((id) => (isFolder(id) ? removeFolder(id) : trashFile(id))); setSel(new Set()) }
  const purgeAll = async (list) => {
    const ok = await askConfirm({ title: list.length === 1 ? `Permanently delete “${list[0].name || 'Untitled'}”?` : `Permanently delete ${list.length} files?`, action: 'Delete' })
    if (ok) { list.forEach((f) => { removeItem('preset', f.id); forget(f.id) }); setSel(new Set()) }
  }
  /* a right-click on a file not selected has the page select it first, so the menu acts on that file alone */
  const onMenu = (f, e) => setMenu({ file: f, files: targetsOf(f), anchor: at(e.clientX, e.clientY) })
  const railFile = all.find((f) => f.id === railId)
  const details = (f) => {
    const p = stored.find((x) => x.id === f.id) ?? {}
    return [
      { label: 'Date', value: new Date(f.modified).toISOString().slice(0, 10) },
      { label: 'Size', value: f.size },
      { label: 'Screen', value: f.mark.label },
      { label: 'Layers', value: p.layers?.length ?? 0 },
      { label: 'Aspect', value: p.aspect ?? '1:1' },
      { label: 'Location', value: folderOf(placeOf(f.id)).name },
    ]
  }

  /* THE PLACES (plan 115 2.1; review 2026-12-29 P30): every file is in Recents, its kind a filter there (Type). Docs and
     Settings leave Home: a row that opens them, never the place on screen */
  const openDocs = () => { window.location.href = '/docs/' }
  const PLACES = [
    { id: 'recents', icon: 'clock', label: 'Recents' },
    { id: 'drafts', icon: 'file', label: 'Drafts' },
    { id: 'folders', icon: 'board', label: 'All folders' },
    { id: 'docs', icon: 'book-open', label: 'Docs', run: openDocs },
    { id: 'trash', icon: 'trash', label: 'Trash' },
    /* fxr's settings space is the Settings window (plan 94 1.5, his ruling 2026-12-04, where Figma has Admin): the
       row opens it and is never the place on screen */
    { id: 'settings', icon: 'settings-01', label: 'Settings', run: () => openSettings() },
  ]
  const folders = listFolders().filter((f) => !f.builtIn)
  const title = PLACES.find((p) => p.id === place)?.label ?? folderOf(place).name
  /* a folder of the account (not Drafts, not a place) has its own rows and its own star */
  const folder = folders.find((f) => f.id === place)
  const renameAsk = async (d) => {
    const next = (await askPrompt({ title: 'Rename:', value: d.name }))?.trim()
    if (next && next !== d.name) renameFolder(d.id, next)
  }
  const deleteFolder = async (d) => {
    const ok = await askConfirm({ title: `Delete “${d.name}”?`, action: 'Delete' })
    if (!ok) return
    const up = pathOf(d.id).at(-2)?.id ?? 'folders'
    removeFolder(d.id)
    if (place === d.id) setPlace(up)
  }
  const purgeFolders = async (list) => {
    const ok = await askConfirm({ title: list.length === 1 ? `Permanently delete “${list[0].name}”?` : `Permanently delete ${list.length} folders?`, action: 'Delete' })
    if (ok) { list.forEach((d) => purgeFolder(d.id)); setSel(new Set()) }
  }
  const folderRows = (d) => [[{ label: 'Rename', icon: 'edit', run: () => renameAsk(d) }, { label: 'Delete', icon: 'trash', run: () => deleteFolder(d) }]]
  /* the rail's Starred group: what is starred, in the order it was starred; a file opens, a folder is gone to */
  const starred = starredIds().map((id) => {
    const d = folders.find((x) => x.id === id)
    if (d) return { id, icon: 'folder-solid', iconColor: d.color, label: d.name, selected: place === id, onClick: () => setPlace(id) }
    const f = live.find((x) => x.id === id)
    return f && { id, icon: f.mark?.icon ?? 'file', label: f.name, onClick: () => open(f.id, f.type) }
  }).filter(Boolean)
  /* each place's card and row verbs: Trash restores and deletes for good, All folders opens and stars a folder */
  const cardProps = inTrashFolders ? { onMenu } : place === 'trash'
    ? { onRemove: verbs.purge, onMenu }
    : place === 'folders'
      ? { onOpen: (d) => setPlace(d.id), onStar: verbs.star, onMenu }
      /* a folder in a folder's list opens as a place; its cog renames it and its bin deletes it, as its menu does */
      : { onOpen: (x) => (x.folder ? setPlace(x.id) : open(x.id, x.type)), onDownload: (x) => (x.folder ? undefined : verbs.download(x)), onStar: verbs.star,
          onSettings: (x) => (x.folder ? renameAsk(x) : setRailId(x.id)), onRemove: (x) => (x.folder ? deleteFolder(x) : verbs.remove(x)), onMenu }
  /* the account chip's menu: with a session, the name, Account settings… (the settings window on its Account tab; fxr has
     no plans, plan 101 3.1) and Sign out, which waits for the server (the account connection, App.jsx); signed out, the
     line that says so and Sign in */
  /* the host's account (W4.1, files/account.js): the editor's `account` prop, nothing else */
  const user = sessionUser()
  const accountMenu = user
    ? [[{ label: user.name || user.email || 'Profile', icon: 'user', disabled: true }, { label: 'Account settings…', icon: 'settings-01', run: () => openSettings('account') }], [{ label: 'Sign out', run: async () => { await signOut(); setTick((n) => n + 1) } }]]
    : [{ title: 'Not signed in', rows: [{ label: 'Sign in…', icon: 'user', run: signIn }] }]

  /* ONE SEARCH (ticket OneSearch, kol-ds-ui 30-search-system): KOL's model over the live files and the account's folders,
     wired by useSearch to the rail's field and panel, the results view and ⌘K; the address holds it, Back leaves it */
  const userName = user?.name || user?.email || 'You'
  const folderList = folderCards()
  const searchKey = JSON.stringify([userName, live.map((f) => [f.id, f.name, f.modified, f.created, f.type, placeOf(f.id), f.tags, f.note]), folderList.map((d) => [d.id, d.name, d.modified])])
  const model = useMemo(() => createSearch({
    given: 'Last modified',
    types: [
      { id: 'files', label: 'Files', icon: 'file', items: [...live].sort(BY.modified).map((f) => ({ id: f.id, title: f.name, kind: TYPE_LABEL[f.type] ?? f.type, folder: folderOf(placeOf(f.id)).name, by: userName, date: iso(f.modified), tags: f.tags, body: f.note, modified: f.modified, created: f.created, file: f })) },
      { id: 'folders', label: 'Folders', icon: 'folder', items: [...folderList].sort(BY.modified).map((d) => ({ id: d.id, title: d.name, by: userName, date: iso(d.modified), modified: d.modified, created: d.created, folderCard: d })) },
    ],
    filters: [
      { id: 'by', label: 'By', all: 'Anyone', hint: 'Filter by file creator', field: 'by' },
      { id: 'in', label: 'In', all: 'All folders', hint: 'Filter by folder', field: 'folder' },
      { id: 'kind', label: 'Kind', all: 'All kinds', hint: 'Filter by resource type', field: 'kind' },
      dateFilter(),
    ],
    sorts: [
      { id: 'created', label: 'Created', by: (x, y) => y.created - x.created },
      { id: 'name', label: 'Name', by: (x, y) => x.title.localeCompare(y.title) },
    ],
  }), [searchKey]) // eslint-disable-line react-hooks/exhaustive-deps
  /* a place pressed during a search leaves it: the address goes back to the plain one, a new entry, so Back returns */
  const leaveSearch = () => { if (readAddress()) { writeAddress(''); setTick((n) => n + 1) } }
  const openHit = (item) => (item.folderCard ? (leaveSearch(), setPlace(item.id)) : open(item.id, item.file.type))
  const s = useSearch(model, {
    address: { read: readAddress, write: (text, o) => { writeAddress(text, o); setTick((n) => n + 1) } },
    keep: { read: readSearches, write: (next) => { writeSearches(next); setTick((n) => n + 1) } },
    recent: model.types[0].items.slice(0, 5),
    row: (item) => (item.folderCard
      ? { name: item.title, tile: { name: 'folder-solid' }, folder: 'Folder', edited: `Edited ${ago(item.modified)}`, onOpen: () => openHit(item) }
      : { name: item.title, tile: kindTile(item.file.type), folder: item.folder, edited: `Edited ${ago(item.modified)}`, onOpen: () => openHit(item) }),
  })
  /* the rail's places that take dragged files: Drafts moves them there, Trash trashes them */
  const DROPS = { drafts: (list) => moveAll(list, DRAFTS.id), trash: trashAll }
  /* the browse controls as data (ticket BrowseAlignment-fxr): kol-shell's BrowseControls draws Tags and Type as filled
     Dropdowns, the sort (Trash's own there) and the grid or list switch on its track */
  const controls = {
    filters: place === 'folders' || inTrashFolders ? [] : [
      ...(tags.length > 0 ? [{ id: 'tags', label: 'Tags', value: tagFilter, onChange: setTagFilter, options: [{ value: 'all', label: 'All tags' }, ...tags.map((t) => ({ value: t, label: t }))] }] : []),
      { id: 'type', label: 'Type', value: type, onChange: setType, options: [{ value: 'all', label: 'All types' }, ...(nests ? [{ value: 'folder', label: 'Folder' }] : []), ...types.filter((t) => t !== 'folder').map((t) => ({ value: t, label: TYPE_LABEL[t] ?? t }))] },
    ],
    sort: place === 'trash' ? { value: trashSort, options: TRASH_SORTS, onChange: setTrashSort } : { value: sort, options: SORTS, onChange: setSort },
    onView: setView,
  }
  /* the rail head's light and dark toggle, in place of the bell that did nothing (ticket BrowseAlignment-fxr) */
  const themeAction = useThemeAction()
  /* MOBILE (plan 63 W3 to W6): on KOL's mobile rule Home is the mobile screens (mobile/screens/ScreenHome.jsx), on the same
     files, verbs and filters; on the desktop nothing below changes */
  if (phone) {
    const coverOf = (f) => (f.coverSvg ? `data:image/svg+xml;charset=utf-8,${encodeURIComponent(f.coverSvg)}` : f.thumb)
    const shown = (f) => (type === 'all' || kindOf(f.type) === type) && (tagFilter === 'all' || f.tags.includes(tagFilter))
    return (
      <ScreenHome
        files={[...live].sort(BY[sort]).map((f) => ({ ...f, shown: shown(f), cover: coverOf(f), place: placeOf(f.id), folderName: folderOf(placeOf(f.id)).name }))}
        folders={folders.map((d) => ({ id: d.id, name: d.name, folder: true, starred: isStarred(d.id) }))}
        starredIds={starredIds()}
        user={user && { name: user.name, email: user.email, picture: user.picture }}
        onOpen={(f) => open(f.id, f.type)}
        onAvatar={() => (user ? openSettings() : signIn())}
        verbs={{
          rename: askRename, duplicate: verbs.duplicate, remove: (f) => trashAll([f.id]), star: verbs.star, toMonitor: verbs.toMonitor,
          folders: listFolders, placeOf: (f) => placeOf(f.id), move: (f, to) => moveAll([f.id], to),
          moveNew: async (f) => { const id = await newFolder(); if (id) moveAll([f.id], id) },
        }}
        controls={controls}
        folderMenu={(d) => { const [[rename, remove]] = folderRows(d); return [[rename, { label: d.starred ? 'Unstar' : 'Star', icon: 'star', run: () => verbs.star(d) }, remove]] }}
        more={[[{ label: 'New folder…', icon: 'folder', run: newFolder }, { label: 'Open file…', icon: 'upload', run: openPortable }]]}
        /* the phone makes what it can work on (plan 80 1.3): a motion file, in Labs; a design, patch, document, type
           project or tuned form is made on a desk, where its tools are */
        onNew={createMotion}
        onCopy={(f) => addItem('preset', { ...f.spec(), name: `${f.name} copy`, thumb: f.thumb })}
      />
    )
  }
  /* HOME'S HEAD MENU (plan 88 1.2, built for his review): the screens that hold no file kind of their own, read from the
     one list of screens; then the docs and the landing; then Settings. A file kind is made with Create, not opened bare */
  const FILE_SCREENS = new Set(['/home', '/editor', '/write', '/type', '/tune', '/deck', '/fx'])
  const homeMenu = [
    SPACES.filter((r) => !FILE_SCREENS.has(r.value)).map((r) => ({ label: r.label, icon: r.icon, run: () => { window.location.hash = `#${r.to ?? r.value}` } })),
    [{ label: 'Docs', icon: 'book-open', run: openDocs }, { label: 'Landing', icon: 'home-01', run: openLanding }],
    /* the last group text-only, its label on the icon column's left edge, as Figma's Settings and Log out (images 5, 9) */
    [{ label: 'Settings…', shortcut: '⌘,', run: () => openSettings() }],
  ]
  /* which top a place draws (plan 93 2.2 and 2.5; Figma's pages read in Chrome, his pictures 08, 09 and 14 to 17): a list
     over the files (Recents, Drafts and Trash) has the list's top, a folder of the account the folder's,
     All folders its own (the mark and Home's name large, "+ Folder" and Share in the bar, no path) */
  const listTop = place === 'recents' || place === 'trash' || place === DRAFTS.id
  const inFolder = !VIEWS.includes(place) && place !== DRAFTS.id
  const allFolders = place === 'folders'
  /* THE CREATE BUTTONS (plan 93 2.4, his ruling 2026-12-04; Figma's row read from its page in Chrome): five kinds, each
     a 32 pill in the field fill with its kind's 16 tile 16 in, the label 8 after it and 16 to the end, 8 apart; then
     More, the rest of Create's rows. On every list's top but Trash, where nothing is made */
  const PILLS = [['editor', 'Design', create], ['labs', 'Labs', createMotion], ['write', 'Document', createDocument], ['deck', 'Deck', createDeck], ['type', 'Type', createType]]
  const rail = !railHidden && (
        /* KOL's HomeRail and SearchPopover (ticket MediaKolboxDrawFromKol); fxr's own is in
           _local/retired/098-kolbox-css-before-media-kolbox/ */
        <HomeRail
          mark={MARK}
          headAction={themeAction}
          dropType={FILES_TYPE}
          account={{ name: user?.name || user?.email || 'Not signed in', initial: (user?.name || user?.email)?.[0], picture: user?.picture ?? user?.avatar }}
          accountMenu={accountMenu}
          homeMenu={homeMenu}
          starred={starred}
          {...s.field}
          items={PLACES.map((p) => ({ ...p, selected: !s.open && p.id === place, onClick: p.run ?? (() => { leaveSearch(); setPlace(p.id) }), onDrop: DROPS[p.id], action: p.id === DRAFTS.id ? { label: 'New file', icon: 'plus', run: () => setNewKind('editor') } : undefined }))}
        />
  )
  const topBar = (
        <BrowserTopBar
          /* plan 93 2.2 (his pictures 08 and 09): the arrows on every place; a folder's bar names where it lies (Home),
             its own name large under it; a list over the files (Recents) names itself in the bar */
          nav={{ back: trail.at > 0 ? () => step(-1) : undefined, forward: trail.at < trail.list.length - 1 ? () => step(1) : undefined }}
          /* a folder inside folders names the way to it, each a press away (plan 125 3.4) */
          crumbs={s.open ? ['Search results'] : allFolders ? [] : inFolder ? [{ label: 'Home', onPress: () => setPlace('folders') }, ...pathOf(place).slice(0, -1).map((d) => ({ label: d.name, onPress: () => setPlace(d.id) }))] : [title]}
          actions={place === 'trash' ? null : (
            <>
              {listTop && PILLS.map(([kind, label, run]) => (
                <Button key={kind} size="md" radius="full" onClick={run} data-create-pill={kind}><IconFrame {...kindTile(kind)} />{label}</Button>
              ))}
              {listTop
                  ? <Button ref={createRef} size="md" radius="full" aria-haspopup="menu" aria-expanded={createOpen} onClick={() => setCreateOpen((o) => !o)} data-create-pill="more">More<Icon name="chevron-down" size={12} /></Button>
                  /* All folders makes folders (Figma's "+ Folder", his picture 16) */
                  : allFolders
                    ? <Button ref={createRef} variant="accent" iconLeft="plus" size="md" onClick={newFolder} data-create-folder>Folder</Button>
                    : <Button ref={createRef} variant="accent" iconLeft="plus" aria-haspopup="menu" aria-expanded={createOpen} onClick={() => setCreateOpen((o) => !o)} size="md">Create<Icon name="chevron-down" size={12} /></Button>}
              {place === 'recents' && type === 'monitor' && <Button size="md" radius="full" disabled={!files.length} onClick={() => verbs.toMonitor(files)}>Download for Monitor</Button>}
              <Menu aria-label="Create" anchor={createRef} open={createOpen} onClose={() => setCreateOpen(false)} onSelect={(r) => r.run?.()}
                size="lg" minWidth={208}
                /* audit 2026-12-03: the header centres the 32 button in its 49, so the panel sat on half pixels: snapped to whole ones */
                offset={({ rects: { reference: r } }) => ({ mainAxis: 4 + Math.round(r.y + r.height) - (r.y + r.height), crossAxis: Math.round(r.x) - r.x })}
                /* the kinds first, each with its place's icon, then New folder and Open file (plan 61 W3) */
                groups={[[
                  { label: 'New file', icon: <IconFrame {...kindTile('editor')} />, run: create, pill: true },
                  { label: 'New Labs', icon: <IconFrame {...kindTile('labs')} />, run: createMotion, pill: true },
                  { label: 'New document', icon: <IconFrame {...kindTile('write')} />, run: createDocument, pill: true },
                  { label: 'New type project', icon: <IconFrame {...kindTile('type')} />, run: createType, pill: true },
                  { label: 'New deck', icon: <IconFrame {...kindTile('deck')} />, run: createDeck, pill: true },
                  { label: 'New FX', icon: <IconFrame {...kindTile('fx')} />, run: createFx },
                  { label: 'New LYR', icon: <IconFrame {...kindTile('lyr')} />, run: createLyr },
                  /* plan 113 1.2: an LYR file with one form, the tool open on it */
                /* under More the five kinds the pills make are left out */
                ].filter((r) => !(listTop && r.pill)),
                  /* 2026-11-28, the user: "I need option to create a folder" (the prompt Move to › New folder… already uses) */
                  /* the three as one group, as before plan 91 4.1 (audit 2026-12-03: no line Figma lacks) */
                  [{ label: 'New folder…', icon: 'folder', run: newFolder }, { label: 'Open file…', icon: 'upload', run: openPortable }, { label: 'From a Glyphs package folder', icon: 'folder', run: openPackage }]]} />
              {!listTop && <Button variant="outline" size="md" onClick={() => navigator.clipboard?.writeText(location.href)}>Share</Button>}
              {!listTop && !allFolders && <>
              <Tooltip label="View options"><Button ref={adjustRef} variant="outline" size="md" iconOnly="nav-settings-vertical" aria-label="View options" aria-haspopup="menu" aria-expanded={adjustOpen} onClick={() => setAdjustOpen((o) => !o)}><Icon name="nav-settings-vertical" size={20} /></Button></Tooltip>
              <Menu aria-label="View options" anchor={adjustRef} open={adjustOpen} onClose={() => setAdjustOpen(false)} onSelect={(r) => r.run?.()}
                groups={[[{ label: 'Grid view', icon: 'grid', run: () => setView('grid') }, { label: 'List view', icon: 'list-bullet', run: () => setView('list') }], SORTS.map((s) => ({ label: s.label, run: () => setSort(s.value) }))]} />
              {/* the folder's star: yellow only while it is starred, else the outline (plan 101 W4, his picture 3) */}
              {/* KOL's Toggle, the square with a line round it; fxr's Button is in `_local/retired/218-plan-126-scan-swaps/Home.jsx` */}
              <Toggle variant="boxed" size="md" icon="star" iconOn="star-solid" color="starred" label="Star" title={folder && isStarred(folder.id) ? 'Unstar' : 'Star'} pressed={!!(folder && isStarred(folder.id))} disabled={!folder} onChange={() => folder && toggleStar(folder.id)} />
              </>}
            </>
          )}
        />
  )
  /* a search is open (Enter, or a link to one): KOL's results view where the listing was, under the same rail and bar */
  if (s.open) {
    return (
      <CatalogFrame sidebar={rail}>
        {topBar}
        <CatalogSearch {...s.results} onOpen={openHit}
          card={(item) => (item.folderCard
            ? <ContentCard file={{ id: item.id, name: item.title, icon: 'folder-solid' }} meta={<span>Edited {ago(item.modified)}</span>} onOpen={() => openHit(item)} />
            : <ContentCard file={{ ...item.file, icon: <IconFrame {...kindTile(item.file.kind)} /> }} fit="cover" onOpen={() => openHit(item)} />)} />
        <ModalSearchHost mode="home" search={s} onOpen={openHit} />
      </CatalogFrame>
    )
  }
  return (
    <ChassisHome
      sidebar={rail}
      topBar={topBar}
      /* a list's top (plan 93 2.2, pictures 09 and 10): one 24 row 20 under the bar, the filters and the view buttons at
         its right (no tabs, his ruling 2026-12-04: fxr has no shared lists); Trash's tabs (plan 94 1.4, Figma's Files and
         Folders) at its left. Else the title row */
      listTop={listTop}
      lead={place === 'trash' && <TabsRow variant="chip" size="xs" value={trashTab} onChange={(t) => { setTrashTab(t); setSel(new Set()) }} tabs={[{ id: 'files', label: 'Files' }, { id: 'folders', label: 'Folders' }]} />}
      controls={controls}
      /* All folders: a filled folder and Home (the rail head's name) large (plan 125 3.3, his ruling 2026-12-31: "it should
         be a filled folder", where fxr's square mark stood since plan 101 3.1). Every folder is drawn filled, in the ink
         when it has no colour (plan 125 3.1). fxr has no plans, so no plan tag */
      title={allFolders ? 'Home' : title}
      mark={allFolders && <Icon name="folder-solid" size={40} className="shrink-0" />}
      /* an account folder's glyph is its colour and opens the picker that changes it (plan 77 2.3, his: "folder icon
         should take color and change folder icon"); unpicked, the rail's ink. a coloured folder draws the solid folder
         (kol-icons 0.75.0, FolderSolidIcon). No folder: KOL's own folder, in the full ink since kol-theme 0.268.0 */
      glyph={folder ? (
        <>
          <ButtonBase ref={glyphRef} aria-label="Folder colour" aria-expanded={inkOpen} onClick={() => setInkOpen((o) => !o)} style={{ color: folder.color }}
            className="flex shrink-0 rounded-(--kol-radius-4) text-surface-on-primary">
            <Icon name="folder-solid" size={40} />
          </ButtonBase>
          <PopoverSolid anchor={glyphRef} open={inkOpen} onClose={() => setInkOpen(false)} placement="bottom-start"
            color={folder.color ?? (glyphRef.current ? colord(getComputedStyle(glyphRef.current).color).toHex() : '#ffffff')}
            onChange={({ value }) => setFolderColor(folder.id, value)} />
        </>
      ) : undefined}
      titleMenu={folder && <Button iconOnly="chevron-down" aria-label={`${title} menu`} onClick={(e) => { const r = e.currentTarget.getBoundingClientRect(); setMenu({ folder, anchor: at(r.left, r.bottom) }) }}/>}
      view={view}
      /* the row's and card's glyph is its kind's colour tile (plan 90 3.8) */
      cards={files.map((f) => (f.folder ? f : { ...f, icon: <IconFrame {...kindTile(f.kind)} /> }))}
      cardProps={cardProps}
      list={(verbs) => <Table rows={files} sort={place === 'trash' ? trashSort : sort} {...verbs} />}
      /* All folders' grid ends 66 from the window's edge where the file grid ends 34 (Figma's page, plan 94 1.2) */
      gridClassName={allFolders ? 'pr-8' : undefined}
      selected={sel} onSelect={setSel} scope={place}
      /* a file or the selection drags onto a folder in the rail or a folder card in All folders; Delete and Backspace
         move the selection to Trash (not in Trash or All folders) */
      dragType={FILES_TYPE}
      draggable={place !== 'trash'}
      onDropFolder={place === 'folders' || nests ? (list, id) => { if (isFolder(id)) moveAll(list.filter((x) => x !== id), id) } : undefined}
      onDelete={place === 'trash' || place === 'folders' ? undefined : trashAll}
    >
      {railFile && (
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
        groups={menu?.folder ? folderRows(menu.folder) : menu?.file?.trashedFolder ? [[
          { label: 'Restore', icon: 'undo', run: () => { menu.files.forEach((d) => restoreFolder(d.id)); setSel(new Set()) } },
          { label: 'Permanently delete', icon: 'trash', run: () => purgeFolders(menu.files) },
        ]] : menu?.file?.folder ? folderRows(menu.file) : menu?.file?.trashed ? [[
          /* each verb on every selected file (W3.2) */
          { label: 'Restore', icon: 'undo', run: () => { menu.files.forEach(verbs.restore); setSel(new Set()) } },
          { label: 'Permanently delete', icon: 'trash', run: () => purgeAll(menu.files) },
        ]] : menu ? [[
          ...(menu.files.length === 1 ? [{ label: 'Rename', icon: 'edit', run: () => askRename(menu.file) }] : []),
          /* the file's FILE rail, the cog's (plan 90 3.3: the cog left the rows and cards on a fine pointer) */
          ...(menu.files.length === 1 ? [{ label: 'Settings', icon: 'settings-01', run: () => setRailId(menu.file.id) }] : []),
          { label: 'Duplicate', icon: 'copy', run: () => menu.files.forEach(verbs.duplicate) },
          ...(menu.files.every((f) => f.type === 'monitor') ? [{ label: 'Download for Monitor', icon: 'download', run: () => verbs.toMonitor(menu.files) }] : []),
          { label: 'Move to', icon: 'folder', submenu: [
            listFolders().map((d) => ({ label: d.name, check: menu.files.every((f) => placeOf(f.id) === d.id), run: () => moveAll(menu.files.map((f) => f.id), d.id) })),
            [{ label: 'New folder…', run: async () => { const list = menu.files.map((f) => f.id); const id = await newFolder(); if (id) moveAll(list, id) } }],
          ] },
          { label: menu.files.every((f) => f.starred) ? 'Unstar' : 'Star', icon: 'star', run: () => { const all = menu.files.every((f) => f.starred); menu.files.filter((f) => all || !f.starred).forEach((f) => toggleStar(f.id)) } },
          { label: 'Delete', icon: 'trash', run: () => trashAll(menu.files.map((f) => f.id)) },
        ]] : []}
      />
      <ModalSearchHost mode="home" search={s} onOpen={openHit} />
      {newKind && <WindowNew onClose={() => setNewKind(null)} kinds={KINDS} kind={newKind} onKind={setNewKind}
        groups={GROUPS[newKind]} mine={mine} onSaveMine={(p) => setMine(saveMine(p))} onCreate={createSized} />}
    </ChassisHome>
  )
}

export default function Home() {
  return (
    <GeneratorLibraryProvider>
      <Screen />
    </GeneratorLibraryProvider>
  )
}
