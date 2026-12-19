import { useEffect, useState } from 'react'
import { Button, ButtonGroup, LabeledControlSection } from '@kolkrabbi/kol-component'
import { proxied, stillToDataUrl, useComposeState, useLayerEdit } from './engine.js'
import { pickMedia } from '../shell/windows/WindowMediaPicker.jsx'
import { ParamList } from './Params.jsx'
import { onPicture, pictureOf, rememberPicture } from './picture.js'

/* THE PICTURE'S ROW (plan 104 2.3): the piece's own picture at the top of its settings, small, with Upload, Library and
   Remove, and under it how it sits in the frame. Upload takes a picture or a clip; a phone's file picker offers its photos
   and its camera. The pick puts the piece on it at once (labs/picture.js `onPicture`); Remove gives back the source the
   piece had. */
const PLACE = [
  { key: 'fit', label: 'Fit', type: 'segmented', default: 'fill', options: [{ value: 'fill', label: 'Fill' }, { value: 'fit', label: 'Fit' }] },
  { key: 'scale', label: 'Size', type: 'range', min: 0.2, max: 4, step: 0.01, default: 1, animatable: false },
  { key: 'x', label: 'Left right', type: 'range', min: -1, max: 1, step: 0.01, default: 0, animatable: false },
  { key: 'y', label: 'Up down', type: 'range', min: -1, max: 1, step: 0.01, default: 0, animatable: false },
]

/* held, so a slow pick's answer is not lost with it */
let el = null
/* Upload and Library, wherever a picture is asked for: `onPick` gets `layer.picture`'s shape */
export function PictureButtons({ onPick, children }) {
  const take = (pic) => { rememberPicture(pic); onPick(pic) }
  const onFile = (f) => {
    if (!f) return
    if (f.type.startsWith('video/')) take({ src: URL.createObjectURL(f), srcType: 'video', fit: 'fill' })
    else stillToDataUrl(f).then((src) => take({ src, srcType: 'image', fit: 'fill' }))
  }
  /* the system's own picker */
  const upload = () => {
    el = Object.assign(document.createElement('input'), { type: 'file', accept: 'image/*,video/*' })
    el.onchange = () => onFile(el.files?.[0])
    el.click()
  }
  const library = () => pickMedia({ place: false }).then((p) => { if (p) take({ src: proxied(p.url), srcType: p.kind === 'video' ? 'video' : 'image', fit: 'fill' }) })
  return (
    <ButtonGroup layout="wrap">
      <Button variant="secondary" className="flex-1" onClick={upload}>Upload</Button>
      <Button variant="secondary" className="flex-1" onClick={library}>Library</Button>
      {children}
    </ButtonGroup>
  )
}

export function PictureThumb({ pic, className = 'h-28 w-full' }) {
  const [bad, setBad] = useState(false)
  useEffect(() => setBad(false), [pic.src])
  const cls = `block rounded-control bg-ui-field object-contain ${className}`
  if (bad) return <div className={cls} />
  return pic.srcType === 'video'
    ? <video src={pic.src} muted playsInline preload="auto" className={cls} onError={() => setBad(true)} data-picture-thumb />
    : <img src={pic.src} alt="" className={cls} onError={() => setBad(true)} data-picture-thumb />
}

export default function PictureRow({ layer }) {
  const { updateLayer, palette } = useComposeState()
  const edit = useLayerEdit(layer.id, { history: 'coalesce' })
  const pic = pictureOf(layer)
  /* what the piece was drawn from before its picture, so Remove puts it back */
  const put = (picture) => {
    const on = onPicture(layer)
    const before = pic ? layer._beforePicture : Object.fromEntries(Object.keys(on).map((k) => [k, layer[k]]))
    updateLayer(layer.id, { ...on, picture, _beforePicture: before })
  }
  const remove = () => {
    const back = layer._beforePicture ?? Object.fromEntries(Object.keys(onPicture(layer)).map((k) => [k, undefined]))
    rememberPicture(null)
    updateLayer(layer.id, { ...back, picture: undefined, _beforePicture: undefined })
  }
  return (
    <LabeledControlSection variant="editor" label="Picture">
      <div className="flex flex-col gap-2" data-picture-row>
        {pic && <PictureThumb pic={pic} />}
        <PictureButtons onPick={put}>{pic && <Button className="flex-1" onClick={remove}>Remove</Button>}</PictureButtons>
        {pic && <ParamList flat schema={PLACE} layer={pic} setProp={(k, v) => edit.patch({ picture: { ...pic, [k]: v } })} palette={palette} />}
      </div>
    </LabeledControlSection>
  )
}
