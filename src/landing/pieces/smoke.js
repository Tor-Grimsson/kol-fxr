import { protoLoop } from '../../loops/penrose/host.js'
import { r2_fluid_03_stam } from '../../loops/penrose/round2/fluid-03-stam.js'
import { sim } from './sim.js'

/* the solver's grid is so many cells across: fewer on a tall box, so every shape costs the same. The blur hides the cells */
const CELLS = 7000
const smoke = sim(protoLoop(r2_fluid_03_stam), (w, h) => ({ res: Math.round(Math.sqrt(CELLS * w / h)) }))

export default (canvas) => {
  canvas.style.filter = `blur(${Math.sqrt(canvas.clientWidth * canvas.clientHeight / CELLS) * 0.6}px)`
  canvas.style.clipPath = 'inset(0)'
  return smoke(canvas)
}
