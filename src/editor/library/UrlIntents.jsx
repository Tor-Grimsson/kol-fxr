import { useEffect, useRef } from 'react'
import { useComposeState } from '../compose/state'
import { useGeneratorLibrary } from './LibraryProvider'
import { findFile } from './shipped'
import { useComposeFile } from '../compose/useComposeFile'
import { getMorph, resetMorph } from '../morph/morphStore'
import { transport } from '../params/transport'
import { keepDoc, keepView, keptDoc, tabsNow, viewOf } from '../tabs/tabs.js'
import { takePlace } from '../files/place.js'
import { saveClip } from '../lib/clipStore.js'

/**
 * UrlIntents — what a chrome does with `?open=<id>` and `?new=…` on mount (plans 08 + 09). Once;
 * the params leave the URL after, so a reload is a reload.
 *
 *   ?open=<id>   opens that saved file through `loadPreset` — after the chrome's own boot (the
 *                default-aspect seed runs in a mount effect after this one and was overwriting the
 *                file's aspect) — adopting its id and name so a plain Save overwrites it. A morph
 *                file also loads its steps into the morph store, so labs opens on the Morph tab.
 *   ?new=1       an empty frame: layers cleared, no current file.
 *   ?new=morph   the same, and the Morph tab's first-step picker opens.
 *
 * The draft-restore prompt stands down for both (compose/state), and labs' `?preset` seed yields.
 *
 * A FILE WITHOUT A COVER GETS ONE ON OPEN (plan 39 § 3.1): files saved before 2026-10-09 carry no
 * `thumb`. Generators draw on live canvases, so a cover can only be taken from a mounted frame — once
 * the opened file has rendered, its frame is captured and written as the thumb, nothing else touched.
 */
/* how long an opened file gets to draw before its cover is taken — generators need a few frames */
const COVER_DELAY_MS = 1500

/* a selection kept as places in the layer tree, not ids: an opened file's layers get new ids (reidLayers), its tree's
   shape stays (the tabs, plan 77 10.1) */
const pathOf = (layers, id, at = []) => {
  for (let i = 0; i < (layers?.length ?? 0); i++) {
    if (layers[i].id === id) return [...at, i]
    const p = pathOf(layers[i].children, id, [...at, i])
    if (p) return p
  }
  return null
}
const idAt = (layers, path) => path.reduce((ls, i, k) => (k === path.length - 1 ? ls?.[i]?.id : ls?.[i]?.children), layers)

export function urlIntent() {
  const q = new URLSearchParams(window.location.search)
  return { open: q.get('open'), fresh: q.get('new') }
}

export default function UrlIntents() {
  const { loadPreset, clearLayers, layers, selectedIds, selectMany, currentPresetName, addLayer } = useComposeState()
  const { setThumb } = useGeneratorLibrary()
  /* the freshest capture — the one from this render would see the frame BEFORE the file loaded */
  const fileRef = useRef(null)
  fileRef.current = useComposeFile()
  const done = useRef(false)
  /* THE TAB'S UNSAVED STATE (plan 77 10.1): the file this screen opened for its tab is kept as it stands when the screen
     goes (another tab, Home, a reload), and comes back in place of the stored file. `mine` is that tab's id */
  const mine = useRef(null)
  const nameRef = useRef(null)
  nameRef.current = currentPresetName
  useEffect(() => {
    const keep = () => { if (mine.current && ready.current) keepDoc(mine.current, { spec: fileRef.current.buildSpec(nameRef.current), morph: getMorph() }) }
    window.addEventListener('pagehide', keep)
    return () => { window.removeEventListener('pagehide', keep); keep() }
  }, [])
  /* the lit tab's selection: put back once the opened file's layers are in, then kept as it changes */
  const pending = useRef(null)
  const ready = useRef(false)
  useEffect(() => {
    if (pending.current && layers.length) {
      const ids = pending.current.map((p) => (p === 'canvas' ? p : idAt(layers, p))).filter(Boolean)
      pending.current = null
      if (ids.length) { selectMany(ids); return }
    }
    if (ready.current) keepView({ selection: selectedIds.map((id) => (id === 'canvas' ? id : pathOf(layers, id))).filter(Boolean) })
  }, [layers, selectedIds, selectMany])
  useEffect(() => {
    if (done.current) return
    done.current = true
    const url = new URL(window.location.href)
    const { open, fresh } = urlIntent()
    if (!open) ready.current = true
    if (!open && !fresh) return
    if (open) {
      const stored = findFile(open)
      if (tabsNow().active === open) mine.current = open
      const kept = mine.current && keptDoc(open)
      const item = kept ? { ...kept.spec, id: open, shipped: stored?.shipped, morph: kept.morph } : stored
      if (item) {
        if (kept) resetMorph(kept.morph ?? {})
        else if (item.mode === 'morph' && item.morph) resetMorph({ active: true, ...item.morph, fileId: item.shipped ? null : item.id, fileName: item.name ?? null })
        else resetMorph()
        /* a morph file is motion: it opens playing, in every chrome (the randomiser landed on step 1, still) */
        setTimeout(() => {
          loadPreset(item)
          pending.current = viewOf()?.selection?.length ? viewOf().selection : null
          ready.current = true
          /* a layer FX placed here (plan 110 6.3): added once the file is in, a clip's bytes kept as a dropped clip's */
          const place = takePlace(open)
          if (place) setTimeout(() => {
            pending.current = null
            const id = addLayer(place[0], place[1])
            if (place[1].srcType === 'video' && /^blob:/.test(place[1].src ?? '')) fetch(place[1].src).then((r) => r.blob()).then((b) => saveClip(id, b)).catch(() => {})
          }, 0)
          /* the morph's length is the transport's (plan 14 § 4 — the rail has no Length of its own) */
          if ((kept || item.mode === 'morph') && item.morph?.seconds > 0) transport.setLoopSeconds(item.morph.seconds) /* NOTHING AUTO-STARTS (plan 49 10.1, user 2026-10-31: "NEVER AUTO START, just start on play") */
          /* a shipped file's cover is drawn on demand (FileCover) — never a data URL in the user's quota */
          if (!kept && !item.thumb && !item.shipped) setTimeout(async () => {
            const thumb = await fileRef.current?.captureThumb()
            if (thumb) setThumb('preset', item.id, thumb)
          }, COVER_DELAY_MS)
        }, 0)
      } else { ready.current = true; if (typeof console !== 'undefined') console.warn(`open: no saved file ${open}`) }
    } else if (fresh) {
      clearLayers()
      resetMorph(fresh === 'morph' ? { active: true, picker: 'preset' } : {})
    }
    /* strip the params on the next tick — this is a child effect and runs BEFORE the provider's
       restore check and labs' seed, which read the URL themselves */
    setTimeout(() => {
      url.searchParams.delete('open'); url.searchParams.delete('new')
      window.history.replaceState(window.history.state, '', url.pathname + (url.search || '') + url.hash)
    }, 0)
  }, [loadPreset, clearLayers, setThumb, addLayer])
  return null
}
