import { protoLoop } from '../../loops/penrose/host.js'
import { layered } from '../../loops/penrose/protos/13-layered.js'
import { sim } from './sim.js'

export default sim(protoLoop(layered))
