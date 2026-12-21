/* fxr's colour engine, handed to KOL's colour-modes parts as `engine` (WindowColorModes, PaletteBody, ModalColorModes;
   kol-component 0.422.0): the open file's layers and the library, with the palette maths under the same names. */
import { ROLES, RELATIONS, generatePalette, assignRoles, contrast, oklchToHex, resolvePalette, allPalettes } from './palette'
import { mulberry32, randomSeed } from '../lib/rng'
import { useComposeState } from '../compose/state'
import { findLayerDeep } from '../compose/helpers'
import { useGeneratorLibrary } from '../library/LibraryProvider'
import { pack } from '../packs'

export const MODULE = {
  ROLES, RELATIONS, generatePalette, assignRoles, contrast, oklchToHex, resolvePalette, allPalettes, mulberry32, randomSeed,
  findLayerDeep, loopById: (id) => pack('generators')?.loopById(id),
}

export function useColorEngine() {
  const { layers, selectedId, updateLayer, setColorAt } = useComposeState()
  const { library, addItem } = useGeneratorLibrary()
  return { ...MODULE, layers, selectedId, updateLayer, setColorAt, library, addItem }
}
