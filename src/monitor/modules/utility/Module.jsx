// Module wrapper — KOL's ModuleFrame (kol-hardware; fxr's copy retired with the rack parts, kol-ds-ui
// plan-2026-12-09-fxr-forks-home 4.3) fed the rack's own state: the edit context and the case's power arrive as props.
import { createContext, useContext } from 'react'
import { ModuleFrame } from '@kolkrabbi/kol-hardware'
import { useCasePower } from '../../hooks/useCasePower.jsx'

export const ModuleEditContext = createContext(null)

export default function Module(props) {
  const editCtx = useContext(ModuleEditContext)
  const { power } = useCasePower()
  return <ModuleFrame powered={power} editMode={editCtx?.editMode} onRemove={editCtx?.onRemove} {...props} />
}
