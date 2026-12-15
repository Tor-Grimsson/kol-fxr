import { useEffect, useRef, useState } from 'react'
import { CANVAS_H, CANVAS_W, getMediaClient, findLayerDeep, proxied, useComposeState } from '../engine.js'
import { SAMPLE_LINE } from '../../app/sampleMedia.js'
import { MediaPicker, mediaLevel } from '@kolkrabbi/kol-component'

/* The media picker: KOL's MediaPicker (it was lifted from this window, plan-2026-12-06-media-kolbox 3.1) on the media
   client the screen set, with the sample library's line when the host has connected none. fxr's own drawing of it is in
   _local/retired/106-media-picker-window/ (kol-ds-ui plan-2026-12-09-fxr-forks-home 3.1). What stays fxr's is the engine
   part below: `pickMedia` and the host that puts the pick on a layer. */
export const level = mediaLevel

export default function WindowMediaPicker({ open, accept = ['image', 'video'], onClose, onSelect }) {
  const client = getMediaClient()
  return <MediaPicker open={open} accept={accept} onClose={onClose} onSelect={onSelect} client={client} note={client.sample ? SAMPLE_LINE : undefined} />
}

/* `await pickMedia({ accept, layerId })` opens the picker from anywhere on the screen and puts the pick where the real
   doors put it: with `layerId`, that photo layer's source (the real PhotoFileTab and photo inspector: src through the
   proxy, srcType image or video); without, a new photo layer contained to 720 and centred, as the real Insert image
   makes one. Resolves the pick ({ url, contentType, kind }) or null on cancel. The host is mounted with the screen's
   windows (editor/Windows.jsx), inside the engine's providers. */
let host = null
export const pickMedia = (ask = {}) => new Promise((resolve) => (host ? host({ ...ask, resolve }) : resolve(null)))

export function WindowMediaPickerHost() {
  const { addLayer, updateLayer, beginTransaction, commitTransaction, layers } = useComposeState()
  const [ask, setAsk] = useState(null)
  const live = useRef(null)
  useEffect(() => {
    const show = (next) => { live.current?.resolve(null); live.current = next; setAsk(next) }
    host = show
    return () => { if (host === show) host = null }
  }, [])
  const done = (pick) => { const a = live.current; live.current = null; setAsk(null); a?.resolve(pick) }
  const place = (url, { contentType, kind } = {}) => {
    const a = live.current
    const src = proxied(url)
    const srcType = kind === 'video' ? 'video' : 'image'
    /* `place: false`: the caller puts the pick itself (Labs' one layer, round 4, 7.3) */
    if (a?.place === false) { done({ url, contentType, kind }); return }
    if (a?.layerId && a.fill) {
      /* `fill`: the pick is that layer's image fill (W22: photo is a fill); a solid or no fill becomes the image */
      const prev = findLayerDeep(layers, a.layerId)?.fill
      const base = prev?.type === 'image' || prev?.type === 'video' ? prev : { mode: 'fill', fit: 'cover' }
      /* a clip is the Video paint, a picture the Image paint (plan 60 1.3: the object the Fill picker makes) */
      beginTransaction(); updateLayer(a.layerId, { fill: { ...base, src, srcType, type: srcType } }); commitTransaction()
    } else if (a?.layerId) {
      beginTransaction(); updateLayer(a.layerId, { src, srcType }); commitTransaction()
    } else {
      const img = new Image()
      img.onload = () => {
        if (!img.naturalWidth || !img.naturalHeight) return
        const k = Math.min(1, 720 / img.naturalWidth, 720 / img.naturalHeight)
        const w = Math.round(img.naturalWidth * k), h = Math.round(img.naturalHeight * k)
        addLayer('photo', { src, srcType, x: Math.round((CANVAS_W - w) / 2), y: Math.round((CANVAS_H - h) / 2), w, h, fit: 'cover' })
      }
      img.src = src
    }
    done({ url, contentType, kind })
  }
  return <WindowMediaPicker open={!!ask} accept={ask?.accept} onClose={() => live.current && done(null)} onSelect={place} />
}
