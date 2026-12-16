// `pnpm stills` — reshoot the landing's app stills (plan 77 7.1) from a running `vite preview`:
// the phone set at 390 by 844 into public/previews/apps/phone/, the desk set at 1200 by 1200 into public/previews/apps/.
// Each from a fresh browser, so Home's 14 example files are seeded; dark theme, as the home-screen app opens.
//
//   pnpm build && pnpm preview        (in one terminal)
//   pnpm stills                       (in another; or `pnpm stills http://localhost:5298/`)
//
// Playwright is not a dependency here: the package script runs this under `npx -p playwright-core`, which puts that
// package's bin on PATH, and the import below is found from there. It drives the Google Chrome on the machine.
import { mkdir } from 'node:fs/promises'
import { join } from 'node:path'

const bin = process.env.PATH.split(':').find((p) => /_npx.*node_modules[/\\]\.bin$/.test(p))
const { chromium } = await import(join(bin ?? 'node_modules/.bin', '..', 'playwright-core', 'index.mjs'))

const BASE = process.argv[2] ?? 'http://localhost:4173/'
const ROOT = new URL('../public/previews/apps/', import.meta.url).pathname
/* the landing's own set (kol-shell AppLanding's hero picture and Carousel, ticket SignedOutLanding): 16:10 at 1440 by 900,
   apart from the square desk set the in-app landing screen (mobile/screens/ScreenLanding.jsx) still reads */
const LANDING = new URL('../public/previews/landing/', import.meta.url).pathname
const LANDING_APPS = new Set(['home', 'labs', 'monitor', 'type', 'write', 'tuner'])
/* the screen each card opens: on a phone File is the Designs list (AppCarousel's `to`), on a desk the Editor */
const APPS = [
  ['home', '#/home', '#/home'],
  ['file', '#/home/designs', '#/editor'],
  ['labs', '#/labs'],
  ['morph', '#/morph'],
  ['randomiser', '#/randomiser'],
  ['monitor', '#/monitor'],
  ['write', '#/write'],
  ['type', '#/type'],
  ['tuner', '#/tune'],
]
/* a phone's landing holds four cards (plan 80 1.4): its set is shot for those only; the other phone stills stay on disk */
const PHONE = new Set(['home', 'file', 'labs', 'randomiser'])
const SETS = [
  { dir: join(ROOT, 'phone'), at: 1, phone: true, ctx: { viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true } },
  { dir: ROOT, at: 2, ctx: { viewport: { width: 1200, height: 1200 }, deviceScaleFactor: 1 } },
  { dir: LANDING, at: 2, landing: true, ctx: { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 } },
]
const only = process.env.STILLS_ONLY // `phone`, `desk` or `landing`, for one set

const browser = await chromium.launch({ channel: 'chrome' })
for (const set of SETS) {
  if (only && only !== (set.phone ? 'phone' : set.landing ? 'landing' : 'desk')) continue
  await mkdir(set.dir, { recursive: true })
  const ctx = await browser.newContext({ ...set.ctx, colorScheme: 'dark' })
  /* one moment and one roll of the dice, so a still is the same picture every time it is shot (the Randomiser and the
     moving stages would not be otherwise): the clock stands at noon and moves only as the shot lets it */
  await ctx.addInitScript(() => { let a = 77; Math.random = () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296 } })
  await ctx.clock.install({ time: new Date('2026-11-29T12:00:00') })
  const page = await ctx.newPage()
  /* the home-screen app's display mode, so the stills draw as the installed app draws */
  const cdp = await ctx.newCDPSession(page)
  await cdp.send('Emulation.setEmulatedMedia', { features: [{ name: 'display-mode', value: 'standalone' }, { name: 'prefers-color-scheme', value: 'dark' }] })
  /* the first visit seeds the example files; the theme is dark; the phone's Got it card is already seen, so Recents shows */
  await page.goto(`${BASE}#/home`, { waitUntil: 'networkidle' })
  await page.evaluate(() => { localStorage.setItem('kol-theme', 'dark'); localStorage.setItem('kolbox.phone.got-it', '1') })
  for (const [name, ...to] of APPS.filter(([n]) => (set.phone ? PHONE.has(n) : set.landing ? LANDING_APPS.has(n) : true))) {
    const hash = to[set.at - 1] ?? to[0]
    await page.goto(`${BASE}?still=${name}${hash}`, { waitUntil: 'networkidle' })
    await page.clock.runFor(2500)
    /* the landing's Write is not an empty page: it types the landing's own words (src/landing/words.js) into the page */
    if (set.landing && name === 'write') {
      const { LANDING } = await import('../src/landing/words.js')
      await page.locator('[contenteditable="true"]').first().click()
      await page.keyboard.type(LANDING.page.title)
      await page.keyboard.press('Enter')
      await page.keyboard.type(LANDING.page.lede)
      await page.clock.runFor(500)
    }
    await page.screenshot({ path: join(set.dir, `${name}.png`), animations: 'disabled' })
    console.log(join(set.dir, `${name}.png`))
  }
  await ctx.close()
}
await browser.close()
