import { useEffect, useRef } from 'react'
import { gsap } from 'gsap'
import { Draggable } from 'gsap/Draggable'
import { InertiaPlugin } from 'gsap/InertiaPlugin'
import { IconLoader } from '@kolkrabbi/kol-icons'
import MobileAnnouncementCard from '../MobileAnnouncementCard.jsx'

gsap.registerPlugin(Draggable, InertiaPlugin)

/* THE APP CAROUSEL (plan 63 8.1; his reference, GSAP's infinite card slider): the landing's (ScreenLanding, and the
   desk's demo at #/dev/splash), never on Recents: a row of cards that loops with no end, one an app in the left rail's order with its label and icon (KolboxView
   SPACES). A card is the Got it card's own parts, the picture box (the app's still: off a desk the phone's screen,
   public/previews/apps/phone/, 390 by 844 drawn whole in the box; on a desk the desk's, public/previews/apps/; both
   reshot by `pnpm stills`, plan 77 7.1) and the title (MobileAnnouncementCard compact, 200 by 241); the centre card is
   full size, its neighbours smaller and dimmer.
   As the reference: a paused looping timeline, one second a card, whose playhead a Draggable moves (a sideways drag
   only; the row is `touch-action: pan-y`, so the page takes an up or down drag), with a throw (InertiaPlugin) that snaps to a card; with reduced
   motion the release snaps with no throw. Every card is laid out from the playhead alone, its place `i - playhead`
   wrapped into the loop, so a card crosses the seam out of sight and nothing jumps. A tap on the centre card opens its
   app, on a side card brings it to the centre. `large`: the card at its full 344, the next one 330 along.
   `desk`: File opens the editor; on a phone it opens the Designs list (a phone views designs, W7). */
const APPS = [
  { label: 'Home', icon: 'home-01', still: '/previews/apps/home.png', phone: '/previews/apps/phone/home.png', to: '#/home' },
  { label: 'File', icon: 'file', still: '/previews/apps/file.png', phone: '/previews/apps/phone/file.png', to: '#/home/designs' },
  { label: 'Labs', icon: 'globe', still: '/previews/apps/labs.png', phone: '/previews/apps/phone/labs.png', to: '#/labs' },
  { label: 'Morph', icon: 'swap', still: '/previews/apps/morph.png', phone: '/previews/apps/phone/morph.png', to: '#/morph' },
  { label: 'Randomiser', icon: 'refresh', still: '/previews/apps/randomiser.png', phone: '/previews/apps/phone/randomiser.png', to: '#/randomiser' },
  { label: 'Monitor', icon: 'rack-h', still: '/previews/apps/monitor.png', phone: '/previews/apps/phone/monitor.png', to: '#/monitor' },
  { label: 'Write', icon: 'file-pen', still: '/previews/apps/write.png', phone: '/previews/apps/phone/write.png', to: '#/write' },
  /* the type lab (plan 68 2.1) */
  { label: 'Type', icon: 'type', still: '/previews/apps/type.png', phone: '/previews/apps/phone/type.png', to: '#/type' },
  /* the Tuner (plan 72 2.1) */
  { label: 'Tuner', icon: 'bezier', still: '/previews/apps/tuner.png', phone: '/previews/apps/phone/tuner.png', to: '#/tune' },
]
/* the card's width by where it is drawn: the phone's row 200, the phone's landing 344, the desk's landing as big as the
   window's height lets it be (his, 2026-11-28: "give me bigger cards"), 62% of it and never over 640. The card is its
   width plus 41 high (16, the square picture, 20, the 21 title, 16; the desk's title is 28, so plus 48); the next card
   stands a little under one width along. */
/* the phone's landing card (plan 79 1.4): 72 % of the display high, its picture the phone still's 390 by 844, the card that
   picture's width and 16 a side; the title row is 41, the card's padding 32 */
const PHONE_H = () => Math.round(window.innerHeight * 0.72)
const widthOf = (large, desk) => (desk ? Math.round(Math.min(640, window.innerHeight * 0.62)) : large ? Math.round((PHONE_H() - 73) * 390 / 844 + 32) : 200)
/* `items`: what the row holds, [{ id?, label, icon?, still?, to? | run? }]; the apps when none is given (the landing's
   picker hands in a library group's files instead). `api`: a ref the row fills with { step(n), open() }, so the landing's arrows
   and keys can move it a card at a time and its button can open the centre card. */
/* a phone's landing holds the phone's places only (plan 80 1.1): Home, File, Labs, Randomiser; the desk keeps all nine */
const PHONE_APPS = APPS.filter((a) => ['Home', 'File', 'Labs', 'Randomiser'].includes(a.label))
export default function AppCarousel({ large = false, desk = false, items = desk ? APPS : PHONE_APPS, api, onCentre }) {
  /* `onCentre(item)`: called when another card comes to the centre (the landing's breadcrumb reads it) */
  const centred = useRef(onCentre); centred.current = onCentre
  const N = items.length
  const W = widthOf(large, desk)
  const H = !desk && large ? PHONE_H() : W + (desk ? 48 : 41)
  const row = useRef(null)
  useEffect(() => {
    /* the next card stands a little under one width along; on a desk the cards are big and keep the composition they had
       when small (his, 2026-11-28: "I said cards bigger, not the composition… I wanted overlap"): five in view, a card
       every 23% of the window, so each lies over the next, the centre one on top */
    const wrap = gsap.utils.wrap(-N / 2, N / 2)
    const STEP = desk ? Math.round(window.innerWidth * 0.23) : Math.round(widthOf(large, desk) * 0.96)
    const cards = gsap.utils.toArray(row.current.querySelectorAll('[data-app]'))
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    /* each card from the playhead: its distance from the centre, d, sets where it stands, its size and its ink */
    let at = -1
    const layout = () => {
      const t = loop.time()
      const now = ((Math.round(t) % N) + N) % N
      if (now !== at) { at = now; centred.current?.(items[now]) }
      cards.forEach((el, i) => {
        const d = wrap(i - t)
        const a = Math.min(Math.abs(d), 2)
        /* lying over each other, the desk's cards dim by brightness and stay solid, so none shows through another */
        const dim = 1 - 0.5 * Math.min(a, 1)
        /* a long row (a library group) keeps only the cards near the centre in the picture */
        const far = Math.abs(d) > 3.5
        el.style.visibility = far ? 'hidden' : ''
        if (far) return
        gsap.set(el, { x: d * STEP, scale: 1 - 0.2 * a, zIndex: Math.round(10 - a * 3), ...(desk ? { filter: `brightness(${dim})` } : { opacity: dim }) })
        /* THE SHADOW (his, 2026-11-28: "well spread dropshadow to cast on the cards below, not the background, only the
           cards"): a card that lies under its neighbour is shaded on the side the neighbour covers, wide and soft, from
           that edge inward. It is drawn inside the card, so nothing falls on the ground. The centre card has none. */
        const shade = el.firstElementChild
        if (shade?.dataset.shade != null) {
          const side = d < 0 ? 'to left' : 'to right'
          shade.style.background = `linear-gradient(${side}, rgba(0,0,0,0.62), rgba(0,0,0,0.28) 22%, rgba(0,0,0,0) 58%)`
          shade.style.opacity = String(Math.min(Math.abs(d), 1))
        }
        el.toggleAttribute('data-centre', Math.abs(d) < 0.5)
      })
    }
    /* the looping timeline: N seconds, one a card; its playhead is the row's place */
    const loop = gsap.timeline({ paused: true, repeat: -1, onUpdate: layout })
    loop.to({}, { duration: N, ease: 'none' })
    const playhead = (t) => { loop.totalTime(gsap.utils.wrap(0, N, t)); layout() }
    /* the drag moves a proxy along x; the playhead is its x in cards */
    const proxy = document.createElement('div')
    const follow = () => playhead(-gsap.getProperty(proxy, 'x') / STEP)
    const snapX = (x) => Math.round(x / STEP) * STEP
    const go = (cardsAway) => {
      const x = snapX(gsap.getProperty(proxy, 'x') - cardsAway * STEP)
      gsap.to(proxy, { x, duration: reduced ? 0 : 0.4, ease: 'power3.out', onUpdate: follow, onComplete: () => drag.update() })
    }
    /* open what a card shows */
    const act = (it) => { if (it.run) it.run(); else window.location.hash = desk && it.label === 'File' && it.to === '#/home/designs' ? '#/editor' : it.to }
    const [drag] = Draggable.create(proxy, {
      type: 'x',
      trigger: row.current,
      allowNativeTouchScrolling: true,
      minimumMovement: 6,
      inertia: !reduced,
      snap: { x: snapX },
      maxDuration: 0.5,
      minDuration: 0.15,
      onPress() { gsap.killTweensOf(proxy) },
      onDrag: follow,
      onThrowUpdate: follow,
      onRelease() { if (reduced) { gsap.set(proxy, { x: snapX(this.x) }); follow(); this.update() } },
      onClick(e) {
        const el = e.target.closest?.('[data-app]')
        if (!el) return
        const d = Math.round(wrap(Number(el.dataset.app) - loop.time()))
        if (d !== 0) go(d)
        else act(items[Number(el.dataset.app)])
      },
    })
    /* Draggable writes `manipulation` on its trigger when its target (the proxy) is off the page; the row keeps pan-y, so
       a sideways move is the drag's and an up or down one the page's */
    row.current.style.touchAction = 'pan-y'
    playhead(0)
    /* the centre card is the one whose place the playhead rounds to */
    if (api) api.current = { step: (n) => go(n), open: () => act(items[((Math.round(loop.time()) % N) + N) % N]) }
    return () => { if (api) api.current = null; drag.kill(); loop.kill(); gsap.killTweensOf(proxy) }
  }, [large, desk, items]) // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div ref={row} className={`relative touch-pan-y overflow-hidden ${large ? 'w-full' : 'mb-[17px]'}`} style={{ height: H }} data-app-carousel>
      {items.map((a, i) => (
        <div key={a.id ?? a.label} data-app={i} data-app-label={a.label} className="absolute top-0 left-1/2 will-change-transform" style={{ width: W, height: H, marginLeft: -W / 2 }}>
          {desk && <span data-shade="" aria-hidden className="pointer-events-none absolute inset-0 z-10 rounded-[16px]" />}
          <MobileAnnouncementCard compact={!large} className={`pointer-events-none ${!desk && a.phone && large ? '[&>div:first-child]:aspect-[390/844]' : !desk && a.phone ? '[&_img]:object-contain' : ''} ${desk ? 'bg-[color-mix(in_srgb,var(--color-text)_5%,var(--color-panel))]!' : ''}`} style={{ width: W }} picture={(!desk && a.phone) || a.still}
            title={<span className={`flex min-w-0 items-center ${desk ? 'gap-3 text-[22px] leading-[28px]' : 'gap-2'}`}>{a.icon && <IconLoader name={a.icon} size={desk ? 24 : 20} />}<span className="min-w-0 truncate">{a.label}</span></span>} />
        </div>
      ))}
    </div>
  )
}
