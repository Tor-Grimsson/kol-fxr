/* Folio's rich-text editor (plan W14, Figma 238:14996 · 243:215 · 243:216): a document written like a word processor
   and saved as .html. Header · menus · formatting toolbar · ruler · the page · footer, 1:1 from the frame. The page is
   a contentEditable; formatting goes through the browser's editing commands, so ⌘Z / ⇧⌘Z are the browser's own
   history. Fonts come from Google Fonts (google-fonts.json, scripts/google-fonts.mjs); the families a document uses are
   saved with it as one <link>, so the reader loads them too. */
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { Button, Dropdown, Input, LabeledControl, ModalShell, QuantityInput } from '@kolkrabbi/kol-component'
import LabeledControlSection from '../editor/nav/LabeledControlSection.jsx'
import { ImagePicker } from './Media'

import { urlOf } from './fxrClient'
import TreeRow from '../editor/ui/TreeRow.jsx'
import { keepView, keptView, useKeptScroll } from '../editor/tabs/tabs.js'
import { PopoverSolid } from '../editor/ui/PopoverPaint.jsx'
import { CanvasRuler } from '../editor/shell/CanvasView.jsx'
import { useSettings } from './settings'
import GOOGLE from './google-fonts.json'

/* ── fonts ── */
const SYSTEM = [['Inter', 'Sans Serif', '400 400i 700 700i'], ['Arial', 'Sans Serif', '400 400i 700 700i'], ['Georgia', 'Serif', '400 400i 700 700i'], ['Helvetica', 'Sans Serif', '400 400i 700 700i'], ['Times New Roman', 'Serif', '400 400i 700 700i']]
const SYSTEM_NAMES = new Set(SYSTEM.map(([f]) => f))
export const FONTS = [...SYSTEM, ...GOOGLE.filter(([f]) => !SYSTEM_NAMES.has(f))]
const WEIGHT = { 100: 'Thin', 200: 'Extra Light', 300: 'Light', 400: 'Regular', 500: 'Medium', 600: 'Semi Bold', 700: 'Bold', 800: 'Extra Bold', 900: 'Black' }
const styleName = (v) => { const w = parseInt(v, 10); const i = v.endsWith('i'); return w === 400 && i ? 'Italic' : `${WEIGHT[w] ?? w}${i ? ' Italic' : ''}` }
const isGoogle = (family) => !SYSTEM_NAMES.has(family) && GOOGLE.some(([f]) => f === family)
const cssUrl = (families) => `https://fonts.googleapis.com/css2?${families.map((f) => {
  const v = (GOOGLE.find(([g]) => g === f)?.[2] ?? '400').split(' ')
  const pairs = v.map((x) => [x.endsWith('i') ? 1 : 0, parseInt(x, 10)]).sort((a, b) => a[0] - b[0] || a[1] - b[1])
  return `family=${encodeURIComponent(f).replace(/%20/g, '+')}:ital,wght@${pairs.map((p) => p.join(',')).join(';')}`
}).join('&')}&display=swap`
/* load a family into this page (once) */
const loaded = new Set()
export function loadFont(family) {
  if (!isGoogle(family) || loaded.has(family)) return
  loaded.add(family)
  document.head.appendChild(Object.assign(document.createElement('link'), { rel: 'stylesheet', href: cssUrl([family]) }))
}
/* the Google families a document uses → one <link> saved at its head; strip it again on load */
const FONT_LINK = /^<link rel="stylesheet" href="https:\/\/fonts\.googleapis\.com[^>]*>\n?/
export const familiesIn = (html) => [...new Set([...html.matchAll(/font-family:\s*&quot;([^&]+)&quot;|font-family:\s*"([^"]+)"|font-family:\s*([^;",]+)/g)].map((m) => (m[1] ?? m[2] ?? m[3]).trim()))].filter(isGoogle)
export const withFonts = (html) => { const f = familiesIn(html); return f.length ? `<link rel="stylesheet" href="${cssUrl(f)}">\n${html}` : html }
export const withoutFonts = (html) => html.replace(FONT_LINK, '')

/* ── the editing commands ── */
const run = (cmd, value) => { document.execCommand('styleWithCSS', false, true); document.execCommand(cmd, false, value) }
/* style the selection (a span around it); with nothing selected, the block the caret is in.
   ponytail: a selection across paragraphs is wrapped as one span — fine for runs of text, not for a whole multi-block range */
function styleSelection(page, css) {
  const sel = getSelection()
  if (!sel.rangeCount || !page.contains(sel.anchorNode)) return
  if (sel.isCollapsed) { const b = blockOf(page, sel.anchorNode); if (b) Object.assign(b.style, css); page.dispatchEvent(new Event('input', { bubbles: true })); return }
  const box = document.createElement('div')
  box.appendChild(sel.getRangeAt(0).cloneContents())
  /* the browser's insertHTML keeps it one undo step but rewrites inline styles (it drops font-style) — so the span goes
     in marked and takes its style after */
  document.execCommand('insertHTML', false, `<span data-rich-new>${box.innerHTML}</span>`)
  for (const el of page.querySelectorAll('[data-rich-new]')) { Object.assign(el.style, css); el.removeAttribute('data-rich-new') }
}
const blockOf = (page, node) => { let n = node?.nodeType === 1 ? node : node?.parentElement; while (n && n.parentElement !== page) n = n.parentElement; return n === page ? null : n }
/* the blocks the selection touches */
function blocksIn(page) {
  const sel = getSelection()
  if (!sel.rangeCount) return []
  const r = sel.getRangeAt(0)
  return [...page.children].filter((b) => r.intersectsNode(b))
}

/* ── placeholder text (plan 66 9.1): the classic lorem ipsum, as many words as asked, in paragraphs of 60 (a line
   break between them, which the page's insertText makes a new block of, in one undo step), each starting on a capital
   and ending on a full stop. Markdown takes it as plain lines ── */
const LOREM = 'Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat. Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum.'.split(' ')
export function lorem(n) {
  const paras = []
  for (let i = 0; i < n; i += 60) {
    const w = Array.from({ length: Math.min(60, n - i) }, (_, k) => LOREM[(i + k) % LOREM.length])
    w[0] = w[0][0].toUpperCase() + w[0].slice(1)
    w[w.length - 1] = w[w.length - 1].replace(/[,.]$/, '') + '.'
    paras.push(w.join(' '))
  }
  return paras.join('\n')
}
export const LOREM_SENTENCE = 8, LOREM_PARAGRAPH = 69, LOREM_WRAP = 400

/* ── a list's levels (plan 66 10.1): Tab takes the items a selection touches a level deeper, into a list inside the item
   before them (of their own list's kind), and ⇧Tab a level back, after the item they sit in, taking the items that
   followed them along as their own. The browser's indent and outdent build a list beside the item, not in it, so the
   items are moved here; the caret stays where it was.
   ponytail: the moves are not on the browser's undo list (as an image's placement is not); a command of their own on
   the undo list if he asks for it ── */
const itemsIn = (page) => {
  const sel = getSelection()
  if (!sel.rangeCount || !page.contains(sel.anchorNode)) return []
  const r = sel.getRangeAt(0)
  /* an item is touched by its own words, not by a list inside it that holds the caret */
  const own = (li) => [...li.childNodes].filter((n) => !['UL', 'OL'].includes(n.nodeName))
  const touched = [...page.querySelectorAll('li')].filter((li) => own(li).some((n) => r.intersectsNode(n)) || (r.collapsed && r.startContainer === li))
  /* an item inside another touched one moves with it */
  return touched.filter((li) => !touched.some((o) => o !== li && o.contains(li)))
}
const listDepth = (li) => { let n = 0; for (let el = li; el; el = el.parentElement?.closest('li')) n++; return n }
function listLevel(page, deeper) {
  const items = itemsIn(page)
  if (!items.length) return false
  /* a Range collapses when its nodes move: keep its ends as nodes and offsets, which move with the items */
  const sel = getSelection(), { startContainer, startOffset, endContainer, endOffset } = sel.getRangeAt(0)
  for (const li of deeper ? items : [...items].reverse()) {
    const list = li.parentElement
    if (deeper) {
      const before = li.previousElementSibling
      if (before?.tagName !== 'LI') continue
      let sub = before.lastElementChild
      if (!(sub && sub.tagName === list.tagName)) { sub = document.createElement(list.tagName); before.appendChild(sub) }
      sub.appendChild(li)
    } else {
      const owner = list.parentElement?.closest('li')
      if (!owner || !page.contains(owner)) continue
      /* the items after it in its list become its own */
      const after = [...list.children].slice([...list.children].indexOf(li) + 1)
      if (after.length) { const sub = document.createElement(list.tagName); after.forEach((x) => sub.appendChild(x)); li.appendChild(sub) }
      owner.after(li)
      if (!list.children.length) list.remove()
    }
  }
  sel.setBaseAndExtent(startContainer, startOffset, endContainer, endOffset)
  return true
}

/* ── small parts on kolbox's (plan-2026-11-23 W8.2): Button kolbox ghost, Dropdown kolbox; Folio's toolbar layout ── */
const Nav = ({ children, className = '', ...rest }) => (
  <Button variant="kolbox" tone="ghost" pressed={rest['aria-pressed']} onMouseDown={(e) => e.preventDefault()} {...rest} className={className}>{children}</Button>
)
const Drop = ({ w, label, options, ...rest }) => (
  <Dropdown variant="kolbox" tone="grey" ariaLabel={label} options={options.map(([value, text]) => ({ value, label: text }))} {...rest} className={`shrink-0 justify-between ${w}`} />
)
const Rule = () => <span className="mx-2.5 h-6 w-px shrink-0 bg-border" />
/* the icon set's text alignment (kol-icons 0.72.0 typography): it has no `align-left` and the rest Folio asked for */
const ALIGN_ICON = { left: 'text-align-left', center: 'text-align-center', right: 'text-align-right', justify: 'text-justify-left' }
const Align = ({ kind, on, onClick }) => (
  <Button variant="kolbox" iconOnly={ALIGN_ICON[kind]} aria-label={`Align ${kind}`} pressed={on} onMouseDown={(e) => e.preventDefault()} onClick={onClick} />
)
const Mark = ({ icon, label, on, ...rest }) => (
  <Button variant="kolbox" iconOnly={icon} aria-label={label} pressed={on} onMouseDown={(e) => e.preventDefault()} {...rest} />
)
/* a window: kolbox's (ModalShell kolbox draws the title and the close); Folio's scrim and placement */
const Dialog = ({ title, onClose, children, footer }) => (
  <div className="fixed inset-0 z-50 flex items-start justify-center bg-black/32 px-4 pt-[12vh]" onMouseDown={onClose}>
    <ModalShell variant="kolbox" title={title} width={480} onClose={onClose} onMouseDown={(e) => e.stopPropagation()} onKeyDown={(e) => e.key === 'Escape' && onClose()} className="max-w-full">
      {children}
      {footer}
    </ModalShell>
  </div>
)
const Stepper = ({ label, sub, unit, value, onChange, step = 1 }) => (
  <div className="flex h-13 items-center px-4">
    <span className="w-42.5 text-sm/5.5">{label}</span>
    <span className="w-26.5 text-sm/5.5 text-muted">{sub}</span>
    <QuantityInput variant="kolbox" ariaLabel={`${label || ''} ${sub || ''}`.trim()} downLabel={`Less ${label || sub}`} upLabel={`More ${label || sub}`}
      value={+value || 0} min={0} max={999} step={step} unit={unit} onChange={(n) => onChange(String(+n.toFixed(2)))} className="ml-auto w-40" />
  </div>
)

/* ── the font chooser (243:215) ── */
function FontChooser({ family, variant, size, onDone, onClose }) {
  const [q, setQ] = useState('')
  const [f, setF] = useState(family)
  const [v, setV] = useState(variant)
  const list = useMemo(() => { const n = q.trim().toLowerCase(); return (n ? FONTS.filter(([x]) => x.toLowerCase().includes(n)) : FONTS).slice(0, 200) }, [q])
  const styles = (FONTS.find(([x]) => x === f)?.[2] ?? '400').split(' ')
  useEffect(() => { loadFont(f) }, [f])
  const pick = (name) => { setF(name); const s = (FONTS.find(([x]) => x === name)?.[2] ?? '400').split(' '); if (!s.includes(v)) setV(s.includes('400') ? '400' : s[0]) }
  return (
    <Dialog title="Fonts" onClose={onClose}>
      {/* ONE EDGE (plan 77 2.1): the window's own inset, 16, where ModalShell kolbox sets its title; down the left the title,
          the field's box, the heads, the rows' words, the sample and its line; the field, the Style rows and Done end 16
          in from the right. The field is the DS's search field (the library's Filter), its glyph insetting the text */}
      <div className="px-4 pt-4">
        <Input variant="kolbox" size="md" text iconLeft="search" autoFocus aria-label="Search fonts" placeholder="Search fonts" value={q} onChange={(e) => setQ(e.target.value)} className="w-full" />
      </div>
      <div className="mt-4 grid h-49 grid-cols-[16.5rem_1fr]">
        <div className="flex min-h-0 flex-col border-r border-border">
          <p className="px-4 pb-2.5 text-help text-muted">Family, {FONTS.length} on Google Fonts</p>
          {/* a row's words 6 into its box (TreeRow), so the box starts 10 in and the words on 16; its box ends 10 short of
              the divider, as the Style rows' box starts 10 past it: the divider in the middle of the gap */}
          <div aria-label="Family" className="min-h-0 flex-1 overflow-y-auto px-2.5">
            {/* fxr's own picked row (TreeRow, plan 65 1.2): the DS's Menu rows have no inline kolbox list (MenuList draws the
                default look, mono and with no chosen fill), so a chosen row here is a tree row's */}
            {list.map(([name, cat]) => <TreeRow key={name} size="sm" label={name} active={name === f} trailing={!SYSTEM_NAMES.has(name) && <span className="shrink-0 text-help text-muted">{cat}</span>} onClick={() => pick(name)} className="w-full" />)}
            {!list.length && <p className="px-3 py-2 text-help text-muted">No family matches “{q}”.</p>}
          </div>
        </div>
        <div className="flex min-h-0 flex-col">
          <p className="px-4 pb-2.5 text-help text-muted">Style</p>
          <div aria-label="Style" className="min-h-0 flex-1 overflow-y-auto pr-4 pl-2.5">
            {styles.map((s) => <TreeRow key={s} size="sm" active={s === v} onClick={() => setV(s)} className="w-full"
              label={<span style={{ fontFamily: `"${f}"`, fontWeight: parseInt(s, 10), fontStyle: s.endsWith('i') ? 'italic' : 'normal' }}>{styleName(s)}</span>} />)}
          </div>
        </div>
      </div>
      <div className="mt-3 flex items-end justify-between border-t border-border px-4 pt-4 pb-6">
        <div>
          <p className="text-xl/7" style={{ fontFamily: `"${f}"`, fontWeight: parseInt(v, 10), fontStyle: v.endsWith('i') ? 'italic' : 'normal' }}>The quick brown fox</p>
          <p className="mt-2 text-help text-muted">{`${f} ${styleName(v)}, ${size} pt`}</p>
        </div>
        <Button variant="kolbox" tone="primary" onClick={() => onDone(f, v)}>Done</Button>
      </div>
    </Dialog>
  )
}

/* ── paragraph spacing (243:216) ── */
function SpacingDialog({ initial, onApply, onClose }) {
  const [s, set] = useState(initial)
  const field = (k) => ({ value: s[k], onChange: (v) => set({ ...s, [k]: v }) })
  return (
    <Dialog title="Paragraph spacing" onClose={onClose} footer={
      /* the window's one edge (plan 77 2.4): rows, rule and buttons 16 in, where the title stands, as the Fonts window's */
      <div className="flex h-20 items-center justify-end gap-7 border-t border-border pr-4">
        <Nav onClick={onClose}>Cancel</Nav>
        <Button variant="kolbox" tone="primary" onClick={() => onApply(s)}>Apply</Button>
      </div>
    }>
      <div className="py-4">
        <Stepper label="Line height multiple" unit="times" step={0.05} {...field('multiple')} />
        <Stepper label="Minimum line height" unit="pt" {...field('min')} />
        <Stepper label="Maximum line height" unit="pt" {...field('max')} />
        <Stepper label="Inter-line spacing" unit="pt" {...field('inter')} />
        <span className="mx-4 my-2.5 block h-px bg-border" />
        <Stepper label="Paragraph spacing" sub="Before" unit="pt" {...field('before')} />
        <Stepper label="" sub="After" unit="pt" {...field('after')} />
      </div>
    </Dialog>
  )
}
/* line height = multiple × size + inter-line spacing, held between the minimum and maximum (0 = none) */
function applySpacing(blocks, { multiple, min, max, inter, before, after }) {
  for (const b of blocks) {
    const fs = parseFloat(getComputedStyle(b).fontSize)
    let lh = (+multiple || 1) * fs * 1.25 + (+inter || 0)
    if (+min) lh = Math.max(lh, +min)
    if (+max) lh = Math.min(lh, +max)
    Object.assign(b.style, { lineHeight: `${Math.round(lh * 100) / 100}px`, marginTop: `${+before || 0}px`, marginBottom: `${+after || 0}px` })
    b.dataset.spacing = multiple
  }
}

/* ── the ruler (plan 65 W5): the Editor's own top ruler (CanvasRuler, axes 'h'), its zero on the text's left edge and
   its scale the page's, with Write's two margin markers on it; a marker's drag moves that margin. The old ruler is in
   _tmp/2026-11-28-plan65/retired/rich-ruler.jsx.txt ── */
function PageRuler({ spans, onDrag }) {
  return (
    /* 18 high: the Editor's ruler bar (CanvasView's RULER). `kol-design-editor` is the scope the Editor's canvas sits in,
       which kolbox.css reads to draw its rulers (the panel band, the numbers without ticks, centred, in the ruler ink),
       so this one is drawn by the same rules. The band is the panel's between the spans too */
    <div className="kol-design-editor relative h-4.5 shrink-0 overflow-hidden bg-panel">
      {/* the ruler's edges (plan 66 5.2): the engine draws the line under it in the one edge (kolbox.css); the tool row
          sits on top of it here where the Editor's ruler meets the window's edge, so the line over it is drawn the same,
          1 inside the ruler's 18. The line under it is drawn once more across the band, for Two up's spans */}
      <span aria-hidden className="pointer-events-none absolute inset-x-0 top-0 z-10 h-px bg-border" />
      <span aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-border" />
      {spans?.map((s, i) => <RulerSpan key={i} {...s} onDrag={onDrag} />)}
    </div>
  )
}
/* one span of the ruler (plan 66 4.1): the Editor's ruler in its own box `at`, its zero on `frame`'s left, `virtual`
   units across the frame, and the two margin markers at `l` and `r` in the box. One up and Wrap: one span over the
   whole band, its zero on the text's left edge. Two up: one per sheet, its zero on the sheet's left edge; a marker
   dragged on either moves that margin on both */
function RulerSpan({ at, frame, virtual, l, r, onDrag }) {
  const box = useRef(null)
  return (
    <div ref={box} className="absolute inset-y-0" style={at}>
      <div data-canvas-frame className="pointer-events-none absolute top-0 h-0" style={frame} />
      <CanvasRuler containerRef={box} virtualWidth={virtual} axes="h" />
      {[['l', 'Left margin', l], ['r', 'Right margin', r]].map(([side, label, x]) => (
        <span key={side} role="slider" aria-label={label} aria-valuenow={Math.round(x)} onPointerDown={onDrag(side)}
          className="absolute top-0 z-10 -translate-x-1/2 cursor-ew-resize touch-none text-meta leading-3 text-accent" style={{ left: x }}>▼</span>
      ))}
    </div>
  )
}

/* the views (W14.5): wrap fills the window; one up is a page; two up a spread, the text running on into the second page */
const VIEWS = [['wrap', 'Wrap'], ['one', 'One up'], ['two', 'Two up']]
/* the paragraph styles (plan 65 W7): a style is the block's tag, so it survives a save and an export; drawn by
   writer.css `.write-type`, the one styleset Text's page and Markdown's preview share */
const BLOCKS = [['p', 'Body'], ['h1', 'Heading 1'], ['h2', 'Heading 2'], ['h3', 'Heading 3'], ['h4', 'Heading 4']]
const PAGE = 794
/* the space between the two sheets of Two up */
const SHEETS = 24
/* Two up's two sheets: four 1 px lines round each half of the box, in the border ink, as background layers */
const HALF = `calc(50% - ${SHEETS / 2}px)`
/* `t`: the line's width in the page's own px, 1 on screen whatever the page is fitted to (a 1 px line on a page drawn
   at half size is half a pixel, and the one on the right edge is lost) */
const sheetLines = (t) => ({
  backgroundImage: Array(8).fill('linear-gradient(var(--color-border), var(--color-border))').join(', '),
  backgroundRepeat: 'no-repeat',
  /* left sheet: top, bottom, left, right; right sheet: top, bottom, left, right */
  backgroundSize: [`${HALF} ${t}px`, `${HALF} ${t}px`, `${t}px 100%`, `${t}px 100%`, `${HALF} ${t}px`, `${HALF} ${t}px`, `${t}px 100%`, `${t}px 100%`].join(', '),
  backgroundPosition: ['0 0', '0 100%', '0 0', `calc(50% - ${SHEETS / 2}px - ${t}px) 0`, '100% 0', '100% 100%', `calc(50% + ${SHEETS / 2}px) 0`, '100% 0'].join(', '),
})


/* ── images: where one sits and how wide it is. Both are the image's own inline style, so a saved file and an export
   read the same with no sheet of ours. Left and right float, so the text wraps round the image ── */
const PLACES = [
  ['inline', 'In line', {}],
  ['left', 'Left, text wraps', { float: 'left', margin: '4px 16px 8px 0' }],
  ['right', 'Right, text wraps', { float: 'right', margin: '4px 0 8px 16px' }],
  ['center', 'Center', { display: 'block', margin: '8px auto' }],
  ['full', 'Full width', { display: 'block', margin: '8px 0', width: '100%' }],
]
const placeOf = (el) => el.dataset.place ?? 'inline'
const setPlace = (el, kind) => {
  /* off full width an image goes back to the width a new one comes in at */
  if (placeOf(el) === 'full' && kind !== 'full') el.style.width = el.naturalWidth > 320 ? '320px' : ''
  Object.assign(el.style, { float: '', margin: '', display: '' }, PLACES.find(([k]) => k === kind)[2], { maxWidth: '100%', height: 'auto' })
  el.dataset.place = kind
}
const setWide = (el, px) => {
  /* a width on a full-width image takes it off full width, to the centre */
  if (placeOf(el) === 'full') setPlace(el, 'center')
  Object.assign(el.style, { width: `${Math.round(px)}px`, maxWidth: '100%', height: 'auto' })
}
/* the picked image's frame and its corner handle, over the page (not in it, so neither is saved): the handle drags the width */
function ImageFrame({ img, scale, within, onWide, onDone }) {
  const [box, setBox] = useState(null)
  const read = () => {
    const r = img.getBoundingClientRect(), w = within.current.getBoundingClientRect()
    const next = r.bottom < w.top || r.top > w.bottom ? null : { left: r.left, top: r.top, width: r.width, height: r.height }
    setBox((b) => (b && next ? (['left', 'top', 'width', 'height'].every((k) => b[k] === next[k]) ? b : next) : next))
  }
  /* on every draw: a new placement moves the image without resizing it, which no observer reports */
  useLayoutEffect(read)
  useLayoutEffect(() => {
    const ro = new ResizeObserver(read); ro.observe(img); ro.observe(within.current)
    const sc = within.current
    sc.addEventListener('scroll', read); window.addEventListener('resize', read)
    return () => { ro.disconnect(); sc.removeEventListener('scroll', read); window.removeEventListener('resize', read) }
  }, [img, within])
  if (!box) return null
  const drag = (e) => {
    e.preventDefault()
    const el = e.currentTarget, x0 = e.clientX, w0 = box.width / scale
    el.setPointerCapture(e.pointerId)
    const move = (ev) => onWide(Math.max(40, w0 + (ev.clientX - x0) / scale))
    const up = () => { el.removeEventListener('pointermove', move); el.removeEventListener('pointerup', up); onDone() }
    el.addEventListener('pointermove', move); el.addEventListener('pointerup', up)
  }
  return (
    <div className="pointer-events-none fixed z-10 outline-1 outline-accent" style={box}>
      <span role="separator" aria-label="Image width" onPointerDown={drag} className="pointer-events-auto absolute -right-1 -bottom-1 size-2 cursor-nwse-resize bg-accent" />
    </div>
  )
}

/* ── the page's paper and ink (plan 66 7.1), saved with the document; unset, the app's own. The paper is the ground's
   background and the ink its text, laid over the theme the paper's lightness names (the light set on a light paper,
   the dark set on a dark one), so the ground's other tints (muted text, lines, code colours) follow the paper. The two
   quick pairs are View's Light canvas and Dark canvas, the kolbox ground and text of each theme ── */
export const CANVASES = { light: { paper: '#F7F6F0', ink: '#3C3836' }, dark: { paper: '#1D2021', ink: '#FFFFFF' } }
const lightness = (hex) => { const h = String(hex).replace('#', ''); const [r, g, b] = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16) / 255); return 0.2126 * r + 0.7152 * g + 0.0722 * b }
/* light or dark, from the paper; null when it has none */
export const paperTheme = (p) => (p?.paper ? (lightness(p.paper) > 0.5 ? 'light' : 'dark') : null)
export const groundOf = (p) => {
  const theme = paperTheme(p)
  if (!theme && !p?.ink) return {}
  return { ...(theme ? { 'data-theme-variant': 'kolbox', 'data-theme': theme } : {}), style: { ...(p.paper ? { '--color-ground': p.paper } : {}), ...(p.ink ? { '--color-text': p.ink } : {}) } }
}

/* the rich editor's own parts — its menus' items, the formatting toolbar, the ruler and page, the page view and zoom —
   handed to the editor's one shell (W16, EditorChrome.jsx) through `children`, so every format wears the same chrome */
export default function Rich({ source, sheet, onSheet, onInput, find, repl, matchCase, onFind, onSave, onPlain, children }) {
  const page = useRef(null)
  const canvas = useRef(null)
  const { hidden = {} } = useSettings()
  /* the page's paper and ink (plan 66 7.1) are its ground's alone: the ruler over it stays the app's (5.1) */
  const ground = groundOf(sheet)
  const [st, setSt] = useState({})
  const [view, setView] = useState(() => { try { return localStorage.getItem('folio-rich-view') || 'wrap' } catch { return 'wrap' } })
  /* the zoom is the scale the page is drawn at (plan 66 1.1): a picked percent, or Zoom to fit, where the field reads the
     fitted percent and follows the window. A page view opens on fit; Wrap has no sheet to fit */
  /* the lit tab's zoom and page scroll come back with its document (plan 77 10.1) */
  const [kept] = useState(() => keptView('write'))
  const [zoom, setZoomTo] = useState(kept?.zoom ?? 100)
  const [fit, setFit] = useState(kept?.fit ?? true)
  useEffect(() => { keepView({ write: { zoom, fit } }) }, [zoom, fit])
  const pickView = (v) => { setView(v); setFit(v !== 'wrap') }
  /* a picked percent leaves fit; a step is 10, from the percent on screen */
  const setZoom = (z) => { setFit(false); setZoomTo(Math.max(10, Math.min(400, Math.round(z)))) }
  const zoomIn = () => setZoom(pct + 10)
  const zoomOut = () => setZoom(pct - 10)
  const [dialog, setDialog] = useState(null)
  const [color, setColor] = useState('#262922')
  const [inkOpen, setInkOpen] = useState(false)
  const inkAt = useRef(null)
  const saved = useRef(null)
  /* the picked image (a click on it; the selection holds it, so Delete removes it) and the image picker */
  const [img, setImg] = useState(null)
  const [picking, setPicking] = useState(false)
  const [, redraw] = useState(0)
  /* the margins, in the page's px, are the document's (plan 66 3.1, `sheet.margins`, the Page section's numbers and the
     ruler's markers); unset, the view's own (wrap 56 at the sides, a sheet 80 all round). The per-browser copy they
     were kept in before is dropped */
  const margins = sheet?.margins ?? {}
  const setMargins = (fn) => onSheet((p) => ({ ...p, margins: fn(p?.margins ?? {}) }))
  useEffect(() => { try { localStorage.removeItem('write-rich-margins') } catch { /* blocked */ } }, [])

  /* the page's content is set once; after that it is the page's own (an uncontrolled editor) */
  useEffect(() => {
    const html = withoutFonts(source || '')
    page.current.innerHTML = html.trim() ? html : '<p><br></p>'
    familiesIn(html).forEach(loadFont)
    document.execCommand('defaultParagraphSeparator', false, 'p')
    page.current.focus()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  useEffect(() => { try { localStorage.setItem('folio-rich-view', view) } catch { /* blocked */ } }, [view])
  const [room, setRoom] = useState(1440)
  useEffect(() => {
    const ro = new ResizeObserver(() => { if (canvas.current) setRoom(canvas.current.clientWidth) })
    ro.observe(canvas.current)
    return () => ro.disconnect()
  }, [])

  /* the zoom's keys on the page (plan 66 1.2): ⌘+ and ⌘− a step, ⌘0 100% (the browser's own zoom kept off them), ⇧1 fit
     where a sheet is, outside the text (in the page ⇧1 types its character) */
  const keys = useRef(null)
  keys.current = { zoomIn, zoomOut, setZoom, fit: () => view !== 'wrap' && setFit(true) }
  useEffect(() => {
    const on = (e) => {
      const k = keys.current
      if ((e.metaKey || e.ctrlKey) && !e.altKey) {
        if (e.key === '=' || e.key === '+') { e.preventDefault(); k.zoomIn() }
        else if (e.key === '-' || e.key === '_') { e.preventDefault(); k.zoomOut() }
        else if (e.key === '0') { e.preventDefault(); k.setZoom(100) }
        return
      }
      if (e.shiftKey && e.code === 'Digit1' && !e.altKey && !e.target?.closest?.('input, textarea, select, [contenteditable="true"], [contenteditable=""]')) { e.preventDefault(); k.fit() }
    }
    addEventListener('keydown', on)
    return () => removeEventListener('keydown', on)
  }, [])

  /* the toolbar follows the caret */
  useEffect(() => {
    const read = () => {
      const sel = getSelection()
      if (!sel.rangeCount || !page.current?.contains(sel.anchorNode)) return
      saved.current = sel.getRangeAt(0).cloneRange()
      const r = saved.current, one = r.startContainer === r.endContainer && r.endOffset === r.startOffset + 1 ? r.startContainer.childNodes?.[r.startOffset] : null
      setImg(one?.tagName === 'IMG' ? one : null)
      const el = sel.anchorNode.nodeType === 1 ? sel.anchorNode : sel.anchorNode.parentElement
      /* a picked image, or a caret beside one that stands between two blocks, is in no text: the toolbar keeps what
         it read last (the page's own box would read as a weight no font lists) */
      if (one?.tagName === 'IMG' || el === page.current) return
      const cs = getComputedStyle(el)
      const q = (c) => document.queryCommandState(c)
      const block = blockOf(page.current, el)
      setSt({
        bold: q('bold'), italic: q('italic'), underline: q('underline'), strike: q('strikeThrough'),
        align: q('justifyCenter') ? 'center' : q('justifyRight') ? 'right' : q('justifyFull') ? 'justify' : 'left',
        list: q('insertUnorderedList') ? 'ul' : q('insertOrderedList') ? 'ol' : 'none',
        family: cs.fontFamily.split(',')[0].replace(/["']/g, '').trim(),
        weight: parseInt(cs.fontWeight, 10), ital: cs.fontStyle === 'italic',
        size: Math.round(parseFloat(cs.fontSize)),
        spacing: block?.dataset.spacing ?? '1.0',
        block: BLOCKS.some(([t]) => t === block?.tagName.toLowerCase()) ? block.tagName.toLowerCase() : 'p',
      })
    }
    document.addEventListener('selectionchange', read)
    return () => document.removeEventListener('selectionchange', read)
  }, [])

  /* the page's blur also fires while it unmounts (another screen taking the focus): nothing to read then */
  const changed = () => { if (page.current) onInput(page.current.innerHTML) }
  /* every command acts on the page's selection — put it back first when a dialog or a field had the focus */
  const act = (fn) => () => {
    const away = document.activeElement !== page.current
    page.current.focus()
    if (away && saved.current) { const s = getSelection(); s.removeAllRanges(); s.addRange(saved.current) }
    fn(); changed()
    /* a picker or a menu hands the focus to its own button when it closes: the page takes it back, so the next key is
       typed and not read as a shortcut (S would open the shortcuts sheet). A field or a window that has the focus keeps it */
    setTimeout(() => {
      const at = document.activeElement
      if (!page.current || at === page.current || at?.closest?.('input, textarea, [role=dialog], [role=menu]')) return
      page.current.focus()
      if (saved.current) { const s = getSelection(); s.removeAllRanges(); s.addRange(saved.current) }
    })
  }
  const cmd = (c, v) => act(() => run(c, v))
  /* Insert › Placeholder text (plan 66 9.1): at the caret, or over the selection, in the caret's block (a heading stays a
     heading); a paragraph or a page stands as blocks of its own. A page in One up and Two up is the most words that end
     on the caret's own sheet above its foot (the sheet's 1123 less its bottom padding), found by trying a count and
     taking it back; in Wrap, with no foot, 400 words */
  const fill = (kind) => act(() => {
    const sel = getSelection()
    if (!sel.rangeCount) return
    const r = sel.getRangeAt(0), block = blockOf(page.current, r.startContainer)
    const side = (start) => { if (!block) return ''; const x = document.createRange(); x.selectNodeContents(block); if (start) x.setEnd(r.startContainer, r.startOffset); else x.setStart(r.endContainer, r.endOffset); return x.toString() }
    const before = side(true), after = side(false)
    if (kind === 'sentence') { run('insertText', `${before && !/\s$/.test(before) ? ' ' : ''}${lorem(LOREM_SENTENCE)}`); return }
    const own = (n) => `${before.trim() ? '\n' : ''}${lorem(n)}${after.trim() ? '\n' : ''}`
    if (kind === 'paragraph' || view === 'wrap') { run('insertText', own(kind === 'paragraph' ? LOREM_PARAGRAPH : LOREM_WRAP)); return }
    const box = page.current.getBoundingClientRect()
    const foot = box.top + (1123 - parseFloat(getComputedStyle(page.current).paddingBottom)) * scale
    const caretAt = () => { const c = getSelection().getRangeAt(0); const rect = c.getClientRects()[0] ?? c.getBoundingClientRect(); return rect.height ? rect : blockOf(page.current, c.startContainer)?.getBoundingClientRect() ?? rect }
    const sheet = (x) => (view === 'two' ? Math.floor((x - box.left) / (box.width / 2)) : 0)
    const on = sheet(caretAt().left)
    /* the last line's block keeps its bottom margin on the sheet too, so the sheet never grows past its 1123 */
    const fits = (n) => {
      run('insertText', own(n))
      const end = caretAt(), at = blockOf(page.current, getSelection().anchorNode)
      const ok = end.bottom + (at ? parseFloat(getComputedStyle(at).marginBottom) * scale : 0) <= foot + 0.5 && sheet(end.left) === on
      document.execCommand('undo')
      return ok
    }
    let lo = 0, hi = 4000
    while (lo < hi) { const mid = Math.ceil((lo + hi) / 2); if (fits(mid)) lo = mid; else hi = mid - 1 }
    if (lo) run('insertText', own(lo))
  })
  /* a new image never runs past the page, in the saved file too */
  /* and comes in 320 wide when it is larger than that, so text has room beside it and its handle is in view */
  const fitImages = () => page.current.querySelectorAll('img:not([data-place])').forEach((el) => {
    setPlace(el, 'inline')
    const narrow = () => { if (el.naturalWidth > 320) { setWide(el, 320); changed(); redraw((n) => n + 1) } }
    if (el.complete) narrow(); else el.addEventListener('load', narrow, { once: true })
  })
  const pickImage = (f) => { setPicking(false); act(() => { run('insertImage', urlOf(f)); fitImages() })() }
  const onImage = (fn) => { fn(img); changed(); redraw((n) => n + 1) }
  /* a click on an image picks it: the selection is the image itself */
  const pick = (e) => { if (e.target.tagName !== 'IMG') return; const r = document.createRange(); r.selectNode(e.target); const sel = getSelection(); sel.removeAllRanges(); sel.addRange(r) }
  const variant = `${st.weight ?? 400}${st.ital ? 'i' : ''}`
  const setFont = (family, v = variant) => act(() => { loadFont(family); styleSelection(page.current, { fontFamily: `"${family}"`, fontWeight: parseInt(v, 10), fontStyle: v.endsWith('i') ? 'italic' : 'normal' }) })()
  const setStyle = (v) => act(() => styleSelection(page.current, { fontWeight: parseInt(v, 10), fontStyle: v.endsWith('i') ? 'italic' : 'normal' }))()
  const setSize = (px) => act(() => styleSelection(page.current, { fontSize: `${px}px` }))()
  const setSpacing = (s) => act(() => applySpacing(blocksIn(page.current).length ? blocksIn(page.current) : [blockOf(page.current, saved.current?.startContainer)].filter(Boolean), s))()
  const text = page.current?.innerText ?? withoutFonts(source).replace(/<[^>]+>/g, ' ')
  const stats = { words: (text.match(/[\p{L}\p{N}’'-]+/gu) ?? []).length, chars: text.replace(/\n/g, '').length, lines: page.current ? page.current.children.length : 1 }

  /* find & replace on the page (the browser's own find, inside the page) */
  const look = (back) => window.find(find, matchCase, back, false) && page.current.contains(getSelection().anchorNode)
  const next = (back = false) => { if (!find) return; page.current.focus(); if (!look(back)) { const r = document.createRange(); r.selectNodeContents(page.current); r.collapse(!back); const s = getSelection(); s.removeAllRanges(); s.addRange(r); look(back) } }
  const same = (a) => (matchCase ? a === find : a.toLowerCase() === find.toLowerCase())
  const replaceOne = () => { const s = getSelection(); if (find && same(s.toString()) && page.current.contains(s.anchorNode)) { document.execCommand('insertText', false, repl); changed() } next() }
  const replaceAll = () => { if (!find) return; page.current.focus(); getSelection().collapse(page.current, 0); let n = 0; while (n < 2000 && look(false)) { document.execCommand('insertText', false, repl); n++ } changed() }
  const found = find ? (text.match(new RegExp(find.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), matchCase ? 'g' : 'gi')) ?? []).length : null

  const onKey = (e) => {
    /* Tab never leaves the page (plan 66 10.1): in a list it takes the item a level deeper (⇧ back), elsewhere it types
       a tab stop */
    if (e.key === 'Tab' && !e.metaKey && !e.ctrlKey && !e.altKey) {
      e.preventDefault()
      if (itemsIn(page.current).length) { listLevel(page.current, !e.shiftKey); changed() } else if (!e.shiftKey) { run('insertText', '\t'); changed() }
      return
    }
    const k = e.key.toLowerCase()
    if (!(e.metaKey || e.ctrlKey)) return
    if (k === 't' && e.shiftKey) { e.preventDefault(); onPlain(); return }
    if (k === 's') { e.preventDefault(); onSave() }
    if (k === 'f') { e.preventDefault(); onFind() }
    if (k === 'u') { e.preventDefault(); cmd('underline')() }
    /* ⌘K, as Insert › Link… prints it */
    if (k === 'k') { e.preventDefault(); link() }
  }
  const link = act(() => { const u = prompt('Link to'); if (u) run('createLink', u) })

  const menus = {
    edit: [['Cut', cmd('cut'), '⌘X'], ['Copy', cmd('copy'), '⌘C'], ['Select all', cmd('selectAll'), '⌘A']],
    insert: [['Link…', link, '⌘K'], ['Image…', () => setPicking(true)], ['Image from a link…', act(() => { const u = prompt('Image link'); if (u) { run('insertImage', u); fitImages() } })], ['Horizontal rule', cmd('insertHorizontalRule')], '-', ['Bulleted list', cmd('insertUnorderedList')], ['Numbered list', cmd('insertOrderedList')], { heading: 'Placeholder text' }, ['A sentence', fill('sentence')], ['A paragraph', fill('paragraph')], ['A page', fill('page')]],
    format: [['Bold', cmd('bold'), '⌘B'], ['Italic', cmd('italic'), '⌘I'], ['Underline', cmd('underline'), '⌘U'], ['Strikethrough', cmd('strikeThrough')], '-', ['Heading 1', cmd('formatBlock', 'h1')], ['Heading 2', cmd('formatBlock', 'h2')], ['Heading 3', cmd('formatBlock', 'h3')], ['Heading 4', cmd('formatBlock', 'h4')], ['Paragraph', cmd('formatBlock', 'p')], ['Quote', cmd('formatBlock', 'blockquote')], '-', ['Align left', cmd('justifyLeft'), '', (st.align ?? 'left') === 'left'], ['Align center', cmd('justifyCenter'), '', st.align === 'center'], ['Align right', cmd('justifyRight'), '', st.align === 'right'], ['Align justify', cmd('justifyFull'), '', st.align === 'justify'], '-', ['Paragraph spacing…', () => setDialog('spacing')], ['Fonts…', () => setDialog('fonts')], ['Clear formatting', cmd('removeFormat')], '-', ['List level deeper', act(() => listLevel(page.current, true)), '⇥'], ['List level back', act(() => listLevel(page.current, false)), '⇧⇥']],
    view: [...VIEWS.map(([v, l]) => [l, () => pickView(v), '', view === v]), '-', ['Zoom in', zoomIn], ['Zoom out', zoomOut], ['Actual size', () => setZoom(100)]],
    help: [['Bold, italic, underline', null, '⌘B ⌘I ⌘U']],
  }

  const toolbar = <>
    <Drop label="Paragraph style" w="w-27.5" value={st.block ?? 'p'} onChange={(t) => cmd('formatBlock', t)()} options={BLOCKS} />
    <Drop label="Font" w="w-27.5" value={st.family ?? 'Inter'} onChange={(v) => (v === '…' ? setDialog('fonts') : setFont(v))} options={[...new Set([st.family ?? 'Inter', 'Inter', 'Arial', 'Georgia', 'Helvetica', 'Times New Roman'])].map((f) => [f, f]).concat([['…', 'More fonts…']])} />
    {/* a weight the font does not list still reads by its name (plan 66 14.1: Medium, never 500) */}
    <Drop label="Style" w="w-24" value={variant} onChange={setStyle} options={[...new Set([...(FONTS.find(([f]) => f === st.family)?.[2] ?? '400 400i 700 700i').split(' '), variant])].map((v) => [v, styleName(v)])} />
    <Drop label="Size" w="w-20" value={st.size ?? 16} onChange={setSize} options={[8, 9, 10, 11, 12, 14, 16, 18, 20, 24, 28, 32, 36, 48, 64, 72].map((n) => [n, `${n} pt`])} />
    <Rule />
    {/* the four marks are kol-icons' own glyphs (plan 66 11.1), the icon button the align buttons are */}
    <div className="flex gap-0.5">
      <Mark icon="bold" label="Bold" on={!!st.bold} onClick={cmd('bold')} />
      <Mark icon="italic" label="Italic" on={!!st.italic} onClick={cmd('italic')} />
      <Mark icon="underline" label="Underline" on={!!st.underline} onClick={cmd('underline')} />
      <Mark icon="strikethrough" label="Strikethrough" on={!!st.strike} onClick={cmd('strikeThrough')} />
    </div>
    {/* the text colour opens fxr's own picker (plan 65 1.2): PopoverPaint.jsx's solid-only PopoverSolid, which mounts
        outside the Editor's providers (the default PopoverPaint needs the Editor's compose state). The glyph's bar is
        drawn in the picked colour (writer.css `[data-write-ink]`) */}
    <span ref={inkAt} className="flex shrink-0">
      <Mark icon="text-color" label="Text colour" on={inkOpen} onClick={() => setInkOpen((o) => !o)} data-write-ink style={{ '--write-ink': color }} />
    </span>
    <PopoverSolid anchor={inkAt} open={inkOpen} onClose={() => setInkOpen(false)} placement="bottom-start" color={color} onChange={({ value }) => {
      /* after the picker's own key has landed (an Enter in its field would land on the page), then the focus back to the picker */
      setColor(value)
      setTimeout(() => { const back = document.activeElement; cmd('foreColor', value)(); if (back !== page.current) back?.focus?.() })
    }} />
    <Rule />
    <div className="flex gap-0.5">{['left', 'center', 'right', 'justify'].map((a) => <Align key={a} kind={a} on={(st.align ?? 'left') === a} onClick={cmd({ left: 'justifyLeft', center: 'justifyCenter', right: 'justifyRight', justify: 'justifyFull' }[a])} />)}</div>
    <span className="w-1.5 shrink-0" />
    <Drop label="List" w="w-25.5" value={st.list ?? 'none'} onChange={(v) => cmd(v === 'ol' || (v === 'none' && st.list === 'ol') ? 'insertOrderedList' : 'insertUnorderedList')()} options={[['none', '•  List'], ['ul', '•  Bulleted'], ['ol', '1.  Numbered']]} />
    <Drop label="Spacing" w="w-34" value={st.spacing ?? '1.0'} onChange={(v) => (v === 'custom' ? setDialog('spacing') : setSpacing({ multiple: v, min: 0, max: 0, inter: 0, before: 0, after: 0 }))} options={[['1.0', 'Spacing  1.0'], ['1.15', 'Spacing  1.15'], ['1.5', 'Spacing  1.5'], ['2.0', 'Spacing  2.0'], ['custom', 'Custom…']]} />
    <Nav onClick={() => setDialog('fonts')}>Fonts…</Nav>
  </>

  /* the page (plan 65 W6): the sheet on the stage, its own ground one step off it, the stage's 24 round it */
  const pageClass = view === 'wrap' ? 'min-h-full w-full'
    /* 1123: an A4 page's height at 96 per inch, as PAGE (794) is its width */
    /* a sheet is a line round it, on the same ground (the user, 2026-11-28: no second colour, "use border instead") */
    : view === 'one' ? 'mx-auto min-h-[1123px] border border-border'
      /* two pages side by side, SHEETS apart: page one fills before page two (column-fill auto on a page's 1123
         height, as above); the columns' gap is the first sheet's right margin, the space between the sheets and the
         second sheet's left margin (plan 66 4.1), so each sheet has the document's Left and Right. Each sheet is a line
         round it, drawn as the box's background (sheetLines), since one box holds both.
         ponytail: past two pages the text runs on to the right; real pagination when a document gets that long */
      : 'mx-auto h-[1123px] [column-count:2] [column-fill:auto]'
  const pageWidth = view === 'wrap' ? undefined : view === 'one' ? PAGE : PAGE * 2 + SHEETS
  /* on fit, a page or a spread as wide as the room less the ground's 24 at each side (never above 100); else the zoom */
  const scale = fit && pageWidth ? Math.min(1, (room - 48) / pageWidth) : zoom / 100
  const pct = Math.round(scale * 100)
  const ml = margins.l ?? (view === 'wrap' ? 56 : 80)
  const mr = margins.r ?? (view === 'wrap' ? 56 : 80)
  /* Top and Bottom: a sheet's 80, Wrap's own 32, unless the document sets them */
  const mt = margins.t ?? (view === 'wrap' ? 32 : 80)
  const mb = margins.b ?? (view === 'wrap' ? 32 : 80)

  /* where the text runs, on the ruler's box: the page's box less its margins, read off the screen (the zoom folded in) */
  const rulerAt = useRef(null)
  const scroller = useRef(null)
  useKeptScroll(scroller, 'writeScroll')
  const [geo, setGeo] = useState(null)
  useLayoutEffect(() => {
    const measure = () => {
      const c = canvas.current?.getBoundingClientRect(), p = page.current?.getBoundingClientRect()
      if (!c || !p) return
      /* One up's sheet is a line round it: the text starts inside it */
      const x0 = p.left - c.left + (view === 'one' ? Math.max(1, 1 / scale) * scale : 0)
      const next = view === 'two'
        /* each span starts 12 before its sheet, so the 0 centred on the sheet's edge is drawn whole */
        ? [0, 1].map((i) => { const w = PAGE * scale, lead = 12; return { at: { left: x0 + i * (PAGE + SHEETS) * scale - lead, width: w + lead }, frame: { left: lead, width: w }, virtual: PAGE, l: lead + ml * scale, r: lead + w - mr * scale } })
        : [{ left: x0 + ml * scale, width: Math.max(0, p.width - (ml + mr) * scale - 2 * (x0 - p.left + c.left)) }].map((f) => ({ at: { left: 0, right: 0 }, frame: f, virtual: f.width / scale, l: f.left, r: f.left + f.width }))
      setGeo((g) => (JSON.stringify(g) === JSON.stringify(next) ? g : next))
    }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(page.current); ro.observe(canvas.current)
    const sc = scroller.current
    sc?.addEventListener('scroll', measure)
    return () => { ro.disconnect(); sc?.removeEventListener('scroll', measure) }
  }, [ml, mr, scale, view, hidden.ruler])
  /* a marker's drag: the left one moves the left margin with the pointer, the right one the right margin against it */
  const dragMargin = (side) => (e) => {
    e.preventDefault()
    const el = e.currentTarget, x0 = e.clientX, base = side === 'l' ? ml : mr
    el.setPointerCapture(e.pointerId)
    const move = (ev) => { const d = (ev.clientX - x0) / scale; setMargins((m) => ({ ...m, l: m.l ?? ml, r: m.r ?? mr, [side]: Math.round(Math.max(0, Math.min(400, base + (side === 'l' ? d : -d)))) })) }
    const up = () => { el.removeEventListener('pointermove', move); el.removeEventListener('pointerup', up) }
    el.addEventListener('pointermove', move); el.addEventListener('pointerup', up)
  }

  const shown = img && page.current?.contains(img) ? img : null
  const surface = (
    <div ref={canvas} className="flex min-h-0 flex-1 flex-col overflow-hidden">
      {!hidden.ruler && <PageRuler spans={geo} onDrag={dragMargin} />}
      <div ref={scroller} {...ground} className="min-h-0 flex-1 overflow-auto bg-ground p-6 text-text">
        <div ref={page} contentEditable suppressContentEditableWarning spellCheck aria-label="Document" role="textbox" aria-multiline
          onInput={changed} onKeyDown={onKey} onBlur={changed} onClick={pick}
          style={{ zoom: scale, width: pageWidth, paddingLeft: ml, paddingRight: mr, paddingTop: mt, paddingBottom: mb, ...(view === 'two' ? { ...sheetLines(Math.max(1, 1 / scale)), columnGap: mr + SHEETS + ml } : view === 'one' ? { borderWidth: Math.max(1, 1 / scale) } : {}) }}
          className={`rich-page write-type flow-root bg-ground text-text caret-text outline-none [&_a]:text-accent [&_a]:underline [&_blockquote]:border-l-2 [&_blockquote]:border-border [&_blockquote]:pl-4 [&_hr]:my-4 [&_hr]:border-border [&_img]:max-w-full [&_ol]:pl-6 [&_ul]:pl-6 ${pageClass}`} />
      </div>
      {shown && <ImageFrame img={shown} scale={scale} within={scroller} onWide={(w) => { setWide(shown, w); redraw((n) => n + 1) }} onDone={changed} />}
    </div>
  )

  /* the picked image's own section, for the right rail (as the Editor's rail shows what is selected) */
  const rail = shown && (
    <LabeledControlSection label="Image">
      <LabeledControl variant="kolbox" horizontal label="Placement">
        <Dropdown variant="kolbox" ariaLabel="Placement" className="min-w-0 flex-1" value={placeOf(shown)} onChange={(k) => onImage((el) => setPlace(el, k))} options={PLACES.map(([value, label]) => ({ value, label }))} />
      </LabeledControl>
      <LabeledControl variant="kolbox" horizontal label="Width">
        <QuantityInput variant="kolbox" ariaLabel="Image width" downLabel="Narrower" upLabel="Wider" value={Math.round(shown.getBoundingClientRect().width / scale)} min={40} max={2000} step={10} unit="px" onChange={(n) => onImage((el) => setWide(el, n))} className="min-w-0 flex-1" />
      </LabeledControl>
    </LabeledControlSection>
  )

  const status = <>
    <Dropdown variant="kolbox" tone="grey" size="xs" ariaLabel="Page view" value={view} onChange={pickView} options={VIEWS.map(([value, label]) => ({ value, label }))} />
  </>

  return <>
    {children({ menus, toolbar, surface, rail, status, stats, zoom: { value: pct, set: setZoom, in: zoomIn, out: zoomOut, fit: pageWidth ? () => setFit(true) : null },
      margins: { l: ml, r: mr, t: mt, b: mb, sheet: view !== 'wrap' }, undo: cmd('undo'), redo: cmd('redo'), find: { count: find ? (found ? `${found} found` : 'none') : '', next: () => next(), prev: () => next(true), replaceOne, replaceAll } })}
    {picking && <ImagePicker urlOf={urlOf} onPick={pickImage} onClose={() => setPicking(false)} />}
    {dialog === 'fonts' && <FontChooser family={st.family ?? 'Inter'} variant={variant} size={st.size ?? 16} onClose={() => setDialog(null)} onDone={(f, v) => { setDialog(null); setFont(f, v) }} />}
    {dialog === 'spacing' && <SpacingDialog initial={{ multiple: st.spacing ?? '1.0', min: '0', max: '0', inter: '0', before: '0', after: '0' }} onClose={() => setDialog(null)} onApply={(s) => { setDialog(null); setSpacing(s) }} />}
  </>
}
