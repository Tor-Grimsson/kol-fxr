import { lazy, Suspense, useEffect, useState } from 'react'
import { useMobile } from '@kolkrabbi/kol-component'
import { AppLanding, DemoBar } from '@kolkrabbi/kol-shell'
import { IconIdentity } from '@kolkrabbi/kol-identity'
import { landingPath, leaveToSignIn, signedIn, signedOut, startDemo } from './boot.js'
import Piece from './Piece.jsx'
import { LANDING } from './words.js'

/* THE LANDING (plan 86 1.0): signed out, no app mounted. kol-shell's `AppLanding` (kol-ds-ui plan-2026-12-09-fxr-forks-home
   3.5) in its `stage` variant (review 2026-12-29 P10) on fxr's words (words.js), with a piece from Labs in the middle, another one each visit
   (Piece.jsx). Sign in is the app's window; Try the demo puts the sandbox in place (boot.js startDemo) and loads the app
   under the demo bar. */
const SignIn = lazy(async () => {
  const [{ setLibraryApi }, m] = await Promise.all([import('../editor/library/libraryApi.js'), import('../editor/app/WindowSignIn.jsx')])
  setLibraryApi(import.meta.env.VITE_FXR_API)
  return m
})
/* fxr's own mark, the one Home's rail and the tab wear (plan 101 W1), in place of the wave */
const mark = <IconIdentity name="fxr" size={32} className="kol-icon-hairline shrink-0" />
export default function Landing() {
  const phone = useMobile()
  const [App, setApp] = useState(null)
  const q = new URLSearchParams(window.location.search)
  const [signingIn, setSigningIn] = useState(q.has('signin') || q.has('invite'))
  /* the plain address; `?signin`, `?invite=` and `?piece=` stay */
  useEffect(() => {
    const keep = new URLSearchParams()
    for (const k of ['signin', 'invite', 'piece']) if (q.has(k)) keep.set(k, q.get(k))
    const to = `${landingPath()}${keep.toString() ? `?${keep}` : ''}`
    if (window.location.pathname + window.location.search + window.location.hash !== to) window.history.replaceState(null, '', to)
  }, []) // eslint-disable-line react-hooks/exhaustive-deps
  const tryDemo = async () => { startDemo(); window.history.replaceState(null, '', '/'); const m = await import('../App.jsx'); setApp(() => m.default) }
  /* opened from the menu by someone signed in, or in the Mac app, Sign in is the way back into the app */
  const signIn = () => { if (import.meta.env.DEV || signedOut()) setSigningIn(true); else window.location.assign(signedIn() ? '/' : '/?signin') }
  const closeSignIn = () => { if (signedIn()) window.location.replace('/'); else setSigningIn(false) }

  if (App) return <div className="flex h-full flex-col"><DemoBar phone={phone} {...LANDING.demo} onAction={leaveToSignIn} /><div className="relative min-h-0 flex-1"><App /></div></div>
  return (
    <AppLanding variant="stage" {...LANDING.page} mark={mark} stage={<Piece />} headerAction={{ label: 'Sign in', onClick: signIn }}
      actions={[{ label: 'Try the demo', primary: true, onClick: tryDemo, 'data-try-demo': true }]}>
      {signingIn && <Suspense fallback={null}><SignIn onClose={closeSignIn} /></Suspense>}
    </AppLanding>
  )
}
