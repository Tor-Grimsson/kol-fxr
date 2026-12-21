import { useEffect, useSyncExternalStore } from 'react'
import { RailFind } from '@kolkrabbi/kol-component'
import { isTyping, matchCombo, rowLabelForLayer, useComposeState } from '../shell/engine.js'
import { setLayout } from '../shell/windows/workspace.js'

/* FIND AND REPLACE (plan-2026-11-20 W12), Figma's find as read in his file 2026-11-20: ⌘F (or the Pages search icon)
   puts find in the left rail in the place of Pages and Layers. The top row is the field, the options button and the
   close. The options menu: Find or Replace, the layer kinds (All and each kind, with their counts), Match case and
   Whole words. Replace adds the "Replace with…" field and Replace and Replace all under it. Then the results: "N
   results · This page" (the scope, This page by default, or All pages) with the previous and next arrows, the hits
   (type icon, the name with the match in bold accent), and on This page "See results on other pages". On All pages
   the hits group under their page, a row with its count that opens and closes; the open page's group starts open.
   It matches layer names and the words in text layers. Enter selects the next hit (the first press the lit one),
   ⇧Enter the one before: its page opens, it is selected and the canvas zooms to it. Replace and Replace all change
   the words in text layers only, each one undo step (the engine's replaceTexts across pages). Escape or the close
   puts Pages and Layers back and the canvas has its keys again. The drawing is KOL's `RailFind` (kol-ds-ui
   plan-2026-12-09-fxr-forks-home 3.17); this file keeps the search, its store and the keys. fxr's own drawing is in
   `_local/retired/120-panels-rows/`. */

let state = { open: false, query: '', replace: '', replacing: false, all: false, kind: 'all', matchCase: false, whole: false, cursor: 0 }
const subs = new Set()
export const setFind = (patch) => { state = { ...state, ...patch }; subs.forEach((f) => f()) }
export const useFind = () => useSyncExternalStore((f) => { subs.add(f); return () => subs.delete(f) }, () => state)
const field = () => document.querySelector('input[aria-label="Find"]')
export const openFind = () => {
  setLayout({ leftCollapsed: false })
  setFind({ open: true })
  requestAnimationFrame(() => { field()?.focus(); field()?.select() })
}
const closeFind = () => { setFind({ open: false, cursor: 0 }); document.activeElement?.blur?.() }

/* ⌘F wherever the rail or its pill is on screen: one window listener however many parts ask for it; the browser's
   own find bar never opens while it is bound */
let mounts = 0
const onKey = (e) => { if (matchCombo(e, 'Mod+F')) { e.preventDefault(); e.stopPropagation(); openFind() } }
/* Escape closes find from anywhere, before it deselects. On the document's way up: a drag, the pen and an armed tool
   take theirs first (window, capture); an open menu or window, and any other field, keep theirs */
const onEscape = (e) => {
  if (e.key !== 'Escape' || !state.open || e.defaultPrevented || isTyping(e) || document.querySelector('[role="menu"], [data-kolbox-overlay]')) return
  e.preventDefault(); e.stopPropagation(); closeFind()
}
export function useFindKey() {
  useEffect(() => {
    if (mounts++ === 0) { window.addEventListener('keydown', onKey, true); document.addEventListener('keydown', onEscape) }
    return () => { if (--mounts === 0) { window.removeEventListener('keydown', onKey, true); document.removeEventListener('keydown', onEscape) } }
  }, [])
}

/* Figma's kinds that this engine has (it has no components or instances) */
const KINDS = [['all', 'All'], ['text', 'Text'], ['frame', 'Frame / Group'], ['image', 'Image'], ['shape', 'Shape'], ['other', 'Other']]
const kindOf = (l) => (l.type === 'text' ? 'text' : ['frame', 'group', 'bool'].includes(l.type) ? 'frame' : l.type === 'image' ? 'image' : ['shape', 'path'].includes(l.type) ? 'shape' : 'other')

const escape = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
const pattern = ({ query, matchCase, whole }) => new RegExp(whole ? `\\b${escape(query.trim())}\\b` : escape(query.trim()), matchCase ? 'g' : 'gi')

/* every match in the Layers list's order (top first), each frame's layers under it; `kind` filters */
export function findHits(pages, pageId, opts) {
  if (!opts.query.trim()) return []
  const re = pattern(opts)
  const has = (s) => { re.lastIndex = 0; return re.test(String(s ?? '')) }
  const out = []
  for (const p of pages) {
    if (!opts.all && p.id !== pageId) continue
    const walk = (list) => {
      for (const l of [...list].reverse()) {
        const inText = l.type === 'text' && has(l.text)
        if (inText || has(l.name)) out.push({ id: l.id, layer: l, pageId: p.id, page: p.name, inText, kind: kindOf(l) })
        if (Array.isArray(l.children)) walk(l.children)
      }
    }
    walk(p.layers)
  }
  return out
}

export default function Find({ iconFor }) {
  const { pages, pageId, selectedIds, setPage, select, replaceTexts } = useComposeState()
  const opts = useFind()
  const { query, replace, kind, cursor } = opts
  const found = findHits(pages, pageId, opts)
  const hits = kind === 'all' ? found : found.filter((h) => h.kind === kind)
  const lit = Math.min(cursor, Math.max(0, hits.length - 1))
  const go = (i) => {
    const h = hits[i]
    if (!h) return
    setFind({ cursor: i })
    if (h.pageId !== pageId) setPage(h.pageId)
    select(h.id)
    /* the engine's View › Zoom › To Selection, once the selection has rendered */
    setTimeout(() => window.dispatchEvent(new CustomEvent('kol:command', { detail: { id: 'zoom-selection' } })), 50)
  }
  const step = (by) => hits.length && go((lit + by + hits.length) % hits.length)
  const next = () => step(selectedIds.includes(hits[lit]?.id) ? 1 : 0)
  const replaced = (l) => String(l.text ?? '').replace(pattern(opts), replace)
  const textHits = hits.filter((h) => h.inText)
  const replaceOne = () => {
    const h = hits[lit]
    if (!h?.inText) return
    replaceTexts([{ pageId: h.pageId, id: h.id, text: replaced(h.layer) }], 'Replace')
  }
  const replaceAll = () => { if (textHits.length) replaceTexts(textHits.map((h) => ({ pageId: h.pageId, id: h.id, text: replaced(h.layer) })), `Replace ${textHits.length}`) }
  const onKeyDown = (e) => {
    e.stopPropagation()
    if (e.key === 'Escape') { e.preventDefault(); closeFind() }
    else if (e.key === 'Enter' && e.currentTarget.getAttribute('aria-label') === 'Replace') { e.preventDefault(); replaceOne() }
    else if (e.key === 'Enter') { e.preventDefault(); if (e.shiftKey) step(-1); else next() }
  }
  const count = (k) => (k === 'all' ? found.length : found.filter((h) => h.kind === k).length)
  /* a new query, kind, case, whole or scope starts at the first hit; the Replace field and Find or Replace keep it */
  const onChange = (patch) => setFind('replace' in patch || 'replacing' in patch ? patch : { ...patch, cursor: 0 })

  return (
    <RailFind {...opts} kinds={KINDS.map(([value, label]) => ({ value, label, count: count(value) }))} onChange={onChange}
      onKeyDown={onKeyDown} onClose={closeFind} lit={lit} mark={query.trim() ? pattern(opts) : null}
      hits={hits.map((h) => ({ key: h.id, pageId: h.pageId, icon: iconFor?.(h.layer), label: rowLabelForLayer(h.layer) }))}
      pages={pages} pageId={pageId} onGo={go} onPrevious={() => step(-1)} onNext={next}
      canReplace={!!hits[lit]?.inText} canReplaceAll={!!textHits.length} onReplace={replaceOne} onReplaceAll={replaceAll} />
  )
}
