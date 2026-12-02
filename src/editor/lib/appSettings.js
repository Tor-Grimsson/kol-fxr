/**
 * appSettings — editor-wide preferences, persisted to localStorage. A tiny
 * pub/sub (get / set / subscribe + a React hook) so the Settings menu and the
 * boot path stay in sync within the session. Ported from kol-labs-single
 * lib/appSettings.js, trimmed to the editor's surface.
 *
 *   getAppSettings().defaultAspect        -> '4:5'
 *   setAppSetting('autoplay', true)
 *   const { autoplay } = useAppSettings()  // reactive
 *
 * NOT the light/dark UI theme — that lives in editor/theme.js off <html
 * data-theme>. `defaultTheme` here is the LOOP PALETTE theme id (loops/lib/
 * themes: 'kol' | 'dark' | 'paper' | …) that new loop layers seed from.
 */
import { useEffect, useState } from 'react'

/* Versioned key — a schema bump (renamed/removed field) rolls the suffix so
 * stale shapes are ignored rather than merged. */
const KEY = 'kol-editor-settings'
const VERSION = 1

const DEFAULTS = {
  version: VERSION,
  defaultAspect: '4:5',   // shell/aspects id — seeds the canvas frame at boot
  defaultTheme: 'kol',    // editor/lib/themes id — seeds new loop layers' themeId
  autoplay: false,        // transport starts playing on load
  clipToFrame: true,      // new layers/exports crop to the aspect frame
  labsModDots: false,     // labs rail shows bind dots (M / Settings toggle)
  rollScopes: {},         // Randomize all: scope id → on/off (plan 18 § 3); absent = the default (look on, motion off)
  rollEffects: true,      // Randomize all rolls the effect chain too
  /* showHints REMOVED 2026-08-15 — the placeholder gate moved to the DS
   * (`usePlaceholders()`, kol-component 0.46.0), which owns the preference and
   * persists it under its own `kol-placeholders` key. Keeping a second copy
   * here would be two sources of truth for one switch. */
  defaultLoopSeconds: 4,  // transport loop length seeded at labs boot
  previewRes: 'full',     // 'full' | 'half' — live canvas backing ratio (lib/previewScale.js); exports stay full
  /* THE CANVAS'S INPUTS AS SWITCHES (plan 49 3.2, user 2026-10-31): Grab is C's state ("make a grab toggle in settings
     that turns of and on with C"); Interactions off means the pointer reaches no generator ("Mouse interacts with canvas
     even if C is on or off"); Zoom lock freezes the stage zoom ("LOCK CANVAS ZOOM on toggle and keycommand", Z in Labs). */
  grab: false,
  interactions: true,
  zoomLock: false,
  /* THE EDITOR'S STYLE (plan-2026-11-19-kolbox-whats-left C3): 'default' | 'kolbox', the Style row in Settings. A host
     reads it to mount `<DesignEditor variant>`; a `variant` prop the host passes wins. Never the theme. */
  style: 'default',
  /* WRITE'S DEFAULTS (plan 66 7.2): what a new document's page starts with, { paper, ink, margins: { l, r, t, b } };
     unset, the app's own */
  writePage: null,
  /* LINE SWELL'S SAVED SLOTS IN LABS (plan 76 4.3): { [form]: [values] }, the sheet tiles Save keeps for a Labs loop.
     Labs has no file, and a preset link seeds a fresh layer, so they live here; an effect row keeps its own in the file */
  lineSwellSlots: {},
}

function load() {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) || '{}')
    /* Drop a mismatched-version blob wholesale — no field-level migration. */
    if (raw.version !== VERSION) return { ...DEFAULTS }
    return { ...DEFAULTS, ...raw }
  } catch { return { ...DEFAULTS } }
}

let state = load()
const subs = new Set()

export function getAppSettings() { return state }

export function setAppSetting(key, value) {
  state = { ...state, [key]: value }
  try { localStorage.setItem(KEY, JSON.stringify(state)) } catch { /* private mode — ignore */ }
  store?.save(state)
  subs.forEach((fn) => fn(state))
}

/* A host's settings store — `{ load() → Promise<object|null>, save(object) }`,
 * e.g. a D1 row keyed by tool (2026-09-27). localStorage stays the instant
 * boot cache; the store's copy lands when it resolves and wins, and every
 * later write goes through to it. `null` detaches. */
let store = null
export function setSettingsStore(next) {
  store = next ?? null
  store?.load().then((saved) => {
    if (store !== next || !saved || saved.version !== VERSION) return
    state = { ...DEFAULTS, ...saved }
    try { localStorage.setItem(KEY, JSON.stringify(state)) } catch { /* private mode — ignore */ }
    subs.forEach((fn) => fn(state))
  }).catch(() => { /* store unreachable — the cache stands */ })
}

export function subscribeAppSettings(fn) { subs.add(fn); return () => subs.delete(fn) }

export function useAppSettings() {
  const [s, set] = useState(state)
  useEffect(() => subscribeAppSettings(set), [])
  return s
}

/* Convenience reads — mount/boot consumers pull one field without the hook. */
export const defaultAspect     = () => state.defaultAspect || '4:5'
export const defaultLoopTheme  = () => state.defaultTheme || 'kol'
export const defaultAutoplay   = () => state.autoplay === true
export const defaultClipToFrame = () => state.clipToFrame !== false
