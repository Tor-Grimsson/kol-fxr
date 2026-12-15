// The wired parts every math face takes (kol-ds-ui plan-2026-12-09-fxr-forks-home 4.4): this repo's patching jack,
// its knob with the touch-hold sheet, and the icon set. The faces are kol-hardware's.
import { IconLoader } from '@kolkrabbi/kol-icons'
import JackSocket from '../utility/JackSocket'
import Knob from '../parametric/Knob'

export const KIT = { jackComponent: JackSocket, knobComponent: Knob, iconComponent: IconLoader }
