import { protoLoop } from '../../loops/penrose/host.js'
import { packingLloyd } from '../../loops/penrose/protos/01-packing-lloyd.js'
import { sim } from './sim.js'

export default sim(protoLoop(packingLloyd))
