// CvKnob — the face is KOL's `KnobCv` (kol-ds-ui plan-2026-12-09-fxr-forks-home 4.4); the wired jack is this repo's.
// `variant` is the knob's label placement here, `labelPlacement` there.
import { KnobCv } from '@kolkrabbi/kol-hardware'
import JackSocket from '../utility/JackSocket'

export default function CvKnob({ variant, ...props }) {
  return <KnobCv labelPlacement={variant} jackComponent={JackSocket} {...props} />
}
