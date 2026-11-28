import { useEffect, useRef, useState } from 'react'
import { Avatar, Button, Input, LabeledControl } from '@kolkrabbi/kol-component'
import LabeledControlSection from '../../nav/LabeledControlSection.jsx'
import Icon from '../../ui/Icon.jsx'
import { useAccount, updateAccount, mintInvite, listInviteRequests, inviteFromRequest } from '../../library/libraryApi.js'

/* PROFILE (plan 56, 2026-11-27; the user: "can i set profile picture when im signed in?"): Settings' first section while
   signed in (then Invites), carried from fxr's old Account tab (`_tmp/2026-11-27-host-hub/src/components/AccountPanel.jsx`) into kolbox's
   kit. The picture (click to choose one; hover shows an × that removes it), the name (saved on Enter or leaving the
   field) and the email. Every change goes straight to the account (PATCH /api/me). Signed out, nothing is drawn. */

/* a picked photo → a 256px square webp data URL (centre crop), small enough for the account row */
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

export default function Profile() {
  const account = useAccount()
  const fileRef = useRef(null)
  const [name, setName] = useState(account?.name ?? '')
  const [error, setError] = useState('')
  useEffect(() => { setName(account?.name ?? '') }, [account?.name])
  if (!account) return null
  const run = async (fn) => { setError(''); try { await fn() } catch (err) { setError(err.message) } }
  const saveName = () => { if (name.trim() !== (account.name ?? '')) run(() => updateAccount({ name })) }
  const pickAvatar = (e) => { const f = e.target.files?.[0]; e.target.value = ''; if (f) run(async () => updateAccount({ avatar: await toAvatar(f) })) }
  return (
    <>
    <LabeledControlSection variant="kolbox" label="Profile">
      <LabeledControl variant="kolbox" horizontal label="Picture" labelWidth={160}>
        <div className="flex min-w-0 flex-1 items-center gap-2" data-profile-picture>
          {account.avatar
            ? (
              <button type="button" aria-label="Remove picture" className="group relative cursor-pointer rounded-full" onClick={() => run(() => updateAccount({ avatar: null }))}>
                <Avatar size="sm" initial="" src={account.avatar} alt={account.name} />
                <span className="absolute inset-0 flex items-center justify-center rounded-full bg-dim text-text opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100"><Icon name="x" /></span>
              </button>
            )
            : <Icon name="user" />}
          <Button variant="kolbox" onClick={() => fileRef.current?.click()}>Upload</Button>
          <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={pickAvatar} />
        </div>
      </LabeledControl>
      <LabeledControl variant="kolbox" horizontal label="Name" labelWidth={160}>
        {/* the 24 field the other Settings rows use; its value is mono by default (a number field), a name reads in sans */}
        <Input variant="kolbox" aria-label="Name" className="min-w-0 flex-1 [&_.kol-input-value]:font-sans" value={name} onChange={(e) => setName(e.target.value)} onBlur={saveName} onKeyDown={(e) => { if (e.key === 'Enter') e.currentTarget.blur() }} />
      </LabeledControl>
      <LabeledControl variant="kolbox" horizontal label="Email" labelWidth={160}>
        <span className="min-w-0 flex-1 truncate text-label text-text">{account.email}</span>
      </LabeledControl>
      {error && <p className="text-help text-error" role="alert">{error}</p>}
    </LabeledControlSection>
    <Invites />
    </>
  )
}

/* INVITES (2026-11-28, carried from the old Account tab's Invites): a new invite link, and the open requests from
   people who asked for one (Request an invite), each turned into its own link. A link is shown to copy; nothing is sent. */
function Invites() {
  const account = useAccount()
  const [link, setLink] = useState(null)
  const [requests, setRequests] = useState([])
  const [links, setLinks] = useState({})
  const [error, setError] = useState('')
  useEffect(() => { if (account) listInviteRequests().then(setRequests).catch(() => setRequests([])) }, [account?.id])
  if (!account) return null
  const run = async (fn) => { setError(''); try { await fn() } catch (err) { setError(err.message) } }
  const linkField = (url) => <Input variant="kolbox" aria-label="Invite link" readOnly value={url} onFocus={(e) => e.target.select()} className="min-w-0 flex-1 [&_.kol-input-value]:font-sans" />
  return (
    <LabeledControlSection variant="kolbox" label="Invites">
      <LabeledControl variant="kolbox" horizontal label="Invite" labelWidth={160}>
        <Button variant="kolbox" className="min-w-0 flex-1" onClick={() => run(async () => setLink((await mintInvite()).url))}>New invite link</Button>
      </LabeledControl>
      {link && <LabeledControl variant="kolbox" horizontal label="Link" labelWidth={160}>{linkField(link)}</LabeledControl>}
      {requests.map((r) => (
        <LabeledControl variant="kolbox" horizontal key={r.id} label={r.name || r.email} labelWidth={160}>
          {links[r.id]
            ? linkField(links[r.id])
            : (
              <span className="flex min-w-0 flex-1 items-center gap-2">
                {r.name && <span className="min-w-0 truncate text-help text-muted">{r.email}</span>}
                <Button variant="kolbox" className="ml-auto" onClick={() => run(async () => { const l = await inviteFromRequest(r.id); setLinks((m) => ({ ...m, [r.id]: l.url })) })}>Invite</Button>
              </span>
            )}
        </LabeledControl>
      ))}
      {error && <p className="text-help text-error" role="alert">{error}</p>}
    </LabeledControlSection>
  )
}
