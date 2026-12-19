/* IMAGE AS FIELD (plan 53 § 4.1): the photo a generate layer reads, as a brightness sampler in its ART-BOX
 * units. The photo is read AS PLACED on the canvas — document point → the photo's frame → its crop window
 * (or its cover fit) → the image — so a generate layer over a photo screens exactly what shows, and a new
 * crop re-renders. Pixels load once per src (generate/picture.js). A piece in Labs carries its own picture
 * instead (plan 104 1.1; generateCore.js `imageOf`). */
import { useEffect, useMemo, useState } from 'react'
import { useComposeState } from '../compose/state'
import { findLayerDeep } from '../compose/helpers'
import { photoOf } from '../compose/layerModel'
import { loadPicture, photoSampler } from '../../generate/picture.js'

export { photoSampler }

export function useGenerateImage(layer) {
  const { layers } = useComposeState()
  const wants = layer.fKind === 'image' || layer.gKind === 'image'
  /* a photo layer, or a layer whose fill is an image (W22) */
  const photo = wants && layer.fImgLayer ? photoOf(findLayerDeep(layers, layer.fImgLayer)) : null
  const src = photo?.src ?? null
  const [L, setL] = useState(null)
  useEffect(() => {
    if (!src) { setL(null); return undefined }
    let live = true
    loadPicture(src).then((d) => { if (live) setL(d) }).catch(() => { if (live) setL(null) })
    return () => { live = false }
  }, [src])
  const box = [layer.x, layer.y, layer.w, layer.h, layer.inset]
  /* eslint-disable-next-line react-hooks/exhaustive-deps -- the photo object (its box + crop) and our box are the keys */
  return useMemo(() => (photo && L ? photoSampler(layer, photo, L) : null), [photo, L, ...box])
}
