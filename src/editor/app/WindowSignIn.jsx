import { useState } from 'react'
import { Button, Input, ModalDialog } from '@kolkrabbi/kol-component'
import { getLibraryApi, signInLibrary, signUpLibrary, requestInvite, UnauthorizedError } from '../library/libraryApi'

/* SIGN IN, in the kolbox look (plan 56 2.2, 2026-11-27): the window over the screen replaces fxr's old /signin and /join
   pages. Three sides, the old pages' words kept: Sign in (email, password), Create account (an invite link's `?invite=`:
   name, email, password twice), Request an invite (name, email). With no account server named (VITE_FXR_API unset) the
   window says so, as before. */
const SIDES = {
  in: {
    title: 'Sign in', ok: 'Sign in',
    fields: [
      { id: 'email', placeholder: 'Email', type: 'email', autoComplete: 'username' },
      { id: 'password', placeholder: 'Password', type: 'password', autoComplete: 'current-password' },
    ],
    foot: { text: "Don't have an account?", link: 'Sign up', to: (invite) => (invite ? 'join' : 'request') },
  },
  join: {
    title: 'Create account', ok: 'Create',
    fields: [
      { id: 'name', placeholder: 'Name', autoComplete: 'name' },
      { id: 'email', placeholder: 'Email', type: 'email', autoComplete: 'username' },
      { id: 'password', placeholder: 'Create Password', type: 'password', autoComplete: 'new-password' },
      { id: 'confirm', placeholder: 'Confirm Password', type: 'password', autoComplete: 'new-password' },
    ],
    check: (v) => (v.password !== v.confirm ? 'The passwords do not match.' : v.password.length < 8 ? 'The password needs at least 8 characters.' : null),
    foot: { text: 'Already have an account?', link: 'Sign in', to: () => 'in' },
  },
  request: {
    title: 'Request an invite', ok: 'Request',
    fields: [
      { id: 'name', placeholder: 'Name', autoComplete: 'name' },
      { id: 'email', placeholder: 'Email', type: 'email', autoComplete: 'email' },
    ],
    foot: { text: 'Already have an account?', link: 'Sign in', to: () => 'in' },
  },
}

const inviteInUrl = () => new URLSearchParams(window.location.search).get('invite') || ''

/* the link that opened the window (`?invite=`, `?signin`) is spent once it closes, so the next Sign in opens on Sign in */
export function clearLink() {
  const url = new URL(window.location.href)
  if (!url.searchParams.has('invite') && !url.searchParams.has('signin')) return
  url.searchParams.delete('invite'); url.searchParams.delete('signin')
  window.history.replaceState(null, '', url)
}

export default function WindowSignIn({ onClose: close, start }) {
  const onClose = () => { clearLink(); close() }
  const invite = inviteInUrl()
  /* `start` 'up': the sign-up side, Create account from an invite link, else Request an invite (plan 63 6.2) */
  const [side, setSide] = useState(invite ? 'join' : start === 'up' || new URLSearchParams(window.location.search).get('signin') === 'join' ? 'request' : 'in')
  const [vals, setVals] = useState({})
  const [error, setError] = useState('')
  const [done, setDone] = useState('')
  const [busy, setBusy] = useState(false)
  const s = SIDES[side]
  const go = (next) => { setSide(next); setError(''); setDone('') }

  const submit = async (e) => {
    e.preventDefault()
    const v = Object.fromEntries(s.fields.map((f) => [f.id, vals[f.id] ?? '']))
    const bad = s.check?.(v)
    if (bad) { setError(bad); return }
    setBusy(true); setError('')
    try {
      if (side === 'in') { await signInLibrary({ email: v.email.trim(), password: v.password }); onClose() }
      else if (side === 'join') { await signUpLibrary({ invite, name: v.name, email: v.email.trim(), password: v.password }); onClose() }
      else { await requestInvite({ name: v.name, email: v.email.trim() }); setDone('Request sent.') }
    } catch (err) {
      setError(err instanceof UnauthorizedError ? 'Wrong email or password.' : err.message)
    } finally { setBusy(false) }
  }

  if (!getLibraryApi()) {
    return (
      <ModalDialog variant="kolbox" open movable="sign-in" onClose={onClose} title="Sign in"
        footer={<><span className="flex-1" /><Button variant="kolbox" tone="primary" onClick={onClose}>OK</Button></>}>
        <div className="flex flex-col gap-3 px-4 pb-4" data-window="sign-in">
          <p className="text-help text-muted">Accounts are not configured on this build.</p>
        </div>
      </ModalDialog>
    )
  }

  return (
    <ModalDialog variant="kolbox" open movable="sign-in" onClose={onClose} title={s.title}
      footer={(
        <>
          <span className="flex-1" />
          <Button variant="kolbox" onClick={onClose}>Cancel</Button>
          <Button variant="kolbox" tone="primary" type="submit" form="kolbox-sign-in" disabled={busy}>{s.ok}</Button>
        </>
      )}>
      <form id="kolbox-sign-in" onSubmit={submit} className="flex flex-col gap-2 px-4 pb-4" data-window="sign-in" data-side={side}>
        {s.fields.map((f, i) => (
          /* md is the text field (sans; sm is the mono number field); its 4 px side is for a leading icon, so 8 here */
          <Input variant="kolbox" size="md" className="px-2!" key={`${side}-${f.id}`} aria-label={f.placeholder} placeholder={f.placeholder} type={f.type ?? 'text'}
            autoComplete={f.autoComplete} autoFocus={i === 0} value={vals[f.id] ?? ''}
            onChange={(e) => setVals((o) => ({ ...o, [f.id]: e.target.value }))} />
        ))}
        {error && <p className="text-help text-error" role="alert">{error}</p>}
        {done && <p className="text-help text-muted">{done}</p>}
        <p className="text-help text-muted">
          {s.foot.text}{' '}
          <button type="button" className="text-text underline" onClick={() => go(s.foot.to(invite))}>{s.foot.link}</button>
        </p>
      </form>
    </ModalDialog>
  )
}
