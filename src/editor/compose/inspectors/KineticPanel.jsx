import { useEffect, useState } from 'react'
import { KineticPanel as KolKineticPanel } from '@kolkrabbi/kol-component'
import { ColorField } from './ColorField'
import { TreePicker } from './TreePicker'
import { resolveColor } from '../state'
import { isBinding } from '../../params/resolve'
import { mulberry32 } from '../../lib/rng'
import { useRollSeed, SeedField } from '../../params/rolls'
import { KINETIC_PRESETS, KINETIC_TREE, presetComp, mergeInstance } from '../../../kinetic/presets'
import { KINETIC_KNOBS, knobOptions, knobRange, randomiseComp, knobBridgeKey } from '../../../kinetic/knobs'
import { OPENTYPE_FEATURES } from '../../../kinetic/features'
import { DEFAULT_POINTS } from '../../../kinetic/paths'
import { THEME_OPTIONS, DEFAULT_THEME, resolveTheme } from '../../lib/themes'
import { useControlSize, RAIL_LABEL_W } from '../../params/controlSize'

/**
 * KineticPanel — the kinetic-type layer's control surface (extracted from
 * ParametersPanel's KineticFields when the layer graduated from preset player
 * to type tool). Three pieces:
 *
 *   Picker    — the LoopPicker-style TYPE > CATEGORY > PRESET stack over
 *               KINETIC_TREE (presets.js). Always above the sub-tab strip,
 *               like the loop picker. Picking resets the whole comp.
 *   Elements  — the comp's instances (user-facing word: "Element"): select /
 *               add / duplicate / remove / reorder, plus GROUPING (labs
 *               TypeEditor): tick rows → Group/Ungroup; grouped elements
 *               move/scale/align/weight/italic/fill as one (writeKnob fans
 *               the GROUP_KEYS out across members). The selected index is
 *               local UI state; every Style/Animation knob targets it.
 *               "Edit on canvas" flips CanvasArea into element-edit mode
 *               (kol:kinetic-edit); element selection syncs both ways via
 *               kol:kinetic-element.
 *   Knobs     — KINETIC_KNOBS (src/kinetic/knobs.js), pure comp transforms
 *               parameterized by the selected instance index, rendered here
 *               rather than via AutoControls because the comp is the layer's
 *               single source of truth (flat mirrors would desync on preset
 *               switches). Every edit writes a fresh comp through setProp
 *               (coalesced history); structural edits (preset, add/remove/
 *               reorder/duplicate, group, motion add/remove, randomise) go
 *               through updateLayer (discrete history).
 *
 * Motion stack (labs MotionControls): the engine composes `motion` plus the
 * `motions` array per element. The Animation tab shows a motion-layer
 * selector — the single-motion knobs edit the SELECTED motion layer via a
 * swap-in/swap-out view over the comp (MOTION_KEYS below).
 *
 * Drawn by KOL's `KineticPanel` (kol-component 0.423.0), fully controlled: fxr keeps the comp, its presets, knobs,
 * rolls, groups and motion stack here and hands the panel their values and writes. fxr's panel is in
 * `_local/retired/102-fxr-48-to-kol/`.
 *
 * Plus ONE flat bindable prop: `morphBlend` (the Animation tab, gated on any
 * element having morph on). The knob writes `layer.morphBlend` write-through
 * — KineticLayer resolves it into every morph-on instance's `morph.blend`
 * before setComposition — so it takes a BindDot and animates like any other
 * flat range param. Note the flat prop, once set, overrides the per-element
 * Style-tab blend.
 */

const MORPH_BLEND_PARAM = { key: 'morphBlend', label: 'Morph blend', type: 'range', min: 0, max: 1, step: 0.01, default: 0.5 }

/* Knobs that address a motion layer — retargeted to the selected stack entry
 * (0 = primary `motion`, n = `motions[n-1]`) via the swap-in view. */
const MOTION_KEYS = new Set(['mode', 'cycles', 'motionAmp', 'motionPhase', 'axis', 'field'])
/* Fresh extra-motion defaults (labs MotionControls NEW_LAYER). */
const NEW_MOTION = { mode: 'glyphwave', cycles: 1, phase: 0.5, amp: 0.3, axis: 'wght', field: 'x' }

/* Knob writes that fan out across a group's members (labs group-aware
 * setters: move / scale / align / set-weight / italic / fill as one).
 * fontSize scales proportionally; offset moves by delta; the rest copy. */
const GROUP_KEYS = new Set(['align', 'italic', 'fill', 'fontSize', 'vfWght', 'offsetX', 'offsetY'])


/* short group tag (a·b·c…) so grouped rows read as a set (labs groupTag) */

export default function KineticPanel({ layer, setProp, updateLayer, palette, renderAnimate, tab, tabStrip, picker = true }) {
  const cs = useControlSize()
  const comp = layer.comp ?? { bg: '#0b0d12', instances: [] }
  const insts = comp.instances ?? []

  /* Selected element — local UI state, clamped so removals never point past
   * the end. Preset picks reset it to the first element. Canvas element-edit
   * mode mirrors it via kol:kinetic-element (both directions). */
  const [sel, setSel] = useState(0)
  const idx = Math.min(sel, Math.max(0, insts.length - 1))
  const selectElement = (i) => {
    setSel(i)
    window.dispatchEvent(new CustomEvent('kol:kinetic-element', { detail: { id: layer.id, index: i, from: 'panel' } }))
  }
  useEffect(() => {
    const onEl = (e) => {
      if (e.detail?.id === layer.id && e.detail.from === 'canvas') setSel(e.detail.index)
    }
    window.addEventListener('kol:kinetic-element', onEl)
    return () => window.removeEventListener('kol:kinetic-element', onEl)
  }, [layer.id])

  /* Grouping — rows ticked for Group/Ungroup (labs TypeEditor marked). */
  const [marked, setMarked] = useState([])
  const toggleMark = (id) => setMarked((m) => (m.includes(id) ? m.filter((x) => x !== id) : [...m, id]))
  const groupMembers = (i) => {
    const g = insts[i]?.group
    if (!g) return [i]
    return insts.reduce((acc, x, j) => (x.group === g ? [...acc, j] : acc), [])
  }

  /* Motion stack — which motion layer the Animation knobs edit. 0 = the
   * primary `motion`; n = `motions[n-1]`. Clamped per element. */
  const [motionSel, setMotionSel] = useState(0)
  const motions = insts[idx]?.motions ?? []
  const mIdx = Math.min(motionSel, motions.length)
  /* View with the selected extra motion swapped into inst.motion, so the
   * single-motion knobs (get/set/when) read and patch it unchanged. */
  const motionView = (c) => ({
    ...c,
    instances: (c.instances ?? []).map((x, j) => (j === idx ? { ...x, motion: { ...(x.motions?.[mIdx - 1] ?? {}) } } : x)),
  })
  const viewFor = (k) => (MOTION_KEYS.has(k.key) && mIdx > 0 ? motionView(comp) : comp)

  /* Picking a preset resets the whole composition (loop preset semantics —
   * a curated starting point, not a patch). Discrete history entry. */
  const applyPreset = (preset) => {
    if (!preset) return
    updateLayer(layer.id, { presetId: preset.id, presetLabel: preset.label, comp: presetComp(preset) })
    setSel(0)
    setMotionSel(0)
  }

  /* Immutable comp writes — knobs return fresh objects all the way down so
   * the renderer's identity check re-applies the composition. */
  const writeComp = (next) => setProp('comp', next)
  const writeInstances = (instances) => updateLayer(layer.id, { comp: { ...comp, instances } })
  const patchInstance = (i, partial) =>
    writeComp({ ...comp, instances: insts.map((x, j) => (j === i ? { ...x, ...partial } : x)) })

  /* Group / Ungroup the ticked rows — a shared group id per Group press.
   * Structural → discrete history. */
  const groupMarked = () => {
    if (marked.length < 2) return
    const existing = new Set(insts.map((x) => x.group).filter(Boolean))
    let n = 1
    while (existing.has(`g${n}`)) n++
    writeInstances(insts.map((x) => (marked.includes(x.id) ? { ...x, group: `g${n}` } : x)))
    setMarked([])
  }
  const ungroupMarked = () => {
    if (!marked.length) return
    writeInstances(insts.map((x) => (marked.includes(x.id) ? { ...x, group: null } : x)))
    setMarked([])
  }

  /* ONE write path for every knob:
   *   - motion knobs with an extra layer selected → swap-out into `motions`
   *   - GROUP_KEYS on a grouped element → fan out across members
   *   - everything else → the knob's plain per-instance transform */
  const writeKnob = (k, v) => {
    if (MOTION_KEYS.has(k.key) && mIdx > 0) {
      const nextView = k.set(motionView(comp), v, idx)
      const m = nextView.instances?.[idx]?.motion ?? {}
      patchInstance(idx, { motions: motions.map((mm, j) => (j === mIdx - 1 ? m : mm)) })
      return
    }
    const members = groupMembers(idx)
    if (members.length > 1 && GROUP_KEYS.has(k.key)) {
      let next = comp
      if (k.key === 'fontSize') {
        /* labs group-aware corner scale — proportional font-size across members */
        const base = Number(k.get(comp, idx)) || 1
        const factor = v / base
        for (const j of members) {
          const cur = Number(k.get(comp, j)) || base
          next = k.set(next, Math.max(8, Math.min(1200, Math.round(cur * factor))), j)
        }
      } else if (k.key === 'offsetX' || k.key === 'offsetY') {
        /* move as one — every member shifts by the primary's delta */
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

  /* Randomise — seeded rolls of the tractable knobs (noRandom/when honored
   * in randomiseComp), per selected element or across ALL elements (labs
   * KineticPage rolled every instance). One mulberry32 stream per press;
   * the seed persists on the layer (`_rollSeed`) and a manually-typed seed
   * reproduces the roll once. Discrete history entry, like a preset pick. */
  const seed = useRollSeed(layer)
  /* `tabs` narrows a roll to one scope: 'style' is the Type cell, 'anim' the Motion cell (the knob catalog's tabs) */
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
  /* THE LOOP RAIL'S ROLLS FOR TYPE (plan 40 § 4.3, user 2026-10-24: *"kinetic and type dont have any ranomise
     options"*): another preset of this category · a theme + invert · back to the preset */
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

  /* Theme / invert quick-set (ParametersPanel's loop-theme semantics, applied
   * comp-natively): resolveTheme → frame bg + every element's fill. Discrete. */
  const applyTheme = (id, inv) => {
    const t = resolveTheme(id, inv)
    updateLayer(layer.id, {
      themeId: id, themeInvert: inv,
      comp: { ...comp, bg: t.bg, instances: insts.map((x) => ({ ...x, fill: t.fg })) },
    })
  }
  /* "Text colour" — every element's fill in one write (labs onAllFill). */
  const onAllFill = (hex) => writeComp({ ...comp, instances: insts.map((x) => ({ ...x, fill: hex })) })

  /* labs-effect (LabsParams) = Generate + Style as one flow; the knob
   * catalog only knows the three editor tabs, so it reads as 'style'. */
  const knobTab = tab === 'labs-effect' ? 'style' : tab
  const anyMorph = insts.some((x) => x?.morph?.on)
  const selInst = insts[idx]

  /* the element rows' writes (labs Layout tab): add, duplicate, remove (never the last), move the selection */
  const uid = () => {
    let n = insts.length
    while (insts.some((x) => x.id === `i${n}`)) n++
    return `i${n}`
  }
  const onAdd = () => {
    const s = { id: uid(), text: 'Text' }
    if (insts[idx]?.fill) s.fill = insts[idx].fill
    writeInstances([...insts, mergeInstance(s, insts.length)])
    selectElement(insts.length)
  }
  const onDuplicate = (i) => {
    const next = [...insts]
    next.splice(i + 1, 0, { ...structuredClone(insts[i]), id: uid() })
    writeInstances(next)
    selectElement(i + 1)
  }
  const onRemove = (i) => {
    if (insts.length <= 1) return
    writeInstances(insts.filter((_, j) => j !== i))
    selectElement(Math.min(i, insts.length - 2))
  }
  const onMove = (d) => {
    const to = idx + d
    if (to < 0 || to >= insts.length) return
    const next = [...insts]
    const [m] = next.splice(idx, 1)
    next.splice(to, 0, m)
    writeInstances(next)
    selectElement(to)
  }

  /* each knob of the tab, resolved: its value through the motion-layer view, a bound flat key read-only, the slider
     writing the flat key while one is set (an unbind's number), else the comp */
  const knobs = KINETIC_KNOBS.filter((k) => k.tab === knobTab && (!k.when || k.when(viewFor(k), idx))).map((k) => {
    const view = viewFor(k)
    const value = k.get(view, idx)
    const write = (v) => writeKnob(k, v)
    if (k.type === 'color') return { key: k.key, label: k.label, section: k.section, type: 'color', value, onChange: (v) => write(resolveColor(v, palette) ?? v) }
    if (k.type === 'select') return { key: k.key, label: k.label, section: k.section, type: 'select', value, options: knobOptions(k, view, idx), onChange: write }
    const { min, max } = knobRange(k, view, idx)
    const flat = MOTION_KEYS.has(k.key) && mIdx > 0 ? null : knobBridgeKey(idx, k.key)
    const raw = flat && layer[flat]
    return {
      key: k.key, label: k.label, section: k.section, type: 'range', min, max, step: k.step ?? 1,
      value: typeof raw === 'number' ? raw : value, bound: isBinding(raw),
      onChange: typeof raw === 'number' ? (v) => setProp(flat, v) : write,
      animate: flat && renderAnimate?.({ key: flat, label: k.label, type: 'range', min, max, step: k.step ?? 1, default: typeof value === 'number' ? value : min }),
    }
  })

  const stored = selInst?.path?.points
  const blendRaw = layer[MORPH_BLEND_PARAM.key]
  return (
    <KolKineticPanel
      tab={tab} tabStrip={tabStrip} size={cs} labelWidth={RAIL_LABEL_W}
      picker={picker && <TreePicker tree={KINETIC_TREE} presets={KINETIC_PRESETS} current={KINETIC_PRESETS.find((p) => p.id === layer.presetId) ?? KINETIC_PRESETS[0]} onPick={applyPreset} inline />}
      elements={insts} selected={idx} marked={marked} onSelect={selectElement} onMark={toggleMark} onGroup={groupMarked} onUngroup={ungroupMarked}
      onAdd={onAdd} onDuplicate={onDuplicate} onRemove={onRemove} onMove={onMove}
      onEditOnCanvas={() => window.dispatchEvent(new CustomEvent('kol:kinetic-edit', { detail: { id: layer.id, index: idx } }))}
      onText={(text) => patchInstance(idx, { text })}
      theme={{ options: THEME_OPTIONS, value: layer.themeId ?? DEFAULT_THEME, invert: !!layer.themeInvert, onChange: applyTheme }}
      textColor={{ value: insts[0]?.fill, onChange: (v) => onAllFill(resolveColor(v, palette) ?? v) }}
      renderColor={({ label, value, onChange }) => <ColorField inline label={label} value={value} onChange={onChange} palette={palette} />}
      rolls={{ onPreset: onRollPreset, onRandomise, onReset, onColor: onRollColor, onAllElements: onRandomiseAll }}
      seed={<SeedField seed={seed} />}
      motion={{
        count: motions.length, selected: mIdx, onSelect: setMotionSel,
        onAdd: () => {
          writeInstances(insts.map((x, j) => (j === idx ? { ...x, motions: [...motions, { ...NEW_MOTION }] } : x)))
          setMotionSel(motions.length + 1)
        },
        onRemove: () => {
          if (mIdx === 0) return
          writeInstances(insts.map((x, j) => (j === idx ? { ...x, motions: motions.filter((_, m) => m !== mIdx - 1) } : x)))
          setMotionSel(mIdx - 1)
        },
      }}
      knobs={knobs}
      openType={{ features: OPENTYPE_FEATURES, value: selInst?.opentype ?? {}, onToggle: (tag, on) => patchInstance(idx, { opentype: { ...(selInst?.opentype ?? {}), [tag]: on } }) }}
      path={selInst?.path?.type === 'custom' ? {
        points: Array.isArray(stored) && stored.length >= 2 ? stored : DEFAULT_POINTS,
        aspect: layer.w > 0 && layer.h > 0 ? layer.w / layer.h : 1,
        onPoints: (pts) => patchInstance(idx, { path: { ...(selInst?.path ?? {}), points: pts } }),
      } : null}
      morphBlend={anyMorph ? {
        value: typeof blendRaw === 'number' ? blendRaw : insts.find((x) => x?.morph?.on)?.morph?.blend ?? MORPH_BLEND_PARAM.default,
        bound: isBinding(blendRaw), onChange: (v) => setProp(MORPH_BLEND_PARAM.key, v), animate: renderAnimate?.(MORPH_BLEND_PARAM),
      } : null}
    />
  )
}
