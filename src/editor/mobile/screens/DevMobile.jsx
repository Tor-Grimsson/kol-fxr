import { useState } from 'react'
import { Avatar, Button, ButtonGroup, Divider, Input, MenuDropdown, MenuFloat, MenuFloatRows, MobileAnnouncementCard, MobileEmptyState, MobileFileCard, MobileFileRow, MobileLargeTitle, MobileNotification, MobileSectionHeader, MobileThumbnail, MobileTitlePill, OptionRow, Rail, TabsRow, Switch, TooltipMobile, floatSurfaceClass, ButtonBase } from '@kolkrabbi/kol-component'
import { AppFloatNav, MobileNavBar, MobileScreen, MobileSettingsRow } from '@kolkrabbi/kol-shell'

/* THE PHONE'S PARTS (plan 63 1.1), one of each with the frames' words, at #/dev/mobile (dev server only). A part that is
   fixed to the screen stands in its own 428 by 926 phone (a transformed box holds what is fixed in it).
   MobileCanvasContent needs an open file's state and is seen in the file view (#/editor on a phone).
   Every part is KOL's now (fxr-48): kol-component's and kol-shell's, under the names fxr's kit had, so the page still
   shows one of each. fxr's kit is in `_local/retired/102-fxr-48-to-kol/`. */
const Part = ({ name, children, className = '' }) => (
  <section className="flex flex-col gap-2 py-4" data-part={name}>
    <p className="m-0 px-4 font-mono text-[10px] text-oq-64">{name}</p>
    <div className={className}>{children}</div>
  </section>
)
const Phone = ({ name, children }) => (
  <Part name={name}><div className="relative h-[926px] w-[428px] overflow-hidden bg-surface-primary [transform:translateZ(0)]" data-phone>{children}</div></Part>
)
const noop = () => {}
const TABS = [{ label: 'Recents', icon: 'clock', path: '/home' }, { label: 'Search', icon: 'search', path: '/home/search' },
  { label: 'Labs', icon: 'globe', path: '/labs' }, { label: 'Randomiser', icon: 'refresh', path: '/randomiser' }]
const card = `kol-more-sheet kol-more-sheet-float ${floatSurfaceClass('solid', true)}`
const Float = ({ groups, title, className }) => (
  <div role="menu" className={`absolute z-50 ${card} ${className}`} style={{ width: 'max-content', minWidth: 250 }}>
    <MenuFloat cardClass={card} onLeaf={noop} title={title}>
      {groups.map((rows, i) => <div key={i}>{i > 0 && <Divider ink="oq" className="my-[5px]" />}<MenuFloatRows actions={rows} onPick={noop} /></div>)}
    </MenuFloat>
  </div>
)
const row = (label, icon) => ({ label, icon, onPress: noop })

export default function DevMobile() {
  const [on, setOn] = useState(true)
  const [choice, setChoice] = useState('All')
  return (
    <div className="h-full w-full overflow-y-auto bg-surface-secondary font-sans text-surface-on-primary" data-dev-mobile>
      <Phone name="MobileScreen"><MobileScreen><MobileLargeTitle className="absolute top-[58px] left-[22px]">Recents</MobileLargeTitle></MobileScreen></Phone>
      <Phone name="AppFloatNav phone"><AppFloatNav variant="phone" labels items={TABS} currentPath="/home" onNavigate={noop} /></Phone>
      <Part name="MobileLargeTitle" className="px-[22px]"><MobileLargeTitle>Recents</MobileLargeTitle></Part>
      <Part name="Avatar" className="px-4"><Avatar size="xs" initial="A" /></Part>
      <Part name="MobileThumbnail" className="flex gap-3 px-4"><MobileThumbnail glyph="desktop" /><MobileThumbnail folder /></Part>
      <Part name="MobileFileRow" className="px-4"><MobileFileRow glyph="desktop" name="◇  typelab--kol-ds-ui" sub="kol-ds-ui [library files]" starred onLongPress={noop} /></Part>
      <Part name="MobileFileCard" className="flex gap-3 overflow-x-auto px-[17px]"><MobileFileCard glyph="desktop" name="Untitled" /><MobileFileCard glyph="desktop" name="❖ library--atlas" sub="atlas" /></Part>
      <Part name="MobileSectionHeader" className="flex flex-col gap-4 px-4"><MobileSectionHeader onClick={noop}>Drafts</MobileSectionHeader><MobileSectionHeader large>Your plans</MobileSectionHeader></Part>
      <Part name="SearchInput" className="px-5"><Input type="search" value="" onChange={noop} placeholder="Find files or folders" aria-label="Find files or folders" /></Part>
      <Part name="MobileEmptyState" className="flex flex-col items-center gap-8">
        <MobileEmptyState compact icon="folder" title="No files found" lines={['Could not find any files associated', 'with this project.']} />
        <MobileEmptyState icon="cursor-click" title="Select a frame or component" lines={['Click a top-level frame or component on', 'computer to get started.']} />
      </Part>
      <Part name="Button lg" className="flex flex-col items-center gap-4 px-4">
        <Button size="lg" variant="primary" className="w-[350px]">Sign in</Button>
        <ButtonBase className="w-[350px]">Sign up</ButtonBase>
        <Button size="lg" variant="accent" className="w-[312px]">Got it</Button>
        <Button size="lg" variant="secondary">Done</Button>
      </Part>
      <Part name="Button iconOnly, radius full" className="flex gap-4 px-4">
        <Button iconOnly="plus" iconSize={20} radius="full" aria-label="Create" className="size-11" />
        <Button iconOnly="chevron-left" iconSize={24} radius="full" aria-label="Back" className="size-11" />
        <Button iconOnly="globe" iconSize={26} radius="full" aria-label="Close" className="size-11" />
        <Button iconOnly="mobile" iconSize={32} radius="full" aria-label="Device" className="size-11" />
      </Part>
      <Phone name="MenuFloat">
        <Float className="top-[50px] left-[163px]" groups={[[row('Copy link', 'link'), row('Share link', 'share'), row('Invite', 'user')], [row('Hide comments', 'eye-off'), row('View prototypes', 'play')]]} />
      </Phone>
      <Part name="MobileNavBar"><MobileNavBar title="Settings" onDone={noop} /></Part>
      <Part name="OptionRow (profile)" className="pr-[17px] pl-5"><OptionRow as="button" height={44} leading={<Avatar size="xs" initial="T" />} label="TōЯ G" description="thordur.grimsson@gmail.com" /></Part>
      <Part name="OptionRow (plan)" className="pr-[19px] pl-5"><OptionRow as="button" height={44} selected leading={<Avatar size="xs" initial="K" />} label="Kolkrabbi's Starter team" /></Part>
      <Part name="MobileSettingsRow" className="flex flex-col gap-4 pr-[17px] pl-[33px]">
        <MobileSettingsRow label="Notifications"><Switch size="touch" aria-label="Notifications" checked={on} onChange={setOn} /></MobileSettingsRow>
        <MobileSettingsRow label="Filter"><MenuDropdown ariaLabel="Filter" options={[{ value: 'All', label: 'All' }, { value: 'Unread', label: 'Unread' }]} value={choice} onChange={setChoice} /></MobileSettingsRow>
        <MobileSettingsRow label="Clear cache" tone="muted" />
        <MobileSettingsRow label="Delete account" tone="error" />
      </Part>
      <Part name="MobileAnnouncementCard" className="px-[42px]">
        <MobileAnnouncementCard title="Review, share, and export on the go" line="What's new: mobile-optimized frame previews, frame exports, and more." action="Got it" onAction={noop} />
      </Part>
      <Part name="TabsRow text" className="px-4 py-[14px]"><TabsRow variant="text" tabs={[{ value: 'All', label: 'All' }, { value: 'Unread', label: 'Unread' }]} value={choice} onChange={setChoice} /></Part>
      <Part name="Divider"><Divider ink="oq" opacity="24" /></Part>
      <Part name="MobileNotification" className="px-4"><MobileNotification initial="E" who="eliasragnar@gmail.com" when="1 Jul" what="Made you viewer in Contract IQ" /></Part>
      <Part name="MobileTitlePill" className="px-4"><MobileTitlePill name="Untitled" page="Page 1" /></Part>
      <Part name="MobileActionsPill" className="px-4"><ButtonGroup><Button variant="ghost" iconOnly="message" aria-label="Comments" /><Button variant="ghost" iconOnly="more" aria-label="More" aria-haspopup="menu" /></ButtonGroup></Part>
      <Part name="TooltipMobile" className="px-4"><TooltipMobile className="w-[194px]">Tap &amp; hold anywhere on the canvas to add a comment</TooltipMobile></Part>
      <Phone name="MenuFloat (pages)"><Float className="top-[50px] left-[76px] w-[250px]" title="Untitled" groups={[[{ label: 'Page 1', checked: true, onPress: noop }]]} /></Phone>
      <Phone name="Rail bottom">
        <Rail side="bottom" grabber open onClose={noop} header="Comments" height="calc(100% - 118px)" edge={false} shadow={false}>
          <MobileEmptyState title="No comments in this page" lines={['Give feedback, ask a question, or just', 'leave a note of appreciation. Tap and', 'hold anywhere in the file to leave a', 'comment.']} className="mt-[270px]" />
        </Rail>
      </Phone>
      <div className="h-[120px]" />
    </div>
  )
}
