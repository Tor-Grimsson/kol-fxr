import {
  CategoryScreen as KolCategoryScreen, EffectScreen as KolEffectScreen, EntryScreen as KolEntryScreen,
  SourceScreen as KolSourceScreen, useSheetFrame,
} from '@kolkrabbi/kol-component'
import {
  effectHost, ensureWebcam, FILTERS, flatCategories, GENERATIVE_TREE, GROUP_ICONS, stillToDataUrl, transport, useComposeState, useLayerEdit,
} from './engine.js'
import { pickMedia } from '../shell/windows/WindowMediaPicker.jsx'

/* The randomiser's cards are KOL's (RandomiserScreens, kol-component 0.422.0): EntryScreen, CategoryScreen, EffectScreen,
   SourceScreen. fxr hands them the room under the stage (useRailCap), the way out (leave), the transport and the engine's
   lists and writes. fxr's cards are in `_local/retired/102-fxr-48-to-kol/`. */
export { useSheetFrame }

/* THE PHONE'S SPLIT (plan 59 W7.3): a bottom Rail is at most the room the frame leaves under a full-width stage (never
   under 40% of the screen; ponytail: 40 is a floor for tall aspects, by eye), so the stage keeps the full width above
   it on every screen. The live panel and the menus read the same cap */
export const useRailCap = () => {
  const { canvasW, canvasH } = useComposeState()
  return `max(calc(100dvh - 100vw * ${canvasH / canvasW}), 40dvh)`
}

/* ESCAPE ALWAYS WORKS (his, 2026-11-28): a card with neither Back nor close leaves the screen, back to where he came from,
   or Home when there is nowhere to go back to */
export const leave = () => { if (window.history.length > 1) window.history.back(); else window.location.hash = '#/home' }

export const iconOf = (entry) => GROUP_ICONS[`gen:${entry.label}`] ?? 'square'
/* the effect list a layer takes: one engine effect at most in a chain */
export const effectCategories = (layer, chain) => {
  const { engineHost } = effectHost(layer)
  const engineOk = engineHost && !chain.some((s) => s.def?.kind === 'engine')
  return flatCategories(FILTERS.filter((f) => f.kind !== 'engine' || engineOk))
}

export function EntryScreen(props) {
  return <KolEntryScreen cap={useRailCap()} onLeave={leave} {...props} />
}

export function CategoryScreen(props) {
  return <KolCategoryScreen cap={useRailCap()} onLeave={leave} transport={transport} generators={GENERATIVE_TREE} iconOf={iconOf} {...props} />
}

export function EffectScreen({ layer, chain, ...props }) {
  return <KolEffectScreen cap={useRailCap()} onLeave={leave} transport={transport} categories={effectCategories(layer, chain)} {...props} />
}

/* Effects' first step: the media it works on. The writes are the real useSourceInput's (LabsSourcePicker.jsx) */
export function SourceScreen({ layer, onBack }) {
  const { patch } = useLayerEdit(layer.id)
  const onFile = (file) => {
    if (file.type.startsWith('video/')) patch({ src: URL.createObjectURL(file), srcType: 'video' })
    else stillToDataUrl(file).then((src) => patch({ src, srcType: 'image' }))
  }
  return (
    <KolSourceScreen cap={useRailCap()} onLeave={leave} transport={transport} onBack={onBack} onFile={onFile}
      onLibrary={() => pickMedia({ accept: ['image', 'video'], layerId: layer.id })}
      onCamera={() => ensureWebcam(layer.id).then(() => patch({ src: null, srcType: 'webcam' }))} />
  )
}
