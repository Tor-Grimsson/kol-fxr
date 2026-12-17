import { useSyncExternalStore } from 'react'
import { useColorTarget } from '../engine.js'
import { WindowSwatches as KolWindowSwatches } from '@kolkrabbi/kol-component'

/* Swatches: KOL's WindowSwatches (kol-ds-ui plan-2026-12-09-fxr-forks-home 3.16) bound to the engine's colour target.
   The stores are fxr's: Recent (this session's last eight picks) and Custom (kept in "kol.editor.swatches"). */
const CUSTOM_KEY = 'kol.editor.swatches'
const RECENT_MAX = 8
let recent = []
let custom = (() => { try { return JSON.parse(localStorage.getItem(CUSTOM_KEY)) ?? [] } catch { return [] } })()
const subs = new Set()
const emit = () => subs.forEach((f) => f())
const pushRecent = (hex) => { if (!hex) return; recent = [hex, ...recent.filter((h) => h !== hex)].slice(0, RECENT_MAX); emit() }
const addCustom = (hex) => {
  if (!hex || custom.includes(hex)) return
  custom = [...custom, hex]
  try { localStorage.setItem(CUSTOM_KEY, JSON.stringify(custom)) } catch { /* quota or private mode */ }
  emit()
}
const useSwatchStore = () => useSyncExternalStore((f) => { subs.add(f); return () => subs.delete(f) }, () => recent + '|' + custom)

/* the user's own saved colours (Custom), live: the pattern's swatches and its random colours (ColourOwnSwatches-fxr) */
export function useCustomSwatches() { useSwatchStore(); return custom }
export const customSwatches = () => custom

export default function WindowSwatches({ onClose }) {
  const target = useColorTarget()
  useSwatchStore()
  const pick = (hex) => { pushRecent(hex); target.onChange(hex ? hex.toUpperCase() : null) }
  return <KolWindowSwatches value={target.hex} recent={recent} custom={custom} onPick={pick} onAdd={addCustom} onClose={onClose} />
}
