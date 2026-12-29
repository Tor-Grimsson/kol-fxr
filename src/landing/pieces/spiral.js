import { protoLoop } from '../../loops/penrose/host.js'
import { r2_attr_04_thomas } from '../../loops/penrose/round2/attr-04-thomas.js'
import { sim } from './sim.js'

export default sim(protoLoop(r2_attr_04_thomas))
