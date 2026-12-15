import { WindowAssets as KolWindowAssets } from '@kolkrabbi/kol-component'
import {
  bucketOptions, CANVAS_H, CANVAS_W, DEFAULT_BUCKET, isImageType, KOL_LOGO_NATURAL_DIMS, KOL_LOGO_VARIANTS, KolLogo, listMedia,
  mediaSrc, useComposeState,
} from '../engine.js'

/* the Assets window is KOL's `WindowAssets` (kol-ds-ui plan-2026-12-09-fxr-forks-home 3.7) on fxr's logos and media
   client: a logo goes in as a shape at its natural size in the frame's middle, an image as a photo layer at the frame's
   full bounds; Images is the first twelve images of the first store the media client lists */
const THUMBS = 12
const LOGOS = KOL_LOGO_VARIANTS.map((name) => ({ name, logo: <KolLogo variant={name} className="block h-full w-full" /> }))
const loadImages = (signal) => {
  const bucket = bucketOptions()[0]?.value ?? DEFAULT_BUCKET
  return listMedia('', { bucket, signal }).then((objs) => objs.filter((o) => isImageType(o.contentType)).slice(0, THUMBS)
    .map((o) => ({ key: o.key, src: mediaSrc(o.key, bucket), name: o.key.split('/').pop() })))
}

export default function WindowAssets({ onClose }) {
  const { addLayer } = useComposeState()
  const onLogo = (variant) => {
    const dims = KOL_LOGO_NATURAL_DIMS[variant] ?? { w: 320, h: 320 }
    addLayer('shape', { variant, x: (CANVAS_W - dims.w) / 2, y: (CANVAS_H - dims.h) / 2, w: dims.w, h: dims.h })
  }
  const onImage = (o) => addLayer('photo', { src: o.src, fit: 'cover' })
  return <KolWindowAssets logos={LOGOS} onLogo={onLogo} loadImages={loadImages} onImage={onImage} onClose={onClose} />
}
