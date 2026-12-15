import { lazy, Suspense, useEffect, useState } from 'react'
import { useMediaQuery } from '@kolkrabbi/kol-component'
import { AppLanding, DemoBar } from '@kolkrabbi/kol-shell'
import Icon from '../editor/ui/Icon.jsx'
import { LANDING_PATH, leaveToSignIn, signedIn, startDemo } from './boot.js'
import { LANDING } from './words.js'

/* THE LANDING (plan 86 1.0): signed out, no app mounted. kol-shell's `AppLanding` (kol-ds-ui plan-2026-12-09-fxr-forks-home
   3.5) on fxr's words (words.js); fxr's own in `_local/retired/109-landing/`. Sign in is the app's window; Try the demo
   puts the sandbox in place (boot.js startDemo) and loads the app under the demo bar. */
const SignIn = lazy(async () => {
  const [{ setLibraryApi }, m] = await Promise.all([import('../editor/library/libraryApi.js'), import('../editor/app/WindowSignIn.jsx')])
  setLibraryApi(import.meta.env.VITE_FXR_API)
  return m
})
const mark = <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-track bg-accent-primary text-(--kol-accent-on-primary)"><Icon name="wave" size={16} /></span>
export default function Landing() {
  const phone = useMediaQuery('(max-width: 767px)')
  const [App, setApp] = useState(null)
  const q = new URLSearchParams(window.location.search)
  const [signingIn, setSigningIn] = useState(q.has('signin') || q.has('invite'))
  /* the plain address; `?signin` and `?invite=` stay */
  useEffect(() => {
    const keep = new URLSearchParams()
    for (const k of ['signin', 'invite']) if (q.has(k)) keep.set(k, q.get(k))
    const to = `${LANDING_PATH}${keep.toString() ? `?${keep}` : ''}`
    if (window.location.pathname + window.location.search + window.location.hash !== to) window.history.replaceState(null, '', to)
  }, []) // eslint-disable-line react-hooks/exhaustive-deps
  const tryDemo = async () => { startDemo(); window.history.replaceState(null, '', '/'); const m = await import('../App.jsx'); setApp(() => m.default) }
  const signIn = () => setSigningIn(true), closeSignIn = () => { if (signedIn()) window.location.replace('/'); else setSigningIn(false) }

  if (App) return <div className="flex h-full flex-col"><DemoBar phone={phone} {...LANDING.demo} onAction={leaveToSignIn} /><div className="relative min-h-0 flex-1"><App /></div></div>
  return (
    <AppLanding {...LANDING.page} mark={mark} headerAction={{ label: 'Sign in', onClick: signIn }}
      actions={[{ label: 'Try the demo', primary: true, onClick: tryDemo, 'data-try-demo': true }, { label: 'Sign in', onClick: signIn }]}>
      {signingIn && <Suspense fallback={null}><SignIn onClose={closeSignIn} /></Suspense>}
    </AppLanding>
  )
}
