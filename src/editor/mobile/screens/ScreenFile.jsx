import { useState } from 'react'
import Providers from '../../app/Providers.jsx'
import { useComposeState } from '../../compose/state'
import { urlIntent } from '../../library/UrlIntents.jsx'
import { openSettings } from '../../app/SettingsHost.jsx'
import MobileScreen from '../MobileScreen.jsx'
import MobileCanvasContent from '../MobileCanvasContent.jsx'
import IconButtonMobile from '../IconButtonMobile.jsx'
import MobileTitlePill from '../MobileTitlePill.jsx'
import MobileActionsPill from '../MobileActionsPill.jsx'
import MenuMobile from '../MenuMobile.jsx'
import MenuItemMobile from '../MenuItemMobile.jsx'
import MenuSeparatorMobile from '../MenuSeparatorMobile.jsx'
import MenuPagePicker from '../MenuPagePicker.jsx'
import MobileDim from '../MobileDim.jsx'
import BottomRail from '../BottomRail.jsx'
import MobileEmptyState from '../MobileEmptyState.jsx'

/* A DESIGN OPENED ON A PHONE (plan 63 W7, frames 3154 to 3157): in place of the narrow-window card, the open page's
   artboards, view only (MobileCanvasContent), under the drawn controls: back (to where it was opened from), the title pill (the file's
   name over the page's; it opens MenuPagePicker), the actions pill (comments: the BottomRail of comments, always empty,
   fxr keeps none; more: MenuMobile), the round button bottom right, and nothing else. The file loads
   through the editor's own providers and `?open=`; no draft is kept (persistDraft off) and nothing is saved.
   `onAnyway`: the menu's Open the editor anyway, so the old way in stays. */
/* plan 77 W1: the first-visit hint ("Tap & hold anywhere on the canvas to add a comment") and More's Hide comments are
   gone: fxr keeps no comments, so the gesture did nothing and there was nothing to hide. The Device button opens the
   output view, as View prototypes does (Figma's device preview); Back returns where the file was opened from. */

function View({ id: asked, onAnyway }) {
  const { pages, pageId, setPage, currentPresetName, currentPresetId } = useComposeState()
  /* the file on screen: the one the address asked for, else the one loaded (plan 77 W1 walk: the address had lost
     `?open=` before this view mounted, so Device opened an empty output) */
  const id = asked ?? currentPresetId ?? null
  const [menu, setMenu] = useState(false)
  const [picker, setPicker] = useState(false)
  const [comments, setComments] = useState(false)
  const page = pages.find((p) => p.id === pageId) ?? pages[0]
  const name = currentPresetName || 'Untitled'
  const link = `${window.location.origin}${window.location.pathname}${id ? `?open=${encodeURIComponent(id)}` : ''}#/editor`
  /* ponytail: history.length > 1 is the browser's own count, so a link opened in a fresh tab goes to Recents */
  const back = () => { if (window.history.length > 1) { window.history.back(); return } window.history.pushState(null, '', `${window.location.pathname}#/home`); window.dispatchEvent(new HashChangeEvent('hashchange')) }
  const output = () => { const q = new URLSearchParams({ ...(id ? { open: id } : {}), back: window.location.search + window.location.hash }); window.location.href = `/output?${q}` }
  const item = (fn) => () => { setMenu(false); fn?.() }
  return (
    <MobileScreen ground data-screen="file">
      <MobileCanvasContent />
      <IconButtonMobile icon="chevron-left" size={24} variant="soft" label="Back" className="absolute top-[3px] left-5" onClick={back} />
      <div className="absolute top-[3px] left-[77px]"><MobileTitlePill name={name} page={page?.name} onClick={() => setPicker(true)} /></div>
      <div className="absolute top-[3px] right-5"><MobileActionsPill onComments={() => setComments(true)} onMore={() => setMenu(true)} /></div>
      <IconButtonMobile icon="mobile" size={32} variant="soft" label="Device" className="absolute top-[787px] left-[356px]" onClick={output} />
      <MenuMobile open={menu} onClose={() => setMenu(false)} label="More" className="top-[50px] right-[15px]">
        <MenuItemMobile icon="link" onClick={item(() => navigator.clipboard?.writeText(link)?.catch(() => {}))}>Copy link</MenuItemMobile>
        <MenuItemMobile icon="share" onClick={item(() => navigator.share?.({ title: name, url: link })?.catch(() => {}))}>Share link</MenuItemMobile>
        <MenuItemMobile icon="user" onClick={item(() => openSettings('invites'))}>Invite</MenuItemMobile>
        <MenuSeparatorMobile />
        <MenuItemMobile icon="play" onClick={item(output)}>View prototypes</MenuItemMobile>
        <MenuSeparatorMobile />
        <MenuItemMobile icon="desktop" onClick={item(onAnyway)}>Open the editor anyway</MenuItemMobile>
      </MenuMobile>
      <MenuPagePicker open={picker} onClose={() => setPicker(false)} name={name} pages={pages} value={page?.id} onPick={(pid) => { setPage(pid); setPicker(false) }} className="top-[50px] left-[76px]" />
      {comments && (
        <>
          <MobileDim onClick={() => setComments(false)} />
          <BottomRail title="Comments" onClose={() => setComments(false)}>
            <MobileEmptyState title="No comments in this page" lines={['Give feedback, ask a question, or just', 'leave a note of appreciation. Tap and', 'hold anywhere in the file to leave a', 'comment.']} className="mt-[270px]" />
          </BottomRail>
        </>
      )}
    </MobileScreen>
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
