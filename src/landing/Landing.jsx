import { lazy, Suspense, useEffect, useState } from 'react'
import { Button, useMediaQuery } from '@kolkrabbi/kol-component'
import Icon from '../editor/ui/Icon.jsx'
import { LANDING_PATH, leaveToSignIn, signedIn, startDemo } from './boot.js'

/* THE LANDING (plan 86 1.0, his 2026-12-03: "we should have a landing page, saying, blablab this is fxr. and \"do you
   want a demo\""): what the plain address draws for someone signed out, with no app mounted. What fxr is, the apps'
   own stills (public/previews/apps/, `pnpm stills`), Sign in and Try the demo. A PROPOSAL for his pick: the words, the
   pictures and the look are his to change.
   Sign in is the app's own window (app/WindowSignIn.jsx), loaded on the press; signed in, the page loads again and the
   app opens on Home. `?signin` and an invite link (`?invite=`) open it on load, as SettingsHost does in the app.
   Try the demo puts the sandbox in place (boot.js startDemo), then loads the app under the demo bar. */
const SignIn = lazy(async () => {
  const [{ setLibraryApi }, m] = await Promise.all([import('../editor/library/libraryApi.js'), import('../editor/app/WindowSignIn.jsx')])
  setLibraryApi(import.meta.env.VITE_FXR_API)
  return m
})

const STILLS = [
  { label: 'Home', still: '/previews/apps/home.png', text: 'Every file you make, in one library.' },
  { label: 'Labs', still: '/previews/apps/labs.png', text: 'One generator or effect, every control in reach.' },
  { label: 'Monitor', still: '/previews/apps/monitor.png', text: 'Video modules, patched with cables.' },
  { label: 'Type', still: '/previews/apps/type.png', text: 'Letters drawn from a centre line and a nib.' },
  { label: 'Write', still: '/previews/apps/write.png', text: 'Text and code, kept with your files.' },
  { label: 'Tuner', still: '/previews/apps/tuner.png', text: 'A form rebuilt from circles and straight lines.' },
]

const mark = <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-track bg-accent-primary text-(--kol-accent-on-primary)"><Icon name="wave" size={16} /></span>

/* THE DEMO BAR (1.0b): over every screen of the demo, saying so and offering Sign in. On a desk it stands where the tab
   bar stood, above the frame; on a phone in the top 47 the phone's screens leave empty (MobileScreen). */
function DemoBar({ phone }) {
  if (phone) return (
    <div className="fixed inset-x-0 top-0 z-[60] flex h-[47px] items-center justify-between gap-3 bg-accent-tint px-4 font-sans text-[15px] leading-5 text-surface-on-primary" data-demo-bar>
      <span>Demo. Nothing here is kept.</span>
      <Button size="lg" variant="bare" onClick={leaveToSignIn}>Sign in</Button>
    </div>
  )
  return (
    <div className="relative z-[60] flex h-8 shrink-0 items-center gap-3 bg-accent-tint px-3 font-sans text-label text-surface-on-primary" data-demo-bar>
      <span className="min-w-0 flex-1 truncate">This is the demo. Nothing you make here is kept.</span>
      <Button variant="kolbox" tone="primary" onClick={leaveToSignIn}>Sign in</Button>
    </div>
  )
}

/* a button at the place's size: the desk's kolbox Button, the phone's 44 (KOL's Button at lg, plan 79) */
const Act = ({ phone, primary, ...p }) => (phone
  ? <Button size="lg" {...(primary ? { variant: 'accent' } : { tone: 'grey' })} className="px-5" {...p} />
  : <Button variant="kolbox" tone={primary ? 'primary' : undefined} {...p} />)

export default function Landing() {
  const phone = useMediaQuery('(max-width: 767px)')
  const [App, setApp] = useState(null)
  const q = new URLSearchParams(window.location.search)
  const [signingIn, setSigningIn] = useState(q.has('signin') || q.has('invite'))
  /* the landing's address is the plain one (1.2): an app address left from the demo or a link goes; `?signin` and
     `?invite=` stay for the window */
  useEffect(() => {
    const keep = new URLSearchParams()
    for (const k of ['signin', 'invite']) if (q.has(k)) keep.set(k, q.get(k))
    const to = `${LANDING_PATH}${keep.toString() ? `?${keep}` : ''}`
    if (window.location.pathname + window.location.search + window.location.hash !== to) window.history.replaceState(null, '', to)
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  const tryDemo = async () => {
    startDemo()
    window.history.replaceState(null, '', '/')
    const m = await import('../App.jsx')
    setApp(() => m.default)
  }
  /* the window closes on Cancel and on a sign-in; signed in, the page loads again on the account (1.1) */
  const closeSignIn = () => { if (signedIn()) window.location.replace('/'); else setSigningIn(false) }

  if (App) return (
    <div className="flex h-full flex-col">
      <DemoBar phone={phone} />
      <div className="relative min-h-0 flex-1"><App /></div>
    </div>
  )

  return (
    <div className="flex h-dvh flex-col overflow-hidden bg-surface-primary font-sans text-surface-on-primary antialiased" data-screen="landing-signed-out">
      <header className="mx-auto flex h-16 w-full max-w-[1200px] shrink-0 items-center gap-3 px-5">
        {mark}
        <span className="flex-1 text-title">fxr</span>
        <Act phone={phone} onClick={() => setSigningIn(true)}>Sign in</Act>
      </header>
      <main className="mx-auto flex min-h-0 w-full max-w-[1200px] flex-1 flex-col px-5">
        <section className="flex shrink-0 flex-col items-start gap-5 pt-4 pb-6 md:pt-10 md:pb-10">
          <h1 className="max-w-[16ch] text-[36px] leading-[40px] font-medium tracking-[-0.02em] md:text-[56px] md:leading-[60px]">Images, motion and type, made in the browser.</h1>
          <p className="max-w-[56ch] text-[16px] leading-6 text-oq-64">fxr is Kolkrabbi&rsquo;s own tool. A design editor, a bench for generative work and effects, a type lab, a rack of video modules and a writer, all on one library of files.</p>
          <div className="flex flex-wrap items-center gap-2 pt-2">
            <Act phone={phone} primary onClick={tryDemo} data-try-demo>Try the demo</Act>
            <Act phone={phone} onClick={() => setSigningIn(true)}>Sign in</Act>
          </div>
          <p className="text-help text-oq-64">The demo opens with 14 example files. Nothing you make in it is kept.</p>
        </section>
        <section className="grid min-h-0 flex-1 grid-cols-3 grid-rows-2 gap-x-4 gap-y-4 pb-6 lg:grid-cols-6 lg:grid-rows-1" aria-label="What is in it">
          {STILLS.map((s) => (
            <figure key={s.label} className="flex min-h-0 flex-col gap-3">
              <img src={s.still} alt={`${s.label} in fxr`} loading="lazy" className="min-h-0 w-full flex-1 rounded-modal bg-surface-secondary object-cover" />
              <figcaption className="flex shrink-0 flex-col gap-1">
                <span className="font-mono text-[11px] leading-4 text-surface-on-primary uppercase">{s.label}</span>
                <span className="text-label text-oq-64 max-md:hidden">{s.text}</span>
              </figcaption>
            </figure>
          ))}
        </section>
      </main>
      <footer className="mx-auto w-full max-w-[1200px] shrink-0 px-5 pb-6 text-help text-oq-64">Made by Kolkrabbi. Accounts are by invite.</footer>
      {signingIn && <Suspense fallback={null}><SignIn onClose={closeSignIn} /></Suspense>}
    </div>
  )
}
