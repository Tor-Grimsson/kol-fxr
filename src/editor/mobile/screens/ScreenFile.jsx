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
import TooltipMobile from '../TooltipMobile.jsx'
import MenuMobile from '../MenuMobile.jsx'
import MenuItemMobile from '../MenuItemMobile.jsx'
import MenuSeparatorMobile from '../MenuSeparatorMobile.jsx'
import MenuPagePicker from '../MenuPagePicker.jsx'
import MobileDim from '../MobileDim.jsx'
import BottomRail from '../BottomRail.jsx'
import MobileEmptyState from '../MobileEmptyState.jsx'

/* A DESIGN OPENED ON A PHONE (plan 63 W7, frames 3154 to 3157): in place of the narrow-window card, the open page's
   artboards, view only (MobileCanvasContent), under the drawn controls: back (to Recents), the title pill (the file's
   name over the page's; it opens MenuPagePicker), the actions pill (comments: the BottomRail of comments, always empty,
   fxr keeps none; more: MenuMobile), the round button bottom right, and the hint on a first visit. The file loads
   through the editor's own providers and `?open=`; no draft is kept (persistDraft off) and nothing is saved.
   `onAnyway`: the menu's Open the editor anyway, so the old way in stays. */
const TIP = 'kolbox.phone.file-tip'
const tipSeen = () => { try { return localStorage.getItem(TIP) === '1' } catch { return true } }

function View({ id, onAnyway }) {
  const { pages, pageId, setPage, currentPresetName } = useComposeState()
  const [menu, setMenu] = useState(false)
  const [picker, setPicker] = useState(false)
  const [comments, setComments] = useState(false)
  const [tip, setTip] = useState(() => !tipSeen())
  const hideTip = () => { try { localStorage.setItem(TIP, '1') } catch { /* this visit only */ } setTip(false) }
  const page = pages.find((p) => p.id === pageId) ?? pages[0]
  const name = currentPresetName || 'Untitled'
  const link = `${window.location.origin}${window.location.pathname}${id ? `?open=${encodeURIComponent(id)}` : ''}#/editor`
  const back = () => { window.history.pushState(null, '', `${window.location.pathname}#/home`); window.dispatchEvent(new HashChangeEvent('hashchange')) }
  const item = (fn) => () => { setMenu(false); fn?.() }
  return (
    <MobileScreen ground data-screen="file">
      <MobileCanvasContent />
      <IconButtonMobile icon="chevron-left" size={24} variant="soft" label="Back" className="absolute top-[3px] left-5" onClick={back} />
      <div className="absolute top-[3px] left-[77px]"><MobileTitlePill name={name} page={page?.name} onClick={() => setPicker(true)} /></div>
      <div className="absolute top-[3px] left-[308px]"><MobileActionsPill onComments={() => setComments(true)} onMore={() => setMenu(true)} /></div>
      <IconButtonMobile icon="mobile" size={32} variant="soft" label="Device" className="absolute top-[787px] left-[356px]" />
      {tip && <TooltipMobile className="absolute top-[323px] left-[118px] w-[194px]" onClick={hideTip}>Tap &amp; hold anywhere on the canvas to add a comment</TooltipMobile>}
      <MenuMobile open={menu} onClose={() => setMenu(false)} label="More" className="top-[50px] right-[15px]">
        <MenuItemMobile icon="link" onClick={item(() => navigator.clipboard?.writeText(link)?.catch(() => {}))}>Copy link</MenuItemMobile>
        <MenuItemMobile icon="share" onClick={item(() => navigator.share?.({ title: name, url: link })?.catch(() => {}))}>Share link</MenuItemMobile>
        <MenuItemMobile icon="user" onClick={item(() => openSettings('invites'))}>Invite</MenuItemMobile>
        <MenuSeparatorMobile />
        <MenuItemMobile icon="eye-off" onClick={item()}>Hide comments</MenuItemMobile>
        <MenuItemMobile icon="play" onClick={item(() => { window.location.href = `/output${id ? `?open=${encodeURIComponent(id)}` : ''}` })}>View prototypes</MenuItemMobile>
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
