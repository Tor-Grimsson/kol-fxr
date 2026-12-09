import { useEffect, useRef, useState } from 'react'
import { Button, Dropdown, ToggleSwitch } from '@kolkrabbi/kol-component'
import { MobileSettingsRow, ScreenSettings as KolScreenSettings } from '@kolkrabbi/kol-shell'
import { PhoneControls, useHubSections } from '../../shell/windows/WindowSettings.jsx'
import { inviteFromRequest, listInviteRequests, mintInvite, updateAccount, useAccount } from '../../library/libraryApi.js'

/* SETTINGS ON A PHONE (plan 63 6.1, frame 3150): a full screen over the tab bar. MobileNavBar (Settings, Done), the
   account (MobileProfileRow, or Not signed in), then the desktop Settings' own sections in its order (the same list,
   WindowSettings useHubSections), each a MobileSectionHeader over MobileSettingsRow, the control at the right; the
   account's rows last, as drawn: the desktop's Profile and Invites rows, signed in only. Done closes it, back to the
   screen it was opened from. `tab` 'invites' (the file view's Invite) opens it on the account's rows.
   The screen is kol-shell's `ScreenSettings` (fxr-48); this file keeps the sections, the account and its rows, and hands
   the rows KOL's controls at the finger's size. fxr's screen is in `_local/retired/102-fxr-48-to-kol/`. */

/* every control is KOL's at the finger's size: the sections' through PhoneControls, the account's below */
const opts = (options) => options.map((o) => (typeof o === 'object' ? o : { value: o, label: String(o) }))
const CONTROLS = {
  Switch: ({ label, on, onChange, disabled }) => <ToggleSwitch size="touch" aria-label={label} checked={on} onChange={onChange} disabled={disabled} />,
  Choice: ({ label, options, value, onChange }) => { const list = opts(options); return <Dropdown ariaLabel={label} options={list} value={value} onChange={(v) => onChange?.(list.find((o) => String(o.value) === String(v))?.value ?? v)} /> },
}
const FIELD = 'h-11 w-44 min-w-0 rounded-[10px] bg-(--kol-oq-08) px-3 text-[15px] leading-[18px] text-surface-on-primary outline-none'
const Press = (props) => <Button size="lg" {...props} />

/* a picked photo → a 256 square webp (the desktop Profile's own) */
function toAvatar(file) {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => {
      const s = Math.min(img.width, img.height)
      const c = document.createElement('canvas')
      c.width = c.height = 256
      c.getContext('2d').drawImage(img, (img.width - s) / 2, (img.height - s) / 2, s, s, 0, 0, 256, 256)
      URL.revokeObjectURL(img.src)
      resolve(c.toDataURL('image/webp', 0.85))
    }
    img.onerror = reject
    img.src = URL.createObjectURL(file)
  })
}

function AccountRows({ account }) {
  const fileRef = useRef(null)
  const [name, setName] = useState(account.name ?? '')
  const [link, setLink] = useState(null)
  const [requests, setRequests] = useState([])
  const [links, setLinks] = useState({})
  const [error, setError] = useState('')
  useEffect(() => { setName(account.name ?? '') }, [account.name])
  useEffect(() => { listInviteRequests().then(setRequests).catch(() => setRequests([])) }, [account.id])
  const run = async (fn) => { setError(''); try { await fn() } catch (err) { setError(err.message) } }
  const saveName = () => { if (name.trim() !== (account.name ?? '')) run(() => updateAccount({ name })) }
  const pick = (e) => { const f = e.target.files?.[0]; e.target.value = ''; if (f) run(async () => updateAccount({ avatar: await toAvatar(f) })) }
  const linkField = (url) => <input aria-label="Invite link" readOnly value={url} onFocus={(e) => e.target.select()} className={FIELD} />
  return (
    <>
      <MobileSettingsRow label="Picture">
        <span className="flex items-center gap-2">
          {account.avatar && <Press onClick={() => run(() => updateAccount({ avatar: null }))}>Remove</Press>}
          <Press onClick={() => fileRef.current?.click()}>Upload</Press>
          <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={pick} />
        </span>
      </MobileSettingsRow>
      <MobileSettingsRow label="Name">
        <input aria-label="Name" className={FIELD} value={name} onChange={(e) => setName(e.target.value)} onBlur={saveName} onKeyDown={(e) => { if (e.key === 'Enter') e.currentTarget.blur() }} />
      </MobileSettingsRow>
      <MobileSettingsRow label="Email"><span className="truncate text-[15px] leading-[18px] text-oq-64">{account.email}</span></MobileSettingsRow>
      <MobileSettingsRow label="Invite"><Press onClick={() => run(async () => setLink((await mintInvite()).url))}>New invite link</Press></MobileSettingsRow>
      {link && <MobileSettingsRow label="Link">{linkField(link)}</MobileSettingsRow>}
      {requests.map((r) => (
        <MobileSettingsRow key={r.id} label={r.name || r.email}>
          {links[r.id] ? linkField(links[r.id]) : <Press onClick={() => run(async () => { const l = await inviteFromRequest(r.id); setLinks((m) => ({ ...m, [r.id]: l.url })) })}>Invite</Press>}
        </MobileSettingsRow>
      ))}
      {error && <p className="m-0 text-[13px] leading-[16px] text-ui-error" role="alert">{error}</p>}
    </>
  )
}

export default function ScreenSettings({ onClose, tab }) {
  const account = useAccount()
  const sections = useHubSections()
  /* with an account, to its rows; signed out, fxr's sign-in (the shell's own event, app/SettingsHost) */
  const onProfile = (rows) => (account ? rows?.scrollIntoView({ behavior: 'smooth' }) : window.dispatchEvent(new CustomEvent('kolbox:sign-in', { detail: {} })))
  return (
    <PhoneControls.Provider value={CONTROLS}>
      <KolScreenSettings account={account} sections={sections} accountRows={account && <AccountRows account={account} />}
        onClose={onClose} onProfile={onProfile} toAccount={tab === 'invites'} />
    </PhoneControls.Provider>
  )
}
