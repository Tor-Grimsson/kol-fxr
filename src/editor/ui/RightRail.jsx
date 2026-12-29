import { AccountMenu, MenuDropdown, Tooltip } from '@kolkrabbi/kol-component'
import { EditorRightRail, RailPillRight, RailTop, RAIL_ZOOM, RightRailTop as KolRightRailTop } from '@kolkrabbi/kol-shell'
import { sessionUser } from '../files/account.js'
import { signIn } from '../app/SettingsHost.jsx'
import MenuZoom from './MenuZoom.jsx'
import { useZoom } from '../shell/zoomStore.js'
import Icon from './Icon.jsx'
import { PLAY_ROWS, playGroups, runPlay, usePlay } from '../play/play.jsx'

/* The right rail is kol-shell's `EditorRightRail` (kol-ds-ui plan-2026-12-09-fxr-forks-home 3.4); fxr hands in its
   account, its zoom and its play rows. fxr's drawing is in `_local/retired/108-right-rail/`. */
export { RailTop, RAIL_ZOOM }
/* on touch the tabs' words are 16, so the row's cells give up side space or the last one is cut at 240 (review 2026-12-29 P48) */
export default function RightRail(props) {
  return <div className="contents pointer-coarse:[&_[role=tablist].kol-tabs-track--sm_.kol-tabs-tab]:px-1"><EditorRightRail {...props} /></div>
}

/* the zoom field: the editor's live percent (1 = 100%), opening MenuZoom */
export function ZoomField({ className = '' }) {
  const scale = useZoom()
  return <MenuDropdown fused={false} variant="primary" ariaLabel="Zoom" value={`${Math.round(scale * 100)}%`} className={className || undefined} data-zoom menu={(m) => <MenuZoom {...m} zoom={scale} />} />
}

/* the account chip at the rail top's left: here, and in kol-folio's writer through its host (Write.jsx) */
export function AccountChip() {
  const user = sessionUser()
  return <Tooltip asChild label="Account"><span className="flex"><AccountMenu compact initial={(user?.name || user?.email)?.[0]?.toUpperCase() ?? <Icon name="user" size={14} />} src={user?.picture ?? user?.avatar} name="Account" onClick={signIn} /></span></Tooltip>
}

/* `play` (the File screen): the split runs the last used of Present and Preview, its chevron the two rows */
export function RightRailTop({ zoom = false, play = false, ...props }) {
  const { last } = usePlay()
  const label = PLAY_ROWS.find((r) => r.value === last).label
  return <KolRightRailTop account={<AccountChip />} zoom={zoom && <ZoomField className={RAIL_ZOOM} />}
    play={play && { label, groups: playGroups(last), onClick: () => runPlay(last), onSelect: (r) => runPlay(r.value) }} {...props} />
}

/* the minimized UI's right stack: kol-shell's, the screen's rail floating whole under its RailTop (MinimizedUI-fxr) */
export { RailPillRight }
