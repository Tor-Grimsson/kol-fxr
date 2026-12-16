import { useState } from 'react'
import { WindowSignIn as KolWindowSignIn } from '@kolkrabbi/kol-shell'
import { getLibraryApi, requestInvite } from '../library/libraryApi'
import { connection } from '../library/connection.js'

/* SIGN IN (plan 56 2.2, 2026-11-27; the window is KOL's WindowSignIn since kol-ds-ui plan-2026-12-09-fxr-forks-home 3.16): the window over the screen replaces fxr's old /signin and /join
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
  const [done, setDone] = useState('')
  const s = SIDES[side]
  const go = (next) => { setSide(next); setDone('') }

  if (!getLibraryApi()) return <KolWindowSignIn title="Sign in" notice="Accounts are not configured on this build." onClose={onClose} />

  const submit = async (v) => {
    /* signing in and creating an account go through the one connection (ticket SignInProtocol-fxr); asking for an invite
       signs no one in, so it stays the API's own call */
    if (side === 'in') { await connection.signIn({ email: v.email, password: v.password }); onClose() }
    else if (side === 'join') { await connection.signIn({ invite, name: v.name, email: v.email, password: v.password }); onClose() }
    else { await requestInvite({ name: v.name, email: v.email.trim() }); setDone('Request sent.') }
  }
  return (
    <KolWindowSignIn side={side} title={s.title} fields={s.fields} okLabel={s.ok} check={s.check} done={done} onSubmit={submit}
      footer={{ text: s.foot.text, link: s.foot.link, onPress: () => go(s.foot.to(invite)) }} onClose={onClose} />
  )
}
