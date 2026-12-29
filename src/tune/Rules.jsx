import { useEffect, useMemo, useRef, useState } from 'react'
import { Button, MenuDropdown, LabeledControl, LabeledControlSection, MediaTile, NavRow, PopoverPanel, Switch } from '@kolkrabbi/kol-component'
import RailTweaks from '../editor/ui/RailTweaks.jsx'
import { HARMONY } from './engine/harmonies.js'
import {
  CRITERIA_START, EMPTY, KEY_KIND, KEY_NAMES, NAMES, RULE_SETS, candidates, dragFree, freeOf, isRuled, lock, newPart,
  partName, partsOf, rollsOf, ruled, sig, toggleMeasure, toggleRelation, unlock, KEYS,
} from './engine/rules.js'
import { spread } from './handles.js'
import { loadLibrary, saveLibrary } from '../editor/library/LibraryProvider.jsx'
import { getLibrarySession } from '../editor/library/libraryApi.js'
import { freshId } from './tunerFiles.js'

/* GENERATE FROM CRITERIA (plan 113 W2, W3): the rail's Rules section, the board's parts and handles, the locks window,
   the rolls of the criteria and the rule sets kept. The geometry is ./engine/rules.js; the settings are Generate's
   (`gen.ruleSet`, `gen.rules`, `gen.criteria`), so undo, Done and the Tune row keep them as they keep the System's. */

/* write the rules through the store: one undo step per action (`step`), a drag's moves joined into it */
export const setRules = (store, fn, o) => store.set((t) => ({ gen: { ...t.gen, rules: fn(t.gen.rules ?? EMPTY) } }), o)

/* THE GLIDE (2.2): Lock writes the solved parts at once, one undo step; the board draws the parts going there over 300ms */
export const GLIDE_MS = 300
export function lockGlide(store) {
  const t = store.get(), r = t?.gen.rules
  if (!r) return
  if (r.locked) return setRules(store, unlock, { step: true })
  const next = lock(r)
  setRules(store, () => next, { step: true })
  const from = r.parts, to = next.solved
  let t0 = null
  /* timed from the first frame drawn, so the glide on screen is 300ms */
  const frame = (now) => {
    t0 ??= now
    const k = Math.min(1, (now - t0) / GLIDE_MS), s = store.get()
    if (!s || s.gen.rules?.solved !== to) return
    store.start({ ...s, glide: k < 1 ? { from, to, k: 1 - (1 - k) ** 3 } : null })
    if (k < 1) requestAnimationFrame(frame)
  }
  requestAnimationFrame(frame)
}
/* the settings drawn while a glide runs: the parts between the loose and the solved */
export function glided(s) {
  const g = s.glide
  if (!g || !isRuled(s.gen)) return s
  const mix = (a, b) => (typeof a === 'number' && typeof b === 'number' ? a + (b - a) * g.k : b)
  const parts = g.to.map((p, i) => Object.fromEntries(Object.entries(p).map(([k, v]) => [k, mix(g.from[i]?.[k], v)])))
  return { ...s, gen: { ...s.gen, rules: { ...s.gen.rules, solved: parts } } }
}

/* ---------- the rail's section ---------- */
const OPS = [{ value: '+', label: 'Add' }, { value: '-', label: 'Cut' }, { value: 'x', label: 'Flip' }]
const CRITERIA_SPEC = {
  circles: { editor: 'int', min: 0, max: 6, default: 3, section: 'Criteria' },
  rects: { editor: 'int', min: 0, max: 4, default: 1, section: 'Criteria' },
  lines: { editor: 'int', min: 0, max: 4, default: 0, section: 'Criteria' },
  harmony: { editor: 'enum', options: Object.keys(HARMONY), default: 'golden', section: 'Criteria' },
  tolerance: { editor: 'range', min: 0.02, max: 0.3, step: 0.01, default: 0.1, section: 'Criteria' },
  pieces: { editor: 'int', min: 1, max: 4, default: 1, section: 'Criteria' },
}
const CRITERIA_LABELS = { circles: 'Circles', rects: 'Rectangles', lines: 'Lines', harmony: 'Harmony', tolerance: 'Tolerance', pieces: 'Pieces' }
const CRITERIA_HELP = { tolerance: 'How near a relation must be to be taken when you Lock.', pieces: 'How many pieces a rolled form may be in.' }

export function RulesPanel({ store, onLocks }) {
  const s = store.use()
  if (!s || s.tab !== 'generate') return null
  const g = s.gen, ruledNow = isRuled(g), r = g.rules ?? EMPTY, crit = { ...CRITERIA_START, ...g.criteria }
  const pick = (id) => store.set((t) => ({ gen: { ...t.gen, ruleSet: id, ...(id === 'parts' && !t.gen.rules ? { rules: { ...EMPTY, harmony: crit.harmony, tolerance: crit.tolerance } } : {}) } }), { step: true })
  const tool = s.ruleTool ?? null
  const arm = (k) => store.start({ ...store.get(), ruleTool: tool === k ? null : k })
  const parts = r.parts
  return (
    <>
      <LabeledControlSection variant="editor" label="Rules">
        <LabeledControl label="Rule set">
          <MenuDropdown fused={false} className="w-full" ariaLabel="Rule set" value={ruledNow ? 'parts' : 'mark'} options={RULE_SETS.map((x) => ({ value: x.id, label: x.name }))} onChange={pick} />
        </LabeledControl>
        {ruledNow && (
          <>
            {!r.locked && (
              <div className="flex gap-1" data-rule-tools>
                {['circle', 'rect', 'line'].map((k) => <Button key={k} size="sm" variant={tool === k ? 'accent' : 'ghost'} onClick={() => arm(k)} data-rule-tool={k}>{NAMES[k]}</Button>)}
              </div>
            )}
            {parts.map((p) => (
              <div key={p.id} className="flex items-center gap-2" data-rule-part={p.id}>
                <span className="kol-ui-label flex-1 truncate">{partName(parts, p.id)}</span>
                {p.kind !== 'line' && <MenuDropdown fused={false} className="w-20" ariaLabel={`${partName(parts, p.id)}: add, cut or flip`} value={p.op ?? '+'} options={OPS}
                  onChange={(op) => setRules(store, (x) => ({ ...x, parts: x.parts.map((q) => (q.id === p.id ? { ...q, op } : q)), ...(x.locked ? { solved: x.solved.map((q) => (q.id === p.id ? { ...q, op } : q)) } : {}) }), { step: true })} />}
                {!r.locked && <Button iconOnly="minus" aria-label={`Remove ${partName(parts, p.id)}`} onClick={() => setRules(store, (x) => ({ ...x, parts: x.parts.filter((q) => q.id !== p.id) }), { step: true })} />}
              </div>
            ))}
            {!parts.length && <p className="kol-ui-help text-oq-64">Pick a part and drag on the board to draw it.</p>}
            <div className="flex gap-1">
              <Button variant={r.locked ? 'ghost' : 'accent'} disabled={!parts.length} onClick={() => lockGlide(store)} data-rule-lock>{r.locked ? 'Unlock' : 'Lock'}</Button>
              <Button variant="ghost" disabled={!r.locked} onClick={onLocks} data-rule-locks>Locks…</Button>
            </div>
            {r.locked && <p className="kol-ui-help text-oq-64" data-rule-count>{r.relations.length} held{r.dropped.length ? `, ${r.dropped.length} could not hold` : ''}, {freeOf(r).length} free</p>}
          </>
        )}
      </LabeledControlSection>
      {ruledNow && <RailTweaks spec={CRITERIA_SPEC} values={crit} labels={CRITERIA_LABELS} help={CRITERIA_HELP}
        onChange={(k, v) => store.set((t) => ({ gen: { ...t.gen, criteria: { ...CRITERIA_START, ...t.gen.criteria, [k]: k === 'harmony' ? v : +v }, ...(k === 'harmony' || k === 'tolerance' ? { rules: { ...(t.gen.rules ?? EMPTY), [k]: k === 'harmony' ? v : +v } } : {}) } }))} />}
    </>
  )
}

/* ---------- the board's parts and handles ---------- */
const accent = 'fill-accent-primary stroke-(--kol-accent-on-primary)'
/* a handle's mark by its kind: size a square, angle a diamond, place a circle (2.5) */
export function HandleMark({ kind, at, r = 8, ...rest }) {
  const [x, y] = at
  if (kind === 'size') return <rect x={x - r} y={y - r} width={2 * r} height={2 * r} className={accent} {...rest} />
  if (kind === 'angle') return <polygon points={`${x},${y - r * 1.3} ${x + r * 1.3},${y} ${x},${y + r * 1.3} ${x - r * 1.3},${y}`} className={accent} {...rest} />
  return <circle cx={x} cy={y} r={r} className={accent} {...rest} />
}
/* a handle drawn where `spread` set it, a line back to its true point when moved, its name and value on hover */
export function ReadableHandle({ h, k, hovered, onHover, ...rest }) {
  const moved = Math.hypot(h.at[0] - h.p[0], h.at[1] - h.p[1]) > 0.5
  return (
    <g data-handle-kind={h.kind} data-handle={h.k}>
      {moved && <line x1={h.p[0]} y1={h.p[1]} x2={h.at[0]} y2={h.at[1]} className="stroke-accent-primary" strokeWidth={1 / k} />}
      <HandleMark kind={h.kind} at={h.at} r={8 / k} onPointerEnter={() => onHover(h.k)} onPointerLeave={() => onHover(null)} style={{ cursor: 'grab' }} {...rest}>
        <title>{h.label}</title>
      </HandleMark>
      {hovered && (
        <text x={h.at[0] + 12 / k} y={h.at[1] - 10 / k} fontSize={11 / k} className="fill-(--kol-construction-ink)" data-handle-label>{h.label}</text>
      )}
    </g>
  )
}

/* where a measure's handle sits, and the axis it moves along, in board units */
function measureHandle(p, key, B) {
  const X = (u) => -B / 2 + u * B
  if (p.kind === 'line') { const e = key[1] === '1' ? [p.x1, p.y1] : [p.x2, p.y2]; return { p: [X(e[0]), X(e[1])], axis: key[0] === 'x' ? [1, 0] : [0, 1] } }
  const c = [X(p.cx), X(p.cy)], a = (p.a ?? 0) * Math.PI / 180, ux = [Math.cos(a), Math.sin(a)], uy = [-Math.sin(a), Math.cos(a)]
  if (key === 'cx') return { p: c, axis: [1, 0] }
  if (key === 'cy') return { p: c, axis: [0, 1] }
  if (key === 'r') return { p: [c[0] + p.r * B, c[1]], axis: [1, 0] }
  if (key === 'w') return { p: [c[0] + ux[0] * p.w * B / 2, c[1] + ux[1] * p.w * B / 2], axis: ux }
  if (key === 'h') return { p: [c[0] + uy[0] * p.h * B / 2, c[1] + uy[1] * p.h * B / 2], axis: uy }
  const L = p.w * B / 2 + 28
  return { p: [c[0] + ux[0] * L, c[1] + ux[1] * L], axis: uy }
}
/* the measure's value where the pointer is (frame shares `u`, `w`) */
function valueAt(p, key, u, w) {
  if (/^[xy][12]$/.test(key) || key === 'cx' || key === 'cy') return key[0] === 'x' || key === 'cx' ? u : w
  const dx = u - p.cx, dy = w - p.cy, a = (p.a ?? 0) * Math.PI / 180
  if (key === 'r') return Math.max(0.005, Math.hypot(dx, dy))
  if (key === 'w') return Math.max(0.01, 2 * Math.abs(dx * Math.cos(a) + dy * Math.sin(a)))
  if (key === 'h') return Math.max(0.01, 2 * Math.abs(-dx * Math.sin(a) + dy * Math.cos(a)))
  return Math.round(Math.atan2(dy, dx) * 180 / Math.PI * 10) / 10
}
/* the label a measure's handle names */
const labelOf = (parts, p, key) => `${partName(parts, p.id)} ${KEY_NAMES[key]} ${key === 'a' ? `${Math.round(p.a)}°` : (+p[key]).toFixed(3)}`

/* THE PARTS ON THE BOARD. Unlocked (2.1): each loose part, drawn, moved, sized and turned by pointer, and a tool armed in
   the rail draws a new one by dragging. Locked (2.3): one handle per free measure; a drag solves again, every relation held */
export function RulesLayer({ s, store, B, k, at }) {
  const r = s.gen.rules ?? EMPTY, parts = r.parts
  const drag = useRef(null)
  const [sel, setSel] = useState(null)
  const [hover, setHover] = useState(null)
  const X = (u) => -B / 2 + u * B
  const share = (e) => { const [x, y] = at(e); return [(x + B / 2) / B, (y + B / 2) / B] }
  const begin = (e, d) => { e.preventDefault(); e.stopPropagation(); e.currentTarget.setPointerCapture?.(e.pointerId); drag.current = { ...d, first: true } }
  const write = (fn) => { const first = drag.current?.first; if (drag.current) drag.current.first = false; setRules(store, fn, first ? { step: true } : { join: true }) }
  const onMove = (e) => {
    const d = drag.current
    if (!d) return
    const [u, w] = share(e)
    if (d.kind === 'free') return write((x) => dragFree(x, d.i, valueAt(x.solved.find((q) => q.id === d.part), d.key, u, w)))
    if (d.kind === 'draw') {
      return write((x) => ({ ...x, parts: x.parts.map((p) => {
        if (p.id !== d.id) return p
        if (p.kind === 'circle') return { ...p, r: Math.max(0.01, Math.hypot(u - p.cx, w - p.cy)) }
        if (p.kind === 'rect') return { ...p, cx: (d.from[0] + u) / 2, cy: (d.from[1] + w) / 2, w: Math.max(0.01, Math.abs(u - d.from[0])), h: Math.max(0.01, Math.abs(w - d.from[1])) }
        return { ...p, x2: u, y2: w }
      }) }))
    }
    if (d.kind === 'move') {
      const du = u - d.from[0], dw = w - d.from[1]
      return write((x) => ({ ...x, parts: x.parts.map((p) => (p.id !== d.id ? p : p.kind === 'line'
        ? { ...p, x1: d.was.x1 + du, y1: d.was.y1 + dw, x2: d.was.x2 + du, y2: d.was.y2 + dw }
        : { ...p, cx: d.was.cx + du, cy: d.was.cy + dw })) }))
    }
    if (d.kind === 'key') return write((x) => ({ ...x, parts: x.parts.map((p) => (p.id !== d.id ? p : { ...p, [d.key]: valueAt(p, d.key, u, w) })) }))
  }
  /* a part drawn puts its tool down, as the Editor's shape tools do */
  const end = () => { if (drag.current?.kind === 'draw') store.start({ ...store.get(), ruleTool: null }); drag.current = null }
  const tool = s.ruleTool
  /* an armed tool draws a new part from where the pointer goes down */
  const down = (e) => {
    if (r.locked) return
    if (!tool) { setSel(null); return }
    const a = share(e), p = newPart(tool, a, parts)
    if (p.kind === 'circle') p.r = 0.01
    if (p.kind === 'rect') { p.w = 0.01; p.h = 0.01 }
    if (p.kind === 'line') { p.x2 = a[0]; p.y2 = a[1] }
    begin(e, { kind: 'draw', id: p.id, from: a })
    setRules(store, (x) => ({ ...x, parts: [...x.parts, p] }), { step: true })
    drag.current.first = false
    setSel(p.id)
  }
  useEffect(() => { if (r.locked) setSel(null) }, [r.locked])
  const shown = partsOf(s.gen.rules ?? EMPTY)

  /* locked: the free measures' handles, set apart */
  const handles = useMemo(() => {
    if (!r.locked) return []
    return spread(freeOf(r).map((f) => {
      const p = r.solved.find((q) => q.id === f.part), m = measureHandle(p, f.key, B)
      return { k: `${f.part}.${f.key}`, i: f.i, part: f.part, key: f.key, kind: KEY_KIND[f.key], label: labelOf(r.solved, p, f.key), ...m }
    }), k)
  }, [r, B, k])

  const outline = (p, on) => {
    const cls = `fill-transparent ${on ? 'stroke-accent-primary' : 'stroke-(--kol-construction-ink)'}`
    const common = { className: cls, strokeWidth: (on ? 2 : 1) / k, strokeDasharray: r.locked ? `${4 / k} ${3 / k}` : undefined, style: { pointerEvents: r.locked || tool ? 'none' : 'all', cursor: 'move' } }
    const grab = r.locked ? {} : { onPointerDown: (e) => { if (tool) return; setSel(p.id); begin(e, { kind: 'move', id: p.id, from: share(e), was: p }) } }
    if (p.kind === 'circle') return <circle key={p.id} data-rule-shape={p.id} cx={X(p.cx)} cy={X(p.cy)} r={p.r * B} {...common} {...grab} />
    if (p.kind === 'rect') return <rect key={p.id} data-rule-shape={p.id} x={X(p.cx) - p.w * B / 2} y={X(p.cy) - p.h * B / 2} width={p.w * B} height={p.h * B} transform={`rotate(${p.a} ${X(p.cx)} ${X(p.cy)})`} {...common} {...grab} />
    return <line key={p.id} data-rule-shape={p.id} x1={X(p.x1)} y1={X(p.y1)} x2={X(p.x2)} y2={X(p.y2)} {...common} strokeWidth={(on ? 3 : 2) / k} {...grab} />
  }
  const selected = !r.locked && parts.find((p) => p.id === sel)
  const own = selected ? KEYS[selected.kind].filter((key) => !(selected.kind !== 'line' && (key === 'cx' || key === 'cy'))).map((key) => ({ key, kind: KEY_KIND[key], ...measureHandle(selected, key, B) })) : []
  return (
    <g data-rules-layer data-locked={r.locked ? '' : undefined} onPointerMove={onMove} onPointerUp={end} onPointerCancel={end}>
      <rect x={-B * 2} y={-B * 2} width={B * 4} height={B * 4} fill="transparent" style={{ pointerEvents: r.locked ? 'none' : 'all', cursor: tool ? 'crosshair' : 'default' }} onPointerDown={down} data-rules-ground />
      {shown.map((p) => outline(p, p.id === sel))}
      {own.map((h) => (
        <HandleMark key={h.key} kind={h.kind} at={h.p} r={6 / k} data-part-handle={h.key} style={{ cursor: 'grab' }}
          onPointerDown={(e) => begin(e, { kind: 'key', id: selected.id, key: h.key })} />
      ))}
      {handles.map((h) => (
        <ReadableHandle key={h.k} h={h} k={k} hovered={hover === h.k} onHover={setHover} data-free-handle={h.k}
          onPointerDown={(e) => begin(e, { kind: 'free', i: h.i, part: h.part, key: h.key })} />
      ))}
    </g>
  )
}

/* ---------- 2.4: the locks window ---------- */
const relText = (parts, rel) => {
  const n = (id) => partName(parts, id)
  if (rel.kind === 'ratio') return `${n(rel.b[0])} ${KEY_NAMES[rel.b[1]] ?? 'length'} is ${Math.round(rel.k * 1000) / 1000} × ${n(rel.a[0])} ${KEY_NAMES[rel.a[1]] ?? 'length'}`
  if (rel.kind === 'tangent') return `${n(rel.a)} touches ${n(rel.b)}${rel.inner ? ' inside' : ''}`
  if (rel.kind === 'concentric') return `${n(rel.a)} and ${n(rel.b)} share a centre`
  if (rel.kind === 'axis') return `${n(rel.a)} and ${n(rel.b)} on one ${rel.dir === 'x' ? 'upright' : 'level'} line`
  if (rel.kind === 'frame') return `${n(rel.p[0])} ${rel.p[1]} on the frame's line at ${Math.round(rel.at * 1000) / 1000}`
  if (rel.kind === 'level') return `${n(rel.p)} stands square`
  if (rel.kind === 'pin') return `${n(rel.p[0])} ${rel.p[1]} on ${n(rel.q)}`
  return rel.kind
}
export function LocksWindow({ store, onClose }) {
  const s = store.use()
  const r = s?.gen.rules
  if (!r?.locked) return null
  const parts = r.solved, kept = new Set(r.relations.map(sig)), freeNow = new Set(freeOf(r).map((f) => `${f.part}.${f.key}`)), fixed = new Set(r.fixed ?? [])
  const rels = candidates(r)
  return (
    <PopoverPanel variant="window" title="Locks" name="tune-locks" onClose={onClose}>
      <LabeledControlSection variant="editor" label="Relations">
        {rels.map((rel) => (
          /* a relation is a sentence: its own row, the words wrapping, so none is cut short */
          <div key={sig(rel)} className="flex items-center gap-3 py-1" data-lock-relation={sig(rel)} data-held={kept.has(sig(rel)) ? '' : undefined}>
            <span className="kol-ui-label flex-1">{relText(parts, rel)}{rel.on && !kept.has(sig(rel)) && <span className="kol-ui-help text-oq-64"> (could not hold)</span>}</span>
            <Switch variant="bare" aria-label={relText(parts, rel)} checked={rel.on} onChange={() => setRules(store, (x) => toggleRelation(x, rel), { step: true })} />
          </div>
        ))}
      </LabeledControlSection>
      <LabeledControlSection variant="editor" label="Measures">
        {parts.flatMap((p) => KEYS[p.kind].map((key) => {
          const m = `${p.id}.${key}`, state = fixed.has(m) ? 'locked' : freeNow.has(m) ? 'free' : 'held'
          return (
            <LabeledControl key={m} horizontal label={`${partName(parts, p.id)} ${KEY_NAMES[key]}`} data-lock-measure={m} data-state={state}>
              <span className="flex flex-1 items-center justify-end gap-2">
                <span className="kol-ui-help text-oq-64">{state === 'held' ? 'held by a relation' : state}</span>
                <Switch variant="bare" aria-label={`Lock ${partName(parts, p.id)} ${KEY_NAMES[key]}`} checked={state !== 'free'} disabled={state === 'held'} onChange={() => setRules(store, (x) => toggleMeasure(x, m), { step: true })} />
              </span>
            </LabeledControl>
          )
        }))}
      </LabeledControlSection>
    </PopoverPanel>
  )
}

/* ---------- 3.1, 3.2: the rolls of the criteria, and yours ---------- */
const tileOf = (rules) => {
  const v = ruled({ rules, size: 1 })
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="-260 -260 520 520"><rect x="-260" y="-260" width="520" height="520" fill="#f4f4f4"/><path d="${v.d}" fill="#111" fill-rule="${v.fillRule || 'nonzero'}"/></svg>`)}`
}
/* `rolls`: the criteria's 24 (Your own parts); Yours shows wherever Generate is open, so New from Generate offers them */
export function RuleRolls({ store, rolls: showRolls = true }) {
  const s = store.use()
  const crit = { ...CRITERIA_START, ...s?.gen.criteria }
  const key = JSON.stringify(crit)
  const rolls = useMemo(() => (showRolls ? rollsOf(crit) : []).map((r, i) => r && { r, n: i + 1, src: tileOf(r) }), [key, showRolls]) // eslint-disable-line react-hooks/exhaustive-deps
  const [yours, setYours] = useState(() => listRuleSets())
  if (!s) return null
  const take = (r) => store.set((t) => ({ gen: { ...t.gen, ruleSet: 'parts', rules: r } }), { step: true })
  const keep = async () => {
    const { askPrompt } = await import('../editor/ui/ask.js')
    const name = (await askPrompt({ title: 'Keep rule set', value: `Rules ${yours.length + 1}`, action: 'Keep' }))?.trim()
    if (name) { saveRuleSet(name, s.gen.rules, crit); setYours(listRuleSets()) }
  }
  return (
    <>
      <LabeledControlSection variant="editor" label="Yours" end={<Button iconOnly="plus" aria-label="Keep this rule set" disabled={!s.gen.rules?.parts?.length} onClick={keep} />}>
        {yours.length ? (
          <nav className="-mx-1.5 flex flex-col" data-rules-yours>
            {yours.map((f) => <NavRow key={f.id} size="xs" label={f.name} onClick={() => store.set((t) => ({ gen: { ...t.gen, ruleSet: 'parts', rules: f.rules.set, criteria: f.rules.criteria } }), { step: true })} />)}
          </nav>
        ) : <p className="kol-ui-help text-oq-64">Rule sets you keep list here.</p>}
      </LabeledControlSection>
      {showRolls && <LabeledControlSection variant="editor" label="Rolled from the criteria">
        <div className="grid grid-cols-2 gap-2" data-rule-rolls>
          {rolls.map((x, i) => (x
            ? <MediaTile variant="pick" key={i} aspect="1/1" aria-label={`Roll ${x.n}`} selected={s.gen.rules?.roll === x.n} onClick={() => take(x.r)}
                preview={<img src={x.src} alt="" className="block size-full object-contain" />} />
            : <span key={i} className="kol-ui-help text-oq-64">No form</span>))}
        </div>
      </LabeledControlSection>}
    </>
  )
}

/* KEPT RULE SETS (3.2): in the library's file slot as `mode: 'rules'`, so they sync with the account; never listed on
   Home or in search (they are a starting point, not a file) */
export const listRuleSets = () => (loadLibrary().preset ?? []).filter((p) => p.mode === 'rules' && p.rules)
export function saveRuleSet(name, set, criteria) {
  const lib = loadLibrary(), now = Date.now()
  const item = { v: 1, id: freshId(), savedAt: now, updatedAt: now, name, mode: 'rules', intent: 'whole', aspect: '1:1', layers: [], palette: null, rules: { set: { ...set, roll: undefined }, criteria } }
  saveLibrary({ ...lib, preset: [...(lib.preset ?? []), item] })
  getLibrarySession()?.backend.push({ op: 'put', kind: 'preset', item }).catch((e) => console.warn('library sync: push failed —', e?.message || e))
  return item
}
