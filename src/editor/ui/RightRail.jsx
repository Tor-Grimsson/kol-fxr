import { createContext, useContext } from 'react'
import { AccountMenu, TabsRow, Tooltip, Button, ButtonSplit, Dropdown, MenuTrigger, useMediaQuery } from '@kolkrabbi/kol-component'
import Rail from '../nav/Rail.jsx'
import RailHeader from '../nav/RailHeader.jsx'
import { sessionUser } from '../files/account.js'
import { signIn } from '../app/SettingsHost.jsx'
import MenuZoom from './MenuZoom.jsx'
import { useZoom } from '../shell/zoomStore.js'
import Icon from './Icon.jsx'
import { PLAY_ROWS, playGroups, runPlay, usePlay } from '../play/play.jsx'

/* The right rail (Figma RightRail 147:21543): the Rail shell with content in its slots.
   variant editor (his design 149:26890, W19.1): with a selection, the header, 50 high: padding 14, 16, 12, 16 round a
   row at the control height (24), so the title's dropdown and the actions' 24 frames sit inside the padding, nothing cut
   (R3.1); the selection's name (Inter Medium 14, no chevron), the actions at the right 8 apart, the last on the rows'
   icon column.
   Nothing selected: no header, the sections from the rail's top.
   variant labs: the open lab's title, the Generate, Style and Animation tabs (tabs, tab, onTab), then its settings as
   children. meta is the quiet line at the header's right (the lab's preset).
   tabs show in either variant when given (the editor's generative, misc, kinetic and photo layers, round 3, 2.1).
   THE RAIL'S TOP (plan-2026-11-20-kolbox-everything-left W1.2): what the retired top rail held at its right (the zoom,
   Preview and Export) sits over the header, handed in by the screen through RailTop, so every RightRail on that screen
   (the inspector's many) carries it without each caller passing it. */
export const RailTop = createContext(null)

export default function RightRail({ variant = 'editor', title, titleMenu, meta, actions, tabs, tab, onTab, children }) {
  const top = useContext(RailTop)
  const phone = useMediaQuery('(max-width: 767px)')
  const editorHead = variant === 'editor' && (title || actions) && (
    /* plan 91 5.1 (Figma measured, 2x halved): a line under the tabs, then the title row 48 high, the control row
       centred in it (12 above and below) */
    <div className="border-t border-(--kol-ui-line) px-4 py-3 font-normal" data-rail-header data-rail-head>
      <div className="flex h-(--kol-kolbox-ctl) items-center">
        {/* audit 2026-12-03: every selection's title 13 at KOL's title weight (550): image 18's "Frame" reads 550's ink
            exactly, drawn antialiased. The dropdown's label took MenuTrigger's 11 / 450 before.
            `titleMenu`: the title is a dropdown (his reference 2026-11-19, "Frame is missing dropdown"): KOL's MenuTrigger
            with its chevron (plan 90 4.2) at the control height; -ml-2 keeps the title's text on the rail's 16 line (the
            sections' titles), its box in the padding. `true` draws it with no function yet; a function is its click. */}
        {title && (titleMenu
          ? <MenuTrigger chevron aria-haspopup="menu" onClick={typeof titleMenu === 'function' ? titleMenu : undefined}
              className="-ml-2" data-rail-title><span className="text-[13px] leading-5 font-(--kol-ui-title-weight) text-text">{title}</span></MenuTrigger>
          : <span className="min-w-0 truncate text-[13px] leading-5 font-(--kol-ui-title-weight) text-text" data-rail-title>{title}</span>)}
        {actions && <span className="ml-auto flex shrink-0 items-center gap-2">{actions}</span>}
      </div>
    </div>
  )
  return (
    <Rail variant="kolbox"
      side="right"
      aria-label="Properties"
      header={(top || editorHead || variant !== 'editor' || tabs) && (
        <>
          {top}
          {/* a phone draws no empty header: it was the dead band over the tabs (plan 79 1.1) */}
          {variant === 'editor' ? editorHead : (!phone || title || meta || actions) && <RailHeader variant="kolbox" title={title} subtitle={meta} actions={actions} />}
          {tabs && (
            <div className="flex px-4 pb-3">
              <TabsRow variant="kolbox" tabs={tabs} value={tab} onChange={onTab} className="w-full" />
            </div>
          )}
        </>
      )}
    >
      {/* overflow-x clip (W20.2): an absolute child wider than the rail (a row's hidden tooltip) no longer widens the body,
          so the body never scrolls sideways */}
      {/* audit 2026-12-03: the rows' ink at KOL's label weight (450), not 400: his image 18's "1920" and image 20's "Cover",
          drawn antialiased, read 433 to 435, nearest 450 */}
      <div className={`overflow-x-clip ${variant === 'editor' ? 'font-(--kol-ui-label-weight)' : ''}`}>{children}</div>
    </Rail>
  )
}

/* the zoom field, moved from the retired top rail: the unbordered field reading the editor's live percent (1 = 100%, the
   engine canvas's own), opening MenuZoom. Drawn where an editor canvas is mounted. `className` goes to the field (the
   rail's top draws it plain). */
export function ZoomField({ className = '' }) {
  const scale = useZoom()
  return <Dropdown variant="kolbox" tone="grey" ariaLabel="Zoom" value={`${Math.round(scale * 100)}%`} className={className || undefined} data-zoom menu={(m) => <MenuZoom {...m} zoom={scale} />} />
}

/* The rail's top (W16.6, Figma's right rail measured 2026-11-20, _tmp/2026-11-20-w16/figma-measures.md): row one, 48
   high, the account at the left 12 in, Preview (ghost, text ink) and Export (the kit's primary, in Share's place and at
   its 32 height) at the right 8 in, 4 apart; row two, 24 high, the zoom at the right 8 in, plain text and its chevron in
   the ink as Figma's,
   the field fill only on hover or while its menu is open.
   Plan 59 5.2 (his shot, Figma's top read at 1x): the avatar 24 across, the kolbox control height (Figma's beside its 32
   Share); row two 32 high holds Design and Prototype at the left, 8 in, as Figma's, Prototype greyed and not pressable
   ("even though we dont have prototype now it could be greyd out, indicating location"). */
const RAIL_MODES = [{ value: 'design', label: 'Design' }, { value: 'prototype', label: 'Prototype', disabled: true }]
/* the zoom's look in the rail's second row: plain text and its chevron in the ink, the field fill on hover or while open */
export const RAIL_ZOOM = 'font-sans bg-transparent hover:bg-field aria-expanded:bg-field [&_.kol-dd-caret--kolbox]:text-text'
/* `row`: a screen's own second row in the Editor's place (Write: its three formats at the left, its zoom at the right).
   `preview`: the play button's name (Decks' Present, plan 89 2.3, Figma Slides' Present in the same place).
   `play` (plan 91 9.1, the File screen): the chevron opens Figma's two rows, Present and Preview, the last used ticked,
   and the play button runs that one (../play/play.jsx) */
export function RightRailTop({ zoom = false, row, onPreview, onExport, preview = 'Preview', play = false }) {
  const user = sessionUser()
  const { last } = usePlay()
  const lastLabel = PLAY_ROWS.find((r) => r.value === last).label
  return (
    /* plan 91 5.1, made one cause in the audit 2026-12-03: every tab row in the rail's top hugs its labels and stands 6
       from the next, the File screen's zoom row and the row Type and Deck hand in alike (they touched there) */
    <div className={`${zoom || row ? 'pb-2' : ''} [&_.kol-tabs-track]:gap-1.5 [&_.kol-tabs-track]:bg-transparent! [&_.kol-tabs-tab]:flex-none [&_.kol-tabs-tab]:px-2`} data-rail-top data-rail-head>
      <div className="flex h-12 items-center gap-1 pr-2 pl-3">
        <Tooltip variant="kolbox" asChild label="Account"><span className="flex"><AccountMenu compact initial={(user?.name || user?.email)?.[0]?.toUpperCase() ?? <Icon name="user" size={14} />} src={user?.picture ?? user?.avatar} name="Account" onClick={signIn} /></span></Tooltip>
        <span className="ml-auto flex items-center gap-1">
          {/* Preview is fxr's split button (his, 2026-11-28: "we just made this button, lets insert it here"), as Figma's
              Present beside its Share: the play opens the preview, the arrow its menu */}
          <span className="contents" data-rail-preview>
            <ButtonSplit variant="action" iconOnly="play" iconSize={32} aria-label={preview} tooltip={preview} onClick={onPreview} menuLabel={`${preview} options`}
              onSelect={(r) => r.run?.()} groups={[[{ label: preview, icon: 'play', check: true, run: onPreview }]]}
              {...(play && { 'aria-label': lastLabel, tooltip: lastLabel, menuLabel: 'Play options', onClick: () => runPlay(last), onSelect: (r) => runPlay(r.value), groups: playGroups(last) })} />
          </span>
          <Button variant="kolbox" tone="primary" size="lg" narrow onClick={onExport}>Export</Button>
        </span>
      </div>
      {/* plan 91 5.1: the tabs at the row's top, 8 over the line (Figma's 24 pill, 48 from the rail's top), each tab its
          label 8 in, the next one clear of it */}
      {zoom && <div className="flex h-6 items-center pr-2 pl-1"><TabsRow variant="kolbox" size="md" tabs={RAIL_MODES} value="design" /><span className="flex-1" /><ZoomField className={RAIL_ZOOM} /></div>}
      {row && <div className="flex h-8 items-center pr-2 pl-1">{row}</div>}
    </div>
  )
}

/* THE RIGHT PILL (W2.1, [37]): the undocked state's second pill, RailPill's look at the right: the account chip (signed
   out, it opens Sign in, as the main menu's row), the zoom and Preview. `children` are the floating pieces under it
   (W2.2). */
export function RailPillRight({ onPreview, children }) {
  const user = sessionUser()
  return (
    <div className="pointer-events-none absolute top-3 right-3 bottom-3 z-10 flex flex-col items-end gap-2 *:pointer-events-auto" data-rail-pill-stack="right">
      <div className="kol-kolbox-surface flex h-8 shrink-0 items-center gap-2 rounded-[var(--kol-radius-12)] bg-panel pr-1 pl-2" data-rail-pill="right">
        <Tooltip variant="kolbox" asChild label="Account"><span className="flex"><AccountMenu compact initial={(user?.name || user?.email)?.[0]?.toUpperCase() ?? <Icon name="user" size={14} />} src={user?.picture ?? user?.avatar} name="Account" onClick={signIn} /></span></Tooltip>
        <ZoomField />
        <Button variant="kolbox" tone="ghost" onClick={onPreview}>Preview</Button>
      </div>
      {children}
    </div>
  )
}
