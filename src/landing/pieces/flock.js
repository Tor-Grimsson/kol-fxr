import { protoLoop } from '../../loops/penrose/host.js'
import { boids } from '../../loops/penrose/protos/04-boids.js'
import { sim } from './sim.js'

export default sim(protoLoop(boids))
