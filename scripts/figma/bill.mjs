// plan 96 2.1, plan 98 1.4: the bill of parts for one screen, read from React's own tree on the dev server (names unminified).
// Every fiber whose type IS a kol-component export (identity, not name) is a part: its name, its props, its box.
// Icons: every kol-icons/kol-identity glyph by name. Colours: each part's text colour and opacity.
// DEV=http://localhost:5173 npx -y -p playwright-core@1.64.1 node scripts/figma/bill.mjs <screen>   (screens in screens.json; the dev server must be running)
// Writes data/bill-<screen>.json.
import { writeFileSync } from 'node:fs'
import { join } from 'node:path'
const bin = process.env.PATH.split(':').find((p) => /_npx.*node_modules[/\\]\.bin$/.test(p))
const { chromium } = await import(join(bin ?? 'node_modules/.bin', '..', 'playwright-core', 'index.mjs'))
const browser = await chromium.launch({ channel: 'chrome' })
const fresh = async () => (await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2, colorScheme: 'dark' })).newPage()
const BASE = process.env.DEV ?? 'http://localhost:5173'
const screen = process.argv[2] ?? 'editor-frame'
const page = await fresh()
const errs = []; page.on('pageerror', (e) => errs.push(e.message.slice(0, 200)))

const SCREENS = {
  'editor-frame': async () => {
    await page.goto(BASE + "/#/editor"); await page.waitForSelector("[data-canvas]", { timeout: 30000 }); await page.waitForTimeout(1500)
    const cv = await page.evaluate(() => { const r = document.querySelector('[data-canvas]').getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 } })
    await page.keyboard.press('f'); await page.mouse.move(cv.x - 200, cv.y - 200); await page.mouse.down(); await page.mouse.move(cv.x + 200, cv.y + 200, { steps: 6 }); await page.mouse.up(); await page.waitForTimeout(300)
    await page.keyboard.press('r'); await page.mouse.move(cv.x - 120, cv.y - 120); await page.mouse.down(); await page.mouse.move(cv.x - 20, cv.y - 20, { steps: 6 }); await page.mouse.up(); await page.waitForTimeout(300)
    await page.locator('[data-layers-row]', { hasText: /Frame/ }).first().click(); await page.waitForTimeout(500)
    await page.mouse.move(2, 450); await page.waitForTimeout(300)
  },
  'editor-export': async () => { await SCREENS['editor-frame'](); await page.getByRole('button', { name: 'Export', exact: true }).last().click(); await page.waitForTimeout(800); await page.mouse.move(2, 450) },
  home: async () => { await page.goto(BASE + '/#/home'); await page.waitForSelector('[data-home-menu]', { timeout: 30000 }); await page.waitForTimeout(1500); await page.mouse.move(700, 880) },
  'home-menu': async () => { await SCREENS.home(); await page.locator('[data-home-menu]').click(); await page.waitForTimeout(500) },
  'home-search': async () => { await SCREENS.home(); await page.locator('input[type=search], input[placeholder*="Search" i]').first().click(); await page.waitForTimeout(600) },
  'all-folders': async () => { await SCREENS['home-menu'](); await page.evaluate(() => [...document.querySelectorAll('button,a,[role=button],[role=menuitem]')].find((b) => /^All folders$/i.test(b.textContent.trim())).click()); await page.waitForTimeout(600); await page.mouse.move(700, 880) },
  deck: async () => { await page.goto(BASE + '/#/deck'); await page.waitForTimeout(5000); await page.mouse.move(700, 880) },
  type: async () => { await page.goto(BASE + '/#/type'); await page.waitForTimeout(5000); await page.mouse.move(700, 880) },
  trash: async () => { await SCREENS.home(); await page.getByText('Trash', { exact: true }).first().click(); await page.waitForTimeout(600); await page.mouse.move(700, 880) },
}
await SCREENS[screen]()

const bill = await page.evaluate(async () => {
  const url = performance.getEntriesByType('resource').map((e) => e.name).find((n) => /kol-component\/src\/index\.js/.test(n))
  const KOL = await import(/* @vite-ignore */ url)
  const byType = new Map()
  for (const [name, v] of Object.entries(KOL)) if (v && (typeof v === 'function' || typeof v === 'object') && !byType.has(v)) byType.set(v, name)
  const rootEl = document.getElementById('root') ?? document.body.firstElementChild
  const key = Object.keys(rootEl).find((k) => k.startsWith('__reactContainer$'))
  let root = rootEl[key]; root = root.stateNode?.current ?? root
  const hostOf = (f) => { const q = [f.child]; while (q.length) { const n = q.shift(); if (!n) continue; if (n.stateNode instanceof Element) return n.stateNode; q.push(n.child) } return null }
  const hostsOf = (f) => { const out = []; const walk = (n) => { for (; n; n = n.sibling) { if (n.stateNode instanceof Element) out.push(n.stateNode); else walk(n.child) } }; walk(f.child); return out }
  const box = (els) => { const rs = els.map((e) => e.getBoundingClientRect()).filter((r) => r.width || r.height); if (!rs.length) return null; const x = Math.min(...rs.map((r) => r.x)), y = Math.min(...rs.map((r) => r.y)); return [x, y, Math.max(...rs.map((r) => r.right)) - x, Math.max(...rs.map((r) => r.bottom)) - y].map((v) => Math.round(v * 10) / 10) }
  const plain = (props) => { const o = {}; for (const [k, v] of Object.entries(props ?? {})) { if (k === 'children') { if (typeof v === 'string' || typeof v === 'number') o.children = String(v); continue } if (['string', 'number', 'boolean'].includes(typeof v)) o[k] = v; else if (v && v.$$typeof) o[k] = '<node>' } return o }
  const names = new Set(Object.keys(KOL)); const fnName = (t) => t?.displayName ?? t?.name ?? t?.render?.name ?? t?.type?.name
  const kolOf = (f) => byType.get(f.type) ?? byType.get(f.elementType) ?? (typeof f.type !== 'string' && names.has(fnName(f.type)) ? fnName(f.type) + ' (fxr copy)' : undefined)
  const parts = []; const visible = (els) => els.some((e) => { const r = e.getBoundingClientRect(); return r.width && r.height && r.bottom > 0 && r.right > 0 && r.top < innerHeight && r.left < innerWidth })
  const walk = (f, parent, depth) => {
    for (; f; f = f.sibling) {
      const name = kolOf(f)
      let me = parent
      if (name) {
        const els = hostsOf(f)
        if (visible(els)) {
          const el = els[0]; const cs = el && getComputedStyle(el)
          let op = 1; for (let a = el; a; a = a.parentElement) op *= +getComputedStyle(a).opacity
          const ink = el?.querySelector('svg') ?? el
          me = { name, props: plain(f.memoizedProps), box: box(els), color: ink && getComputedStyle(ink).color, opacity: Math.round(op * 1000) / 1000, parent: parent?.i ?? null, i: parts.length, depth }
          parts.push(me)
        }
      }
      walk(f.child, name ? me : parent, depth + (name ? 1 : 0))
    }
  }
  walk(root.child, null, 0)
  const icons = [...document.querySelectorAll('[data-icon], [data-icon-name], svg[data-name]')].map((e) => ({ name: e.getAttribute('data-icon') ?? e.getAttribute('data-icon-name') ?? e.getAttribute('data-name'), box: box([e]), color: getComputedStyle(e).color, opacity: getComputedStyle(e).opacity }))
  return { url, parts, icons }
})
const out = new URL(`data/bill-${screen}.json`, import.meta.url)
writeFileSync(out, JSON.stringify({ screen, errs, ...bill }, null, 1))
const counts = {}; for (const p of bill.parts) counts[p.name] = (counts[p.name] ?? 0) + 1
console.log(`${screen}: ${bill.parts.length} parts, ${bill.icons.length} icons, errors ${errs.length}`)
console.log(Object.entries(counts).sort((a, b) => b[1] - a[1]).map(([n, c]) => `${n} ${c}`).join(', '))
await browser.close()
