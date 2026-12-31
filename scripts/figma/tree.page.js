// plan 119 3.3: the drawing data of one screen, read in the page beside the bill (bill.mjs calls it when TREE is set).
// Parts nested as React nests them, each with its props, box and own texts; the app's own texts and painted boxes; the pictures an engine draws.
async () => {
  const loaded = performance.getEntriesByType('resource').map((e) => e.name)
  const KOL = {}
  for (const u of ['component', 'shell', 'hardware', 'folio'].map((n) => loaded.find((x) => x.includes(`kol-${n}/src/index.js`))).filter(Boolean)) for (const [k, v] of Object.entries(await import(/* @vite-ignore */ u))) KOL[k] ??= v
  const byType = new Map(); for (const [n, v] of Object.entries(KOL)) if (v && (typeof v === 'function' || typeof v === 'object') && !byType.has(v)) byType.set(v, n)
  const names = new Set(Object.keys(KOL)); const fnName = (t) => t?.displayName ?? t?.name ?? t?.render?.name ?? t?.type?.name
  const kolOf = (f) => byType.get(f.type) ?? byType.get(f.elementType) ?? (typeof f.type !== 'string' && names.has(fnName(f.type)) ? fnName(f.type) : undefined)
  const rootEl = document.getElementById('root') ?? document.body.firstElementChild
  let root = rootEl[Object.keys(rootEl).find((k) => k.startsWith('__reactContainer$'))]; root = root.stateNode?.current ?? root
  const r1 = (v) => Math.round(v * 10) / 10
  const bx = (r) => [r1(r.x), r1(r.y), r1(r.width), r1(r.height)]
  const on = (r) => r.width > 0 && r.height > 0 && r.bottom > 0 && r.right > 0 && r.top < innerHeight && r.left < innerWidth
  const hostsOf = (f) => { const out = []; const walk = (n) => { for (; n; n = n.sibling) { if (n.stateNode instanceof Element) out.push(n.stateNode); else walk(n.child) } }; walk(f.child); return out }
  const union = (els) => { const rs = els.map((e) => e.getBoundingClientRect()).filter((r) => r.width || r.height); if (!rs.length) return null; const x = Math.min(...rs.map((r) => r.x)), y = Math.min(...rs.map((r) => r.y)); return [r1(x), r1(y), r1(Math.max(...rs.map((r) => r.right)) - x), r1(Math.max(...rs.map((r) => r.bottom)) - y)] }
  const cv = document.createElement('canvas').getContext('2d', { willReadFrequently: true }); cv.canvas.width = cv.canvas.height = 1
  const rgba = (s) => { cv.clearRect(0, 0, 1, 1); cv.fillStyle = '#000'; cv.fillStyle = s; cv.fillRect(0, 0, 1, 1); const d = cv.getImageData(0, 0, 1, 1).data; const m = /[/,]\s*([\d.]+)(%?)\s*\)$/.exec(s); const a = d[3] === 255 ? 1 : d[3] === 0 ? 0 : (m && s.match(/[\d.]+/g).length > 3 ? +m[1] / (m[2] ? 100 : 1) : d[3] / 255); return [d[0], d[1], d[2]].map((v) => v.toString(16).padStart(2, '0')).join('') + (a < 1 ? '/' + Math.round(a * 100) : '') }
  /* scrolled or cut out of view, or behind another opaque part of the same page (not a dialog over it): the app shows nothing of it */
  const covered = []; const under = (e) => { const r = e.getBoundingClientRect(); if (r.width < 4 || r.height < 4) return false; const pts = [[r.x + 3, r.y + r.height / 2], [r.x + r.width / 2, r.y + r.height / 2], [r.right - 3, r.y + r.height / 2]]; return pts.every(([x, y]) => { const l = document.elementsFromPoint(x, y), k = l.findIndex((q) => e.contains(q)); return k > 0 && l.slice(0, k).some((q) => { if (q.contains(e) || rgba(getComputedStyle(q).backgroundColor).includes('/')) return false; let a = q; while (!a.contains(e)) a = a.parentElement; return a !== document.body && a !== document.documentElement }) }) }
  const seen = (e) => { for (let a = e; a; a = a.parentElement) { const c = getComputedStyle(a); if (c.visibility === 'hidden' || +c.opacity === 0 || c.display === 'none') return false } return true }
  const alpha = (e) => { let o = 1; for (let a = e; a; a = a.parentElement) o *= +getComputedStyle(a).opacity; return Math.round(o * 100) / 100 }
  /* the box an ancestor's overflow leaves of a rect */
  const cut = (e, r) => { let x = r.left, y = r.top, X = r.right, Y = r.bottom; for (let a = e.parentElement; a; a = a.parentElement) { const c = getComputedStyle(a); if (c.overflowX !== 'visible' || c.overflowY !== 'visible') { const q = a.getBoundingClientRect(); x = Math.max(x, q.left); y = Math.max(y, q.top); X = Math.min(X, q.right); Y = Math.min(Y, q.bottom) } if (c.position === 'fixed') break } return { x, y, width: X - x, height: Y - y, left: x, top: y, right: X, bottom: Y } }
  /* made by a KOL part's own code, or by the app's: the first owner that is a KOL export, by identity */
  const ownerIsKol = (f) => { for (let o = f._debugOwner; o; o = o._debugOwner ?? o.owner) { const n = byType.get(o.type) ?? byType.get(o.elementType); if (n) return n } }
  const plain = (props) => { const o = {}; for (const [k, v] of Object.entries(props ?? {})) { if (/^(className|style|data-|aria-)/.test(k) && k !== 'aria-label') continue; if (k === 'children') { if (typeof v === 'string' || typeof v === 'number') o.children = String(v); continue } if (['string', 'number', 'boolean'].includes(typeof v)) { if (String(v).length < 200) o[k] = v } else if (v && v.$$typeof) o[k] = '<node>' } return o }
  const pics = []
  const top = { n: 'screen', b: [0, 0, 1440, 900], c: [] }
  const text = (el, node, me, kol) => {
    const g = document.createRange(); g.selectNodeContents(node); const full = g.getBoundingClientRect(); if (!on(full)) return; const r = cut(node.nodeType === 3 ? node : node, full); if (r.width <= 0 || r.height <= 0) return
    const c = getComputedStyle(el); const s = (c.textTransform === 'uppercase' ? node.textContent.toUpperCase() : node.textContent).replace(/\s+/g, ' ').trim(); if (!s) return
    const lh = parseFloat(c.lineHeight) || full.height
    ;(me.t ??= []).push({ s, b: bx(full), f: parseFloat(c.fontSize), w: +c.fontWeight, l: r1(lh), k: rgba(c.color), o: alpha(el), m: /mono/i.test(c.fontFamily.split(',')[0]) || undefined, ff: c.fontFamily.split(',')[0].replace(/["']/g, ''), cut: c.textOverflow === 'ellipsis' && el.scrollWidth > el.clientWidth + 1 ? r1(el.getBoundingClientRect().width) : undefined, al: c.textAlign === 'center' ? 'C' : /right|end/.test(c.textAlign) ? 'R' : undefined, own: kol })
  }
  const walk = (f, me) => {
    for (; f; f = f.sibling) {
      const name = kolOf(f); let next = me
      /* a slide is drawn by the deck's own renderer: one flat picture */
      if (fnName(f.type) === 'SlideRenderer') { const e = hostsOf(f)[0], r = e?.getBoundingClientRect(); if (r && on(r)) { const q = cut(e, r), i = pics.length; e.dataset.figmaPic = i; pics.push({ i, b: bx(q) }); me.c.push({ n: 'picture', i, b: bx(q), r: 0 }) } continue }
      if (name) {
        const els = hostsOf(f); const vis = els.filter((e) => on(e.getBoundingClientRect()) && seen(e))
        if (els.length && !vis.length) continue
        if (vis.length && (vis.every((e) => { const q = cut(e, e.getBoundingClientRect()); return q.width <= 1 || q.height <= 1 }) || under(vis[0]))) { covered.push({ n: name, b: union(vis) }); continue }
        /* the glyph grid is drawn by the font engine: one flat picture of what shows of it */
        if (name === 'GlyphCell') { const g = vis[0].parentElement; if (!g.dataset.figmaPic) { const i = pics.length, q = cut(vis[0], g.getBoundingClientRect()); const top = Math.max(q.y, 104); g.dataset.figmaPic = i; const b = bx({ x: q.x, y: top, width: q.width, height: q.bottom - top }); pics.push({ i, b }); me.c.push({ n: 'picture', i, b, r: 0 }) } continue }
        if (vis.length && !/^(Tooltip|InTooltip|ModalProvider|CanvasZoomContext)$/.test(name)) {
          const c = getComputedStyle(vis[0]); const ink = vis[0].querySelector('svg') ?? vis[0]
          next = { n: name, p: plain(f.memoizedProps), b: union(vis), o: alpha(vis[0]), k: rgba(getComputedStyle(ink).color), g: rgba(c.backgroundColor), r: parseFloat(c.borderRadius) || 0, bw: parseFloat(c.borderTopWidth) || 0, c: [] }
          /* the code turns an open menu's chevron half round */
          if (name === 'IconLoader' && next.p.name === 'chevron-down' && e.closest('[aria-expanded="true"]') && /matrix\(-1/.test(c.transform)) next.p = { ...next.p, name: 'chevron-up' }
          /* an icon the code turns a quarter */
          if (name === 'IconLoader') { const m = new DOMMatrix(c.transform === 'none' ? '' : c.transform), q = ((Math.round(Math.atan2(m.b, m.a) * 180 / Math.PI + (parseFloat(c.rotate) || 0)) % 180) + 180) % 180; if (q === 90 && /^arrows/.test(next.p.name)) next.a = 90 }
          if (name === 'Rail') next.z = [...vis[0].children].map((e) => bx(e.getBoundingClientRect())).filter((q) => q[2] && q[3])
          me.c.push(next)
          /* what the canvas draws is one flat picture */
          if (name === 'CanvasEditor' || name === 'CanvasRuler') { const i = pics.length; (name === 'CanvasRuler' ? vis : [vis[0]]).forEach((v) => { v.dataset.figmaPic = i }); pics.push({ i, b: next.b }); next.i = i; continue }
        }
      } else if (f.stateNode instanceof Element) {
        const e = f.stateNode, r = e.getBoundingClientRect(), c = getComputedStyle(e)
        if (c.display === 'none') continue
        const kol = ownerIsKol(f)
        if (/^(CANVAS|IMG|VIDEO)$/.test(e.tagName) && on(r) && seen(e) && r.width > 24) { const i = pics.length; const q = cut(e, r); if (q.width > 0 && q.height > 0) { e.dataset.figmaPic = i; pics.push({ i, b: bx(q) }); me.c.push({ n: 'picture', i, b: bx(q), r: parseFloat(c.borderRadius) || 0, own: kol }) } ; continue }
        if (e.tagName === 'svg' && on(r) && seen(e) && r.width > 24 && !/IconLoader/.test(me.n)) { const i = pics.length; e.dataset.figmaPic = i; const q = cut(e, r); if (q.width > 0 && q.height > 0) { pics.push({ i, b: bx(q), svg: 1 }); me.c.push({ n: 'picture', i, b: bx(q), svg: 1, own: kol }) } continue }
        if (e.tagName === 'svg') continue
        if (e.shadowRoot && on(r) && seen(e) && r.width > 100) { const i = pics.length, q = cut(e, r); e.dataset.figmaPic = i; pics.push({ i, b: bx(q) }); me.c.push({ n: 'picture', i, b: bx(q), r: 0, own: kol }) }
        /* a canvas or a drawing the engine puts in by itself, not through React */
        for (const q0 of e.children) if (/^(canvas|svg)$/i.test(q0.tagName) && q0.getBoundingClientRect().width > 100 && !Object.keys(q0).some((k) => k.startsWith('__reactFiber'))) { const r0 = q0.getBoundingClientRect(); if (on(r0) && seen(q0)) { const i = pics.length, q = cut(q0, r0); q0.dataset.figmaPic = i; pics.push({ i, b: bx(q) }); me.c.push({ n: 'picture', i, b: bx(q), r: 0, own: kol }) } }
        const bg = rgba(c.backgroundColor), sides = ['Top', 'Right', 'Bottom', 'Left'].map((s) => parseFloat(c[`border${s}Width`]) || 0)
        const ring = !sides.some(Boolean) && (c.outlineStyle !== 'none' && parseFloat(c.outlineWidth) ? [c.outlineColor, parseFloat(c.outlineWidth)] : ((l) => l && [l[1], +l[2]])([...c.boxShadow.matchAll(/(\w+\([^)]*\)) 0px 0px 0px (\d+)px/g)].find((m) => +m[2] > 0 && !rgba(m[1]).endsWith('/0')))); if (ring && ring[1] <= 2) sides.fill(ring[1])
        const line = ring && ring[1] <= 2 ? rgba(ring[0]) : sides.some(Boolean) ? rgba(c[`border${['Top', 'Right', 'Bottom', 'Left'][sides.findIndex(Boolean)]}Color`]) : ''
        if (on(r) && seen(e) && !(bg.endsWith('/0') && (!line || line.endsWith('/0')))) { const q = cut(e, r); const turn = Math.round(((c.transform !== 'none' ? Math.atan2(new DOMMatrix(c.transform).b, new DOMMatrix(c.transform).a) * 180 / Math.PI : 0) + (parseFloat(c.rotate) || 0)) % 90); if (turn && q.width > 0) { const w = e.offsetWidth, h = e.offsetHeight; me.c.push({ n: 'box', a: turn, b: [r1(r.x + r.width / 2 - w / 2), r1(r.y + r.height / 2 - h / 2), w, h], g: bg.endsWith('/0') ? undefined : bg, r: parseFloat(c.borderRadius) || 0, o: alpha(e), own: kol }) } else if (q.width > 0 && q.height > 0) me.c.push({ n: 'box', b: bx(q), g: bg.endsWith('/0') ? undefined : bg, l: line && !line.endsWith('/0') ? line : undefined, s: line ? sides : undefined, r: parseFloat(c.borderRadius) || 0, sh: c.boxShadow !== 'none' ? 1 : undefined, o: alpha(e), own: kol }) }
        /* a hairline drawn as a pseudo-element: the switcher's edge and the app's own; a rail and a section draw theirs in the library */
        if (on(r) && seen(e) && !(kol && kol !== 'RailSwitcher')) for (const q of ['::before', '::after']) { const s = getComputedStyle(e, q), w = parseFloat(s.width), h = parseFloat(s.height); if (s.content === 'none' || s.position !== 'absolute' || !(w <= 1 || h <= 1) || !w || !h || rgba(s.backgroundColor).endsWith('/0')) continue; me.c.push({ n: 'box', b: bx({ x: r.x + (parseFloat(s.left) || 0), y: r.y + (parseFloat(s.top) || 0), width: w, height: h }), g: rgba(s.backgroundColor), r: 0, o: alpha(e), own: kol }) }
        if (/^(INPUT|TEXTAREA)$/.test(e.tagName) && on(r) && seen(e) && !/checkbox|radio|range|color|file/.test(e.type)) { const c2 = getComputedStyle(e); const v = e.value || e.placeholder; if (v) (me.t ??= []).push({ s: v, b: bx(r), f: parseFloat(c2.fontSize), w: +c2.fontWeight, l: parseFloat(c2.lineHeight) || 16, k: rgba(e.value ? c2.color : getComputedStyle(e, '::placeholder').color), o: alpha(e), al: /right|end/.test(c2.textAlign) ? 'R' : c2.textAlign === 'center' ? 'C' : undefined, own: kol, ph: e.value ? undefined : 1, pd: e.tagName === 'TEXTAREA' ? [parseFloat(c2.paddingLeft), parseFloat(c2.paddingTop)] : undefined }) }
        else for (const n of e.childNodes) if (n.nodeType === 3 && n.textContent.trim() && seen(e)) text(e, n, me, kol)
      }
      walk(f.child, next)
    }
  }
  walk(root.child, top)
  return { tree: top, pics, covered }
}
