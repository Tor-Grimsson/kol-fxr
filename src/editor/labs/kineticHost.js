import { useEffect, useState } from 'react'
import {
  DEFAULT_POINTS, DEFAULT_THEME, isBinding, KINETIC_KNOBS, KINETIC_PRESETS, KINETIC_TREE, knobOptions, knobRange,
  mergeInstance, mulberry32, OPENTYPE_FEATURES, presetComp, randomiseComp, resolveColor, resolveTheme, THEME_OPTIONS,
  useComposeState, useLabsKeys, useLabsLayer, useLayerEdit, useRollSeed,
} from './engine.js'
import { useMixed } from '../shell/generate/ContentScopeAll.jsx'

/* The kinetic composer's engine side (round 3, 6.2), for KOL's KineticPanel (kol-ds-ui plan-2026-12-09-fxr-forks-home
   3.11): the comp, the picked element mirrored with the canvas, the groups, the motion stack, the rolls and every write,
   handed to the panel as its props. Comp transforms write through the layer's `comp` (coalesced), structural edits as
   discrete history. Edit on canvas fires `kol:kinetic-edit`; Labs' stage mounts the engine's element editor on it.
   editor: the body sits in the editor's rail, where R and Shift+R stay the editor's keys (R is its Rectangle tool). */

const MOTION_KEYS = new Set(['mode', 'cycles', 'motionAmp', 'motionPhase', 'axis', 'field'])
const NEW_MOTION = { mode: 'glyphwave', cycles: 1, phase: 0.5, amp: 0.3, axis: 'wght', field: 'x' }
const GROUP_KEYS = new Set(['align', 'italic', 'fill', 'fontSize', 'vfWght', 'offsetX', 'offsetY'])
const MORPH_BLEND = { key: 'morphBlend', default: 0.5 }

export function useKineticPanel(layer, tab, editor) {
  const { updateLayer, palette } = useComposeState()
  const { setOnly } = useLabsLayer()
  const setProp = useLayerEdit(layer.id, { history: 'coalesce' }).setProp
  const comp = layer.comp ?? { bg: '#0b0d12', instances: [] }
  const insts = comp.instances ?? []

  /* the layers the settings were opened on (ContentScopeAll): useMixed hands each to its getter, so one call collects
     them and every row's Mixed is read off the list. ponytail: a `useViews` export from ContentScopeAll would say it
     plainly */
  const views = []
  useMixed((v) => { if (!views.includes(v)) views.push(v); return 0 })
  const mixedBy = (get) => views.length > 1 && views.some((v) => JSON.stringify(get(v)) !== JSON.stringify(get(views[0])))

  /* the picked element, mirrored with the canvas */
  const [sel, setSel] = useState(0)
  const idx = Math.min(sel, Math.max(0, insts.length - 1))
  const selectElement = (i) => {
    setSel(i)
    window.dispatchEvent(new CustomEvent('kol:kinetic-element', { detail: { id: layer.id, index: i, from: 'panel' } }))
  }
  useEffect(() => {
    const onEl = (e) => { if (e.detail?.id === layer.id && e.detail.from === 'canvas') setSel(e.detail.index) }
    window.addEventListener('kol:kinetic-element', onEl)
    return () => window.removeEventListener('kol:kinetic-element', onEl)
  }, [layer.id])

  const [marked, setMarked] = useState([])
  const groupMembers = (i) => {
    const g = insts[i]?.group
    return g ? insts.reduce((acc, x, j) => (x.group === g ? [...acc, j] : acc), []) : [i]
  }

  const [motionSel, setMotionSel] = useState(0)
  const motions = insts[idx]?.motions ?? []
  const mIdx = Math.min(motionSel, motions.length)
  const motionView = (c) => ({ ...c, instances: (c.instances ?? []).map((x, j) => (j === idx ? { ...x, motion: { ...(x.motions?.[mIdx - 1] ?? {}) } } : x)) })
  const swapped = (k) => MOTION_KEYS.has(k.key) && mIdx > 0
  const viewFor = (k) => (swapped(k) ? motionView(comp) : comp)

  const applyPreset = (preset) => {
    if (!preset) return
    updateLayer(layer.id, { presetId: preset.id, presetLabel: preset.label, comp: presetComp(preset) })
    setSel(0)
    setMotionSel(0)
  }
  const writeComp = (next) => setProp('comp', next)
  const writeInstances = (instances) => updateLayer(layer.id, { comp: { ...comp, instances } })
  const patchInstance = (i, partial) => writeComp({ ...comp, instances: insts.map((x, j) => (j === i ? { ...x, ...partial } : x)) })

  /* the one write path: motion stack swap-out, group fan-out, else the knob's transform */
  const writeKnob = (k, v) => {
    if (swapped(k)) {
      const m = k.set(motionView(comp), v, idx).instances?.[idx]?.motion ?? {}
      patchInstance(idx, { motions: motions.map((mm, j) => (j === mIdx - 1 ? m : mm)) })
      return
    }
    const members = groupMembers(idx)
    if (members.length > 1 && GROUP_KEYS.has(k.key)) {
      let next = comp
      if (k.key === 'fontSize') {
        const base = Number(k.get(comp, idx)) || 1
        for (const j of members) next = k.set(next, Math.max(8, Math.min(1200, Math.round((Number(k.get(comp, j)) || base) * (v / base)))), j)
      } else if (k.key === 'offsetX' || k.key === 'offsetY') {
        const delta = v - (Number(k.get(comp, idx)) || 0)
        for (const j of members) next = k.set(next, (Number(k.get(comp, j)) || 0) + delta, j)
      } else {
        for (const j of members) next = k.set(next, v, j)
      }
      writeComp(next)
      return
    }
    writeComp(k.set(comp, v, idx))
  }

  const seed = useRollSeed(layer)
  const onRandomise = (tabs = null) => {
    const s = seed.take()
    updateLayer(layer.id, { comp: randomiseComp(comp, idx, mulberry32(s >>> 0), tabs), _rollSeed: s })
  }
  const onRandomiseAll = () => {
    const s = seed.take()
    const rng = mulberry32(s >>> 0)
    let next = comp
    insts.forEach((_, i) => { next = randomiseComp(next, i, rng) })
    updateLayer(layer.id, { comp: next, _rollSeed: s })
  }
  const applyTheme = (id, inv) => {
    const t = resolveTheme(id, inv)
    updateLayer(layer.id, { themeId: id, themeInvert: inv, comp: { ...comp, bg: t.bg, instances: insts.map((x) => ({ ...x, fill: t.fg })) } })
  }
  const onRollPreset = () => {
    const here = KINETIC_PRESETS.find((p) => p.id === layer.presetId)
    const pool = KINETIC_PRESETS.filter((p) => p.id !== here?.id && (!here || p.sub === here.sub))
    if (pool.length) applyPreset(pool[Math.floor(mulberry32(seed.take() >>> 0)() * pool.length)])
  }
  const onRollColor = () => {
    const rng = mulberry32(seed.take() >>> 0)
    applyTheme(THEME_OPTIONS[Math.floor(rng() * THEME_OPTIONS.length)].value, rng() < 0.5)
  }
  const onReset = () => applyPreset(KINETIC_PRESETS.find((p) => p.id === layer.presetId) ?? KINETIC_PRESETS[0])

  /* R resets, Shift+R rolls every element; `editor` is fixed for a mount, so the hook order never changes */
  if (!editor) useLabsKeys( // eslint-disable-line react-hooks/rules-of-hooks
    () => { const p = KINETIC_PRESETS.find((x) => x.id === layer.presetId); if (p) setOnly('kinetic', { presetId: p.id, presetLabel: p.label, comp: presetComp(p) }) },
    onRandomiseAll,
  )

  /* the element rows' writes: add, duplicate, remove (never the last), move the selection */
  const uid = () => { let n = insts.length; while (insts.some((x) => x.id === `i${n}`)) n++; return `i${n}` }
  const move = (d) => {
    const to = idx + d
    if (to < 0 || to >= insts.length) return
    const next = [...insts]
    const [m] = next.splice(idx, 1)
    next.splice(to, 0, m)
    writeInstances(next)
    selectElement(to)
  }

  /* each knob of the tab, resolved: through the motion-layer view, a flat key (an unbind's number) read before the comp */
  const knobs = KINETIC_KNOBS.filter((k) => k.tab === tab && (!k.when || k.when(viewFor(k), idx))).map((k) => {
    const view = viewFor(k)
    const value = k.get(view, idx)
    const flat = swapped(k) ? null : `kin:${idx}:${k.key}`
    const mixed = mixedBy((v) => [flat ? v[flat] ?? null : null, k.get((swapped(k) ? motionView : (c) => c)(v.comp ?? { instances: [] }), idx) ?? null])
    const knob = { key: k.key, label: k.label, section: k.section, type: k.type, step: k.step, mixed }
    if (k.type === 'color') return { ...knob, value, resolved: resolveColor(value, palette) ?? undefined, onChange: (v) => writeKnob(k, resolveColor(v, palette) ?? v) }
    if (k.type === 'select') return { ...knob, value, options: knobOptions(k, view, idx), onChange: (v) => writeKnob(k, v) }
    const raw = flat && layer[flat]
    return { ...knob, ...knobRange(k, view, idx), value: typeof raw === 'number' ? raw : value, bound: isBinding(raw), onChange: typeof raw === 'number' ? (v) => setProp(flat, v) : (v) => writeKnob(k, v) }
  })

  const selInst = insts[idx]
  const stored = selInst?.path?.points
  const blendRaw = layer[MORPH_BLEND.key]
  return {
    presets: { tree: KINETIC_TREE, list: KINETIC_PRESETS, current: KINETIC_PRESETS.find((p) => p.id === layer.presetId) ?? KINETIC_PRESETS[0], onPick: applyPreset },
    elements: insts, selected: idx, marked, onSelect: selectElement,
    onMark: (id) => setMarked((m) => (m.includes(id) ? m.filter((x) => x !== id) : [...m, id])),
    onGroup: () => {
      if (marked.length < 2) return
      const existing = new Set(insts.map((x) => x.group).filter(Boolean))
      let n = 1
      while (existing.has(`g${n}`)) n++
      writeInstances(insts.map((x) => (marked.includes(x.id) ? { ...x, group: `g${n}` } : x)))
      setMarked([])
    },
    onUngroup: () => {
      if (!marked.length) return
      writeInstances(insts.map((x) => (marked.includes(x.id) ? { ...x, group: null } : x)))
      setMarked([])
    },
    onAdd: () => {
      const s = { id: uid(), text: 'Text' }
      if (insts[idx]?.fill) s.fill = insts[idx].fill
      writeInstances([...insts, mergeInstance(s, insts.length)])
      selectElement(insts.length)
    },
    onDuplicate: (i) => { const next = [...insts]; next.splice(i + 1, 0, { ...structuredClone(insts[i]), id: uid() }); writeInstances(next); selectElement(i + 1) },
    onRemove: (i) => { if (insts.length <= 1) return; writeInstances(insts.filter((_, j) => j !== i)); selectElement(Math.min(i, insts.length - 2)) },
    onMove: move,
    onEditOnCanvas: () => window.dispatchEvent(new CustomEvent('kol:kinetic-edit', { detail: { id: layer.id, index: idx } })),
    onText: (text) => patchInstance(idx, { text }),
    theme: { options: THEME_OPTIONS, value: layer.themeId ?? DEFAULT_THEME, invert: !!layer.themeInvert, onChange: applyTheme },
    textColor: {
      value: insts[0]?.fill, resolved: resolveColor(insts[0]?.fill, palette) ?? undefined,
      onChange: (v) => writeComp({ ...comp, instances: insts.map((x) => ({ ...x, fill: resolveColor(v, palette) ?? v })) }),
    },
    rolls: { onPreset: onRollPreset, onRandomise, onReset, onColor: onRollColor, onAllElements: onRandomiseAll },
    seed: { value: seed.value, onCommit: (raw) => { const n = Math.floor(Number(raw)); if (Number.isFinite(n) && n >= 0) seed.commit(n) } },
    mixed: {
      preset: mixedBy((v) => v.presetId ?? null),
      text: mixedBy((v) => v.comp?.instances?.[idx]?.text ?? ''),
      theme: mixedBy((v) => v.themeId ?? DEFAULT_THEME),
      invert: mixedBy((v) => !!v.themeInvert),
      textColor: mixedBy((v) => v.comp?.instances?.[0]?.fill ?? null),
    },
    motion: {
      count: motions.length, selected: mIdx, onSelect: setMotionSel,
      onAdd: () => {
        writeInstances(insts.map((x, j) => (j === idx ? { ...x, motions: [...motions, { ...NEW_MOTION }] } : x)))
        setMotionSel(motions.length + 1)
      },
      onRemove: () => {
        writeInstances(insts.map((x, j) => (j === idx ? { ...x, motions: motions.filter((_, m) => m !== mIdx - 1) } : x)))
        setMotionSel(mIdx - 1)
      },
    },
    knobs,
    openType: { features: OPENTYPE_FEATURES, value: selInst?.opentype ?? {}, onToggle: (tag, on) => patchInstance(idx, { opentype: { ...(selInst?.opentype ?? {}), [tag]: on } }) },
    path: selInst?.path?.type === 'custom' ? {
      points: Array.isArray(stored) && stored.length >= 2 ? stored : DEFAULT_POINTS,
      onPoints: (pts) => patchInstance(idx, { path: { ...(selInst?.path ?? {}), points: pts } }),
    } : null,
    morphBlend: insts.some((x) => x?.morph?.on) ? {
      value: typeof blendRaw === 'number' ? blendRaw : (insts.find((x) => x?.morph?.on)?.morph?.blend ?? MORPH_BLEND.default),
      bound: isBinding(blendRaw), onChange: (v) => setProp(MORPH_BLEND.key, v),
    } : null,
  }
}
