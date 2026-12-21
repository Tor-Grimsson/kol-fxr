/* THE NEW WINDOW'S SIZES (plan 116 2.3): KOL's `WindowNew` draws them; this file owns the list per kind and the
   user's own, kept in `fxr.new.mine` (docs: 03-files-and-accounts/06-storage-map). */
import { PRESET_SIZES } from '../shell/aspects.js'

const s = (id, name, w, h) => ({ id, name, w, h })

const SOCIAL = { title: 'Social', presets: [s('post', 'Post', 1080, 1080), s('portrait', 'Portrait', 1080, 1350), s('story', 'Story', 1080, 1920), s('header', 'Header', 1500, 500)] }
const SCREEN = { title: 'Screen', presets: [s('hd', 'HD', 1920, 1080), s('4k', '4K', 3840, 2160), s('desktop', 'Desktop', 1440, 900), s('phone', 'Phone', 390, 844)] }
const PRINT = { title: 'Print at 300 dpi', presets: [s('a3', 'A3', 3508, 4961), s('a4', 'A4', 2480, 3508), s('a5', 'A5', 1748, 2480), s('letter', 'Letter', 2550, 3300)] }
/* Labs draws at an aspect, so its sizes are the aspects it has */
const ASPECT_NAMES = { '1:1': 'Square', '4:5': 'Portrait', '3:5': 'Tall', '9:16': 'Story', '5:4': 'Landscape', '5:3': 'Wide', '16:9': 'Screen' }
const ASPECTS = { title: 'Aspects', presets: Object.entries(PRESET_SIZES).map(([id, { w, h }]) => s(`aspect-${id}`, `${ASPECT_NAMES[id]} ${id}`, w, h)) }

export const KINDS = [{ key: 'editor', label: 'Design' }, { key: 'lyr', label: 'LYR' }, { key: 'labs', label: 'Labs', transparent: false }]
export const GROUPS = { editor: [SOCIAL, SCREEN, PRINT], lyr: [SOCIAL, PRINT, SCREEN], labs: [ASPECTS] }

/* the aspect Labs opens at for a size: the one nearest its ratio (Labs draws at an aspect, not a pixel size) */
export const aspectFor = (w, h) => Object.entries(PRESET_SIZES).reduce((best, [id, p]) => (Math.abs(Math.log((p.w / p.h) / (w / h))) < best.d ? { id, d: Math.abs(Math.log((p.w / p.h) / (w / h))) } : best), { id: '1:1', d: Infinity }).id

const KEY = 'fxr.new.mine'
export const readMine = () => { try { return JSON.parse(localStorage.getItem(KEY)) ?? [] } catch { return [] } }
export function saveMine({ name, w, h }) {
  const mine = readMine().filter((p) => !(p.w === w && p.h === h))
  const next = [{ id: `mine-${w}x${h}`, name, w, h }, ...mine]
  localStorage.setItem(KEY, JSON.stringify(next))
  return next
}
