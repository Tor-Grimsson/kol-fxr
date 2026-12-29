import { lazy, Suspense, useEffect, useRef, useSyncExternalStore } from 'react'
import { useTheme } from '@kolkrabbi/kol-framework'
import { setClient, setSettings, setWriterHost, mainMenus } from '@kolkrabbi/kol-folio'
import { fxrClient, SHELVES, DOCS, findDoc, urlOf } from '../../writer/fxrClient.js'
import { useLocation, useNavigate, useParams, hrefOf } from '../../writer/route.jsx'
import { readLibraryRaw, subscribeLibrary } from '../library/LibraryProvider.jsx'
import { createFolder, trashFile, usePlaces } from '../files/places.js'
import { askPrompt } from '../ui/ask.js'
import { useAppSettings } from '../lib/appSettings.js'
import { useMainMenu } from '../app/chrome.js'
import { appRows } from '../ui/MenuMain.jsx'
import MenuFile from '../ui/MenuFile.jsx'
import { VersionsHost, openVersions } from '../files/Autosave.jsx'
import { keepView, keptView, useKeptScroll } from '../tabs/tabs.js'
import { AccountChip } from '../ui/RightRail.jsx'

/* THE WRITER, A SCREEN IN FXR (plan 61 1.1; plan-2026-12-09-fxr-forks-home 2.3): kol-folio's Writer, the one folio mounts
   too, on #/write (new) and #/write/<id> (open), in kolbox's frame. fxr is its host (kol-folio host.js): fxr's hash
   router (writer/route.jsx), its library and folders (writer/fxrClient.js, set as the client before the writer loads),
   the wave mark's menus, Version history, Settings › Write's page, the kept view and scroll per tab. fxr's own copy of
   the writer is in _local/retired/103-writer-copy/. The theme is fxr's, and the writer's "Canvas matches the theme"
   follows it. */
function Menus({ menus, fileRows, anchor, open, onClose }) {
  useMainMenu({ menus: mainMenus(menus), app: appRows({ mode: 'home' }) })
  return <MenuFile anchor={anchor} open={open} onClose={onClose} groups={mainMenus([['File', fileRows]])[0].groups} />
}
function useRich() {
  const scroller = useRef(null)
  useKeptScroll(scroller, 'writeScroll')
  return { keptView: keptView('write'), onKeepView: (v) => keepView({ write: v }), scrollerRef: scroller }
}
setClient(fxrClient)
setWriterHost({
  router: { useLocation, useNavigate, useParams },
  href: hrefOf,
  /* SHELVES and DOCS are fxrClient's live lists (read again on kolbox:places and kol:library) */
  library: { shelves: () => SHELVES, docs: () => DOCS, findDoc, urlOf, useLibrary: () => [useSyncExternalStore(subscribeLibrary, readLibraryRaw), usePlaces()] },
  place: {
    label: 'Folder', initial: 'drafts',
    create: { label: 'New folder…', run: async () => { const n = (await askPrompt({ title: 'New folder', value: '', placeholder: 'Folder name', action: 'Create' }))?.trim(); return n ? createFolder(n) : null } },
  },
  home: '/library',
  /* Delete in the writer's More on mobile: to Trash, as Home's Delete; the writer then leaves for `home`, Files there */
  remove: async (id) => trashFile(id),
  rails: 'kol-kolbox-rail',
  RailLead: AccountChip,
  Menus,
  sKey: true,
  versions: { Host: VersionsHost, open: openVersions },
  useWritePage: () => useAppSettings().writePage,
  useRich,
  /* every document in fxr is written here (plan 61 1.1): every one converts */
  canConvert: () => true,
})
const Writer = lazy(() => import('@kolkrabbi/kol-folio/writer'))

export default function Write() {
  const { theme } = useTheme()
  useEffect(() => { setSettings({ theme }) }, [theme])
  return (
    <div className="h-full overflow-hidden">
      <Suspense fallback={null}><Writer /></Suspense>
    </div>
  )
}
