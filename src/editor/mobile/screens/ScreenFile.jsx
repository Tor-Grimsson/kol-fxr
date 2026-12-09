import { useState } from 'react'
import Providers from '../../app/Providers.jsx'
import { useComposeState } from '../../compose/state'
import { urlIntent } from '../../library/UrlIntents.jsx'
import { openSettings } from '../../app/SettingsHost.jsx'
import { ScreenFile as KolScreenFile } from '@kolkrabbi/kol-shell'
import MobileCanvasContent from '../MobileCanvasContent.jsx'

/* A DESIGN OPENED ON A PHONE (plan 63 W7, frames 3154 to 3157): in place of the narrow-window card, the open page's
   artboards, view only (MobileCanvasContent), under the drawn controls: back (to where it was opened from), the title pill (the file's
   name over the page's; it opens MenuPagePicker), the actions pill (comments: the BottomRail of comments, always empty,
   fxr keeps none; more: its menu), the round button bottom right, and nothing else. The file loads
   through the editor's own providers and `?open=`; no draft is kept (persistDraft off) and nothing is saved.
   `onAnyway`: the menu's Open the editor anyway, so the old way in stays. */
/* plan 77 W1: the first-visit hint ("Tap & hold anywhere on the canvas to add a comment") and More's Hide comments are
   gone: fxr keeps no comments, so the gesture did nothing and there was nothing to hide. The Device button opens the
   output view, as View prototypes does (Figma's device preview); Back returns where the file was opened from.
   The screen is kol-shell's `ScreenFile` (fxr-48); this file keeps the file's state, its pages and More's rows. fxr's
   screen is in `_local/retired/102-fxr-48-to-kol/`. */

function View({ id: asked, onAnyway }) {
  const { pages, pageId, setPage, currentPresetName, currentPresetId } = useComposeState()
  /* the file on screen: the one the address asked for, else the one loaded (plan 77 W1 walk: the address had lost
     `?open=` before this view mounted, so Device opened an empty output) */
  const id = asked ?? currentPresetId ?? null
  const page = pages.find((p) => p.id === pageId) ?? pages[0]
  const name = currentPresetName || 'Untitled'
  const link = `${window.location.origin}${window.location.pathname}${id ? `?open=${encodeURIComponent(id)}` : ''}#/editor`
  /* ponytail: history.length > 1 is the browser's own count, so a link opened in a fresh tab goes to Recents */
  const back = () => { if (window.history.length > 1) { window.history.back(); return } window.history.pushState(null, '', `${window.location.pathname}#/home`); window.dispatchEvent(new HashChangeEvent('hashchange')) }
  const output = () => { const q = new URLSearchParams({ ...(id ? { open: id } : {}), back: window.location.search + window.location.hash }); window.location.href = `/output?${q}` }
  const more = [
    [{ label: 'Copy link', icon: 'link', run: () => navigator.clipboard?.writeText(link)?.catch(() => {}) },
      { label: 'Share link', icon: 'share', run: () => navigator.share?.({ title: name, url: link })?.catch(() => {}) },
      { label: 'Invite', icon: 'user', run: () => openSettings('invites') }],
    [{ label: 'View prototypes', icon: 'play', run: output }],
    [{ label: 'Open the editor anyway', icon: 'desktop', run: () => onAnyway?.() }],
  ]
  return (
    <KolScreenFile canvas={<MobileCanvasContent />} name={name} page={page?.name} pages={pages} pageId={page?.id}
      onPage={setPage} onBack={back} onDevice={output} more={more} />
  )
}

export default function ScreenFile({ onAnyway }) {
  /* the file asked for, read before UrlIntents takes `?open=` off the address */
  const [id] = useState(() => urlIntent().open)
  return (
    <Providers layerModel frames persistDraft={false}>
      <View id={id} onAnyway={onAnyway} />
    </Providers>
  )
}
