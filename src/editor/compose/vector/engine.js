/* fxr's vector engine, handed whole to KOL's PathNodeOverlay (`engine`, ticket PathNodeOverlayVectorTool): KOL draws the
   vector-edit tool, its strip and its paint and width layers; the edit store and the path, region and width maths stay
   fxr's. Built once here so the overlay gets a stable reference. */
import { getVectorEdit, setVectorEdit, resetVectorEdit, useVectorEdit, modeOf, otherHandle } from './editStore.js'
import { bendSegment, cutPath, eraseSegment } from './pathMath.js'
import { shiftRegions, loopsOf, toggleRegion } from './regions.js'
import { segCount, widthAtPlace } from './widthOutline.js'

export default {
  getVectorEdit, setVectorEdit, resetVectorEdit, useVectorEdit, modeOf, otherHandle,
  bendSegment, cutPath, eraseSegment,
  shiftRegions, loopsOf, toggleRegion,
  segCount, widthAtPlace,
}
