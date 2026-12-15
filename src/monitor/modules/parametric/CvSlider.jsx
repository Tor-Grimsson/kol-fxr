// CvSlider — the face is KOL's `SliderCv` (kol-ds-ui plan-2026-12-09-fxr-forks-home 4.4); the wired jack is this repo's.
import { SliderCv } from '@kolkrabbi/kol-hardware'
import JackSocket from '../utility/JackSocket'

export default function CvSlider(props) {
  return <SliderCv jackComponent={JackSocket} {...props} />
}
