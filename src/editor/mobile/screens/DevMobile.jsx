import { Avatar } from '@kolkrabbi/kol-component'
import MobileScreen from '../MobileScreen.jsx'
import MobileTabBar from '../MobileTabBar.jsx'
import MobileLargeTitle from '../MobileLargeTitle.jsx'
import MobileFileRow from '../MobileFileRow.jsx'
import MobileFileCard from '../MobileFileCard.jsx'
import MobileSectionHeader from '../MobileSectionHeader.jsx'
import SearchFieldMobile from '../SearchFieldMobile.jsx'
import MobileEmptyState from '../MobileEmptyState.jsx'
import ButtonMobile from '../ButtonMobile.jsx'
import IconButtonMobile from '../IconButtonMobile.jsx'
import MenuMobile from '../MenuMobile.jsx'
import MenuItemMobile from '../MenuItemMobile.jsx'
import MenuSeparatorMobile from '../MenuSeparatorMobile.jsx'
import MobileNavBar from '../MobileNavBar.jsx'
import MobileProfileRow from '../MobileProfileRow.jsx'
import MobilePlanRow from '../MobilePlanRow.jsx'
import MobileSettingsRow from '../MobileSettingsRow.jsx'
import MobileAnnouncementCard from '../MobileAnnouncementCard.jsx'
import MobileIllustration from '../MobileIllustration.jsx'
import MobileCaption from '../MobileCaption.jsx'
import MobileFilter from '../MobileFilter.jsx'
import MobileDivider from '../MobileDivider.jsx'
import MobileNotification from '../MobileNotification.jsx'
import MobileTitlePill from '../MobileTitlePill.jsx'
import MobileActionsPill from '../MobileActionsPill.jsx'
import TooltipMobile from '../TooltipMobile.jsx'
import MenuPagePicker from '../MenuPagePicker.jsx'
import MobileDim from '../MobileDim.jsx'
import BottomRail from '../BottomRail.jsx'
import RailGrabber from '../RailGrabber.jsx'
import RailTitle from '../RailTitle.jsx'
import MobileThumbnail from '../MobileThumbnail.jsx'
import MobileTab from '../MobileTab.jsx'

/* THE PHONE'S PARTS (plan 63 1.1), one of each with the frames' words, at #/dev/mobile (dev server only). A part that is
   fixed to the screen stands in its own 428 by 926 phone (a transformed box holds what is fixed in it).
   MobileCanvasContent needs an open file's state and is seen in the file view (#/editor on a phone). */
const Part = ({ name, children, className = '' }) => (
  <section className="flex flex-col gap-2 py-4" data-part={name}>
    <p className="m-0 px-4 font-mono text-[10px] text-muted">{name}</p>
    <div className={className}>{children}</div>
  </section>
)
const Phone = ({ name, children }) => (
  <Part name={name}><div className="relative h-[926px] w-[428px] overflow-hidden bg-ground [transform:translateZ(0)]" data-phone>{children}</div></Part>
)
const noop = () => {}

export default function DevMobile() {
  return (
    <div className="h-full w-full overflow-y-auto bg-panel font-sans text-text" data-dev-mobile>
      <Phone name="MobileScreen"><MobileScreen><MobileLargeTitle className="absolute top-[58px] left-[22px]">Recents</MobileLargeTitle></MobileScreen></Phone>
      <Phone name="MobileTabBar"><MobileTabBar value="recents" onChange={noop} /></Phone>
      <Part name="MobileTab" className="px-4"><MobileTab icon="clock" label="Recents" selected /></Part>
      <Part name="MobileLargeTitle" className="px-[22px]"><MobileLargeTitle>Recents</MobileLargeTitle></Part>
      <Part name="Avatar" className="px-4"><Avatar size="xs" initial="A" /></Part>
      <Part name="MobileThumbnail" className="flex gap-3 px-4"><MobileThumbnail glyph="desktop" /><MobileThumbnail folder /></Part>
      <Part name="MobileFileRow" className="px-4"><MobileFileRow glyph="desktop" name="◇  typelab--kol-ds-ui" sub="kol-ds-ui [library files]" starred onLongPress={noop} /></Part>
      <Part name="MobileFileCard" className="flex gap-3 overflow-x-auto px-[17px]"><MobileFileCard glyph="desktop" name="Untitled" /><MobileFileCard glyph="desktop" name="❖ library--atlas" sub="atlas" /></Part>
      <Part name="MobileSectionHeader" className="flex flex-col gap-4 px-4"><MobileSectionHeader onClick={noop}>Drafts</MobileSectionHeader><MobileSectionHeader large>Your plans</MobileSectionHeader></Part>
      <Part name="SearchFieldMobile" className="px-5"><SearchFieldMobile value="" onChange={noop} /></Part>
      <Part name="MobileEmptyState" className="flex flex-col items-center gap-8">
        <MobileEmptyState compact icon="folder" title="No files found" lines={['Could not find any files associated', 'with this project.']} />
        <MobileEmptyState icon="cursor-click" title="Select a frame or component" lines={['Click a top-level frame or component on', 'computer to get started.']} />
      </Part>
      <Part name="ButtonMobile" className="flex flex-col items-center gap-4 px-4">
        <ButtonMobile variant="filled" className="w-[350px]">Sign in</ButtonMobile>
        <ButtonMobile variant="plain" className="w-[350px]">Sign up</ButtonMobile>
        <ButtonMobile variant="accent" className="w-[312px]">Got it</ButtonMobile>
        <ButtonMobile variant="tonal">Done</ButtonMobile>
      </Part>
      <Part name="IconButtonMobile" className="flex gap-4 px-4">
        <IconButtonMobile icon="plus" label="Create" />
        <IconButtonMobile icon="chevron-left" size={24} variant="soft" label="Back" />
        <IconButtonMobile icon="globe" size={26} variant="light" label="Close" />
        <IconButtonMobile icon="mobile" size={32} variant="soft" label="Device" />
      </Part>
      <Phone name="MenuMobile">
        <MenuMobile open onClose={noop} label="More" className="top-[50px] left-[163px]">
          <MenuItemMobile icon="link">Copy link</MenuItemMobile>
          <MenuItemMobile icon="share">Share link</MenuItemMobile>
          <MenuItemMobile icon="user">Invite</MenuItemMobile>
          <MenuSeparatorMobile />
          <MenuItemMobile icon="eye-off">Hide comments</MenuItemMobile>
          <MenuItemMobile icon="play">View prototypes</MenuItemMobile>
        </MenuMobile>
      </Phone>
      <Part name="MobileNavBar"><MobileNavBar title="Settings" onDone={noop} /></Part>
      <Part name="MobileProfileRow" className="pr-[17px] pl-5"><MobileProfileRow name="TōЯ G" email="thordur.grimsson@gmail.com" initial="T" /></Part>
      <Part name="MobilePlanRow" className="pr-[19px] pl-5"><MobilePlanRow initial="K" name="Kolkrabbi's Starter team" selected /></Part>
      <Part name="MobileSettingsRow" className="flex flex-col gap-4 pr-[17px] pl-[33px]">
        <MobileSettingsRow label="Notifications" chevron onClick={noop} />
        <MobileSettingsRow label="Clear cache" tone="muted" />
        <MobileSettingsRow label="Delete account" tone="error" />
      </Part>
      <Part name="MobileAnnouncementCard" className="px-[42px]">
        <MobileAnnouncementCard title="Review, share, and export on the go" line="What's new: mobile-optimized frame previews, frame exports, and more." action="Got it" onAction={noop} />
      </Part>
      <Part name="MobileIllustration" className="flex justify-center"><MobileIllustration /></Part>
      <Part name="MobileCaption" className="flex justify-center"><MobileCaption lines={['Mirror prototypes, browse files, and', 'collaborate on the go']} /></Part>
      <Part name="MobileFilter" className="px-4 py-[14px]"><MobileFilter options={['All', 'Unread']} value="All" onChange={noop} /></Part>
      <Part name="MobileDivider"><MobileDivider /></Part>
      <Part name="MobileNotification" className="px-4"><MobileNotification initial="E" who="eliasragnar@gmail.com" when="1 Jul" what="Made you viewer in Contract IQ" /></Part>
      <Part name="MobileTitlePill" className="px-4"><MobileTitlePill name="Untitled" page="Page 1" /></Part>
      <Part name="MobileActionsPill" className="px-4"><MobileActionsPill /></Part>
      <Part name="TooltipMobile" className="px-4"><TooltipMobile className="w-[194px]">Tap &amp; hold anywhere on the canvas to add a comment</TooltipMobile></Part>
      <Phone name="MenuPagePicker"><MenuPagePicker open onClose={noop} name="Untitled" pages={[{ id: 'p', name: 'Page 1' }]} value="p" onPick={noop} className="top-[50px] left-[76px]" /></Phone>
      <Phone name="BottomRail">
        <MobileDim onClick={noop} />
        <BottomRail title="Comments" onClose={noop}>
          <MobileEmptyState title="No comments in this page" lines={['Give feedback, ask a question, or just', 'leave a note of appreciation. Tap and', 'hold anywhere in the file to leave a', 'comment.']} className="mt-[270px]" />
        </BottomRail>
      </Phone>
      <Part name="RailGrabber" className="flex justify-center"><RailGrabber /></Part>
      <Part name="RailTitle" className="flex justify-center"><RailTitle>Comments</RailTitle></Part>
      <div className="h-[120px]" />
    </div>
  )
}
