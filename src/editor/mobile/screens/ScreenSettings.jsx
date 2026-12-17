import { Dropdown, ToggleSwitch } from '@kolkrabbi/kol-component'
import { ScreenSettings as KolScreenSettings } from '@kolkrabbi/kol-shell'
import { PhoneControls, useHubSections } from '../../shell/windows/WindowSettings.jsx'
import { useAccount } from '../../library/libraryApi.js'
import Profile from '../../shell/windows/Profile.jsx'

/* SETTINGS ON A PHONE (plan 63 6.1, frame 3150): a full screen over the tab bar. MobileNavBar (Settings, Done), the
   account (MobileProfileRow, or Not signed in), then the desktop Settings' own sections in its order (the same list,
   WindowSettings useHubSections), each a MobileSectionHeader over MobileSettingsRow, the control at the right; the
   account's rows last, as drawn: the desktop's Profile and Invites rows, signed in only. Done closes it, back to the
   screen it was opened from. `tab` 'invites' (the file view's Invite) opens it on the account's rows.
   The screen is kol-shell's `ScreenSettings` (fxr-48); this file keeps the sections, the account and its rows, and hands
   the rows KOL's controls at the finger's size. fxr's screen is in `_local/retired/102-fxr-48-to-kol/`. The account's rows
   are the desktop's Profile on KOL's SettingsAccount, at the finger's size (kol-ds-ui plan-2026-12-09-fxr-forks-home 3.16). */

/* every control is KOL's at the finger's size: the sections' through PhoneControls, the account's in SettingsAccount */
const opts = (options) => options.map((o) => (typeof o === 'object' ? o : { value: o, label: String(o) }))
const CONTROLS = {
  Switch: ({ label, on, onChange, disabled }) => <ToggleSwitch size="touch" aria-label={label} checked={on} onChange={onChange} disabled={disabled} />,
  Choice: ({ label, options, value, onChange }) => { const list = opts(options); return <Dropdown ariaLabel={label} options={list} value={value} onChange={(v) => onChange?.(list.find((o) => String(o.value) === String(v))?.value ?? v)} /> },
}

export default function ScreenSettings({ onClose, tab }) {
  const account = useAccount()
  const sections = useHubSections()
  /* with an account, to its rows; signed out, fxr's sign-in (the shell's own event, app/SettingsHost) */
  const onProfile = (rows) => (account ? rows?.scrollIntoView({ behavior: 'smooth' }) : window.dispatchEvent(new CustomEvent('kolbox:sign-in', { detail: {} })))
  /* one layer above the screen it opens over (plan 102 3.3): the Randomiser's phone rail is a modal at the same z-50,
     portalled after this, and lay over Done, so Settings opened from its More could not be left */
  return (
    <PhoneControls.Provider value={CONTROLS}>
      <div className="relative z-60">
        <KolScreenSettings account={account} sections={sections} accountRows={account && <Profile touch />}
          onClose={onClose} onProfile={onProfile} toAccount={tab === 'invites'} />
      </div>
    </PhoneControls.Provider>
  )
}
