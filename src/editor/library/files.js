import { KIND_ICON } from '../files/kindIcon.js'
import { cover } from './covers.js'
import {
  CANVAS_H, CANVAS_W, GROUPS, KINETIC_PRESETS, PRESETS, getAppSettings, groupOfPreset, listShipped, presetById,
  presetComp, presetLayerPatch, readShippedRaw,
} from './engine.js'

/* WHAT THE LIBRARY LISTS (round 4, W10), by chrome, as the real Library page (apps/editor-hub pages/Library.jsx) builds it:
 *
 *   LABS         every loops preset (under its catalog group, its sub the category) and every kinetic preset, one file each
 *   RANDOMISER   the same pool; a Randomiser file records the pick
 *   EDITOR       the ten editor files the package ships (shipped.js), which the engine opens: the hub's ten are stand-ins
 *                named Preset 1a … for these (its note: "kol-fxr makes these from the editor's own layer kinds")
 *   MORPH        the ten morph files the package ships, the same way (the hub's: "kol-fxr generates these on first load")
 *
 * The card's fields: the date the set shipped (SHIP_DATE, one for every card) and the size of the file Download writes (its
 * spec's JSON; plan 77 1.17, the hub's made-up date and size less a day and plus 97 B a place misled), the cover `cover(i % 40)`, tags the group and category, the details Group, Category, Aspect (Kind, Layers,
 * Aspect for an editor file; Steps, From, To for a morph). Only what ships: the user's own files are Home's (a
 * Duplicate is the user's and lists there, as the package's applyDuplicate says). This device's renames and removals of
 * a shipped file are the package's own
 * override store (shipped.js `renameShipped` / `removeShipped`), applied to every shipped item here by its id. */
const SHIP_DATE = Date.parse('2026-10-19T12:00:00Z')
/* a shipped file's mark: its kind's icon, the one list (plan 90 3.9) */
export const CHROMES = {
  editor: { icon: KIND_ICON.editor, label: 'Editor' },
  labs: { icon: KIND_ICON.labs, label: 'Labs' },
  randomiser: { icon: KIND_ICON.randomiser, label: 'Randomiser' },
  morph: { icon: KIND_ICON.morph, label: 'Morph' },
  monitor: { icon: KIND_ICON.monitor, label: 'Monitor' },
  type: { icon: KIND_ICON.type, label: 'Type' },
  /* the 24 Generate rolls, each opening as an LYR file (plan 114 2.2: the Tuner screen is gone) */
  tune: { icon: KIND_ICON.tune, label: 'Generate' },
}
export const VIEWS = [{ value: 'editor', label: 'EDITOR' }, { value: 'labs', label: 'LABS' }, { value: 'randomiser', label: 'RANDOMISER' }, { value: 'morph', label: 'MORPH' }, { value: 'monitor', label: 'MONITOR' }, { value: 'type', label: 'TYPE' }, { value: 'tune', label: 'GENERATE' }]
const ASPECTS = ['1:1', '4:5', '16:9']

const groupLabel = (p) => { const gid = groupOfPreset(p.id); return GROUPS.find((g) => g.id === gid)?.label ?? gid ?? GROUPS[0].label }
const full = { x: 0, y: 0, w: CANVAS_W, h: CANVAS_H }
const layer = (type, fields) => ({ id: `ship-${type}`, type, visible: true, opacity: 1, blend: 'normal', ...fields })

/* where an item opens: the query it carries and the screen; a new history entry, so back returns to the Library */
export function openAt(params, hash) {
  const url = new URL(window.location.href)
  for (const k of ['open', 'new', 'preset', 'cat']) url.searchParams.delete(k)
  for (const [k, v] of Object.entries(params)) if (v != null) url.searchParams.set(k, v)
  url.hash = hash
  window.history.pushState(null, '', url.pathname + url.search + url.hash)
  window.dispatchEvent(new HashChangeEvent('hashchange'))
}
/* a Randomiser file opens in the Randomiser (round 4, W11), on its pick */
const SCREEN = { editor: '#/editor', labs: '#/labs', randomiser: '#/randomiser', morph: '#/morph' }

const specBytes = (f) => { try { return new TextEncoder().encode(JSON.stringify(f.spec())).length } catch { return 0 } }
/* the hub's item, with what kolbox needs to open, copy and download it */
const item = (chrome, i, f) => ({
  chrome, date: SHIP_DATE, bytes: specBytes(f), cover: cover(i % 40),
  tags: [f.group, ...(f.sub ? [f.sub] : [])].map((t) => t.toLowerCase()), ...f,
})

/* the labs pool: the hub's LABS_POOL */
function pool(chrome, offset) {
  const loops = PRESETS.map((p) => ({ p, name: p.label ?? p.name ?? p.id, group: groupLabel(p), sub: p.sub ?? null, kind: 'loop' }))
  const kinetic = KINETIC_PRESETS.map((p) => ({ p, name: p.label, group: 'Kinetic type', sub: p.sub ?? null, kind: 'kinetic' }))
  return [...loops, ...kinetic].map(({ p, name, group, sub, kind }, i) => {
    const aspect = ASPECTS[(i + offset) % 3]
    const gid = kind === 'loop' ? groupOfPreset(p.id) : null
    return item(chrome, i + offset, {
      id: `ship:${chrome}:${kind === 'kinetic' ? 'type-' : ''}${p.id}`, slug: p.id, name, group, sub,
      details: [{ label: 'Group', value: group }, ...(sub ? [{ label: 'Category', value: sub }] : []), { label: 'Aspect', value: aspect }],
      /* Labs' deep link, the real `?preset=<id>&cat=<group>`; a kinetic preset has no loops group, its id alone */
      open: () => openAt({ preset: p.id, cat: gid }, SCREEN[chrome]),
      spec: () => ({
        mode: chrome, aspect, group, ...(sub ? { sub } : {}), intent: 'whole', palette: null,
        layers: [kind === 'loop'
          ? layer('loop', { ...full, ...presetLayerPatch(presetById(p.id), gid), themeId: getAppSettings().defaultTheme })
          : layer('kinetic', { ...full, presetId: p.id, presetLabel: p.label, comp: presetComp(p) })],
      }),
    })
  })
}

/* a file the package ships: opened through the package's `?open=<id>` intent */
const specOf = (f) => { const { v, id, savedAt, updatedAt, shipped, name, thumb, ...spec } = f; return spec }

function shipped(chrome, offset) {
  return listShipped().filter((f) => f.mode === chrome).map((f, i) => {
    const details = chrome === 'morph'
      ? [{ label: 'Steps', value: f.morph?.steps?.length ?? 0 }, { label: 'From', value: f.name.split(' → ')[0] }, { label: 'To', value: f.name.split(' → ')[1] ?? '' }]
      : [{ label: 'Kind', value: f.group }, { label: 'Layers', value: f.layers.length }, { label: 'Aspect', value: f.aspect }]
    return item(chrome, i + offset, {
      id: f.id, slug: f.id.replace(`ship:${chrome}:`, ''), name: f.name, group: f.group, sub: f.sub ?? null, details,
      ...(f.morph ? { steps: f.name.split(' → ') } : {}),
      open: () => openAt({ open: f.id }, SCREEN[chrome]),
      spec: () => specOf(f),
    })
  })
}

/* MONITOR'S PATCHES (plan 57 W2.1): the patches kol-monitor ships (`src/monitor/data/patches.js`), one file each. The
 * data is Monitor's and loads with the first look at the Library, not with the app; until then the tab is empty. A
 * patch opens on the rack by its name (#/monitor/<name>); Duplicate makes it the user's file. */
let monitorPatches = null
export const loadMonitorPatches = () => import('../../monitor/data/patches.js').then((m) => { monitorPatches = m.patches; built = null })
const monitorList = () => Object.entries(monitorPatches ?? {}).filter(([name]) => name !== 'ref' && name !== 'empty').map(([name, p], i) => {
  const modules = (p.rows ?? []).reduce((n, r) => n + r.modules.length, 0)
  return item('monitor', i + 5, {
    id: `ship:monitor:${name}`, slug: name, name: p.name ?? name, group: 'Patch', sub: null,
    details: [{ label: 'Modules', value: modules }, { label: 'Cables', value: p.connections?.length ?? 0 }],
    open: () => openAt({}, `#/monitor/${encodeURIComponent(name)}`),
    spec: () => ({ mode: 'monitor', intent: 'whole', aspect: '1:1', palette: null, layers: [], patch: { kind: 'patch', description: p.description ?? '', data: { name, ...p } } }),
  })
})

/* THE TYPE LAB'S SAMPLES (plan 68 3.1): the lab's five projects, one file each, never in the library (so never synced).
 * Like Monitor's patches they load with the first look at the Library (typelab/typeFiles.js, with the engine that
 * draws each cover in its own letters). A sample opens in the lab (#/type/<id>); its first change, or Duplicate, makes
 * it the user's file. */
let typeSamples = null
export const loadTypeSamples = () => import('../../typelab/typeFiles.js').then((m) => {
  typeSamples = m.SAMPLE_PROJECTS.map((p) => ({ p, coverSvg: m.coverOf(p), spec: () => m.fileSpec(structuredClone(p)) }))
  built = null
})
const typeList = () => (typeSamples ?? []).map(({ p, coverSvg, spec }, i) => item('type', i + 9, {
  id: p.id, slug: p.id.replace('ship:type:', ''), name: p.name, group: 'Example', sub: null, coverSvg,
  details: [{ label: 'Text', value: p.text }],
  open: () => openAt({}, `#/type/${encodeURIComponent(p.id)}`),
  spec,
}))

/* THE TUNER'S EXAMPLES (plan 72 3.1): the 24 rolls the tuner's engine rolls, one form each, never in the library (so never
 * synced); loaded with the first look at the Library, as Type's samples (tune/tunerFiles.js SEEDS, each cover the roll's
 * mark on its board). A seed opens in the Tuner (#/tune/<id>); its first change, or Duplicate, makes it the user's file. */
let tunerSeeds = null
export const loadTunerSeeds = () => import('../../tune/tunerFiles.js').then((m) => {
  tunerSeeds = m.SEEDS.map((f) => { const spec = m.fileSpec(f); return { f, coverSvg: spec.coverSvg, spec: () => structuredClone(spec) } })
  built = null
})
const tunerList = () => (tunerSeeds ?? []).map(({ f, coverSvg, spec }, i) => item('tune', i + 13, {
  id: f.id, slug: f.id.replace('ship:tune:', ''), name: f.name, group: 'Example', sub: null, coverSvg,
  details: [{ label: 'Mode', value: 'Generate' }],
  open: () => openAt({}, `#/tune/${encodeURIComponent(f.id)}`),
  spec,
}))

/* the hub's place offsets per chrome: labs i, randomiser i + 7, morph i + 3, editor i + 11 */
let built = null
const shippedLists = () => (built ??= {
  labs: pool('labs', 0), randomiser: pool('randomiser', 7), editor: shipped('editor', 11), morph: shipped('morph', 3), monitor: monitorList(), type: typeList(), tune: tunerList(),
})

const overrides = () => { try { return JSON.parse(readShippedRaw() || '{}') } catch { return {} } }

/** The Library's list for a chrome: the shipped files with this device's renames and removals. */
export function libraryList(chrome) {
  const { removed = [], names = {} } = overrides()
  const gone = new Set(removed)
  const ship = shippedLists()[chrome].filter((f) => !gone.has(f.id)).map((f) => (names[f.id] ? { ...f, name: names[f.id] } : f))
  return ship
}

