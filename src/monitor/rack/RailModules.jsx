import { RailModules as KolRailModules } from '@kolkrabbi/kol-component'
import { MODULE_DEFS, CATEGORIES } from '../modules/registry'
import { TOTAL_HP, hpToPx } from '../modules/utility/eurorack'
import { useModuleMenu } from './MenuModule.jsx'

/* Monitor's left Rail is KOL's `RailModules` (kol-component 0.423.0): Edit, Rack and Library over fxr's module catalog,
   with fxr's module menu on a right click. fxr's rail is in `_local/retired/102-fxr-48-to-kol/`. */
export default function RailModules({ caseHp = TOTAL_HP, onPark, onReturn, onDelete, ...props }) {
  const menu = useModuleMenu({ onPark, onReturn, onDelete })
  return <KolRailModules caseHp={caseHp} totalHp={TOTAL_HP} defs={MODULE_DEFS} categories={CATEGORIES} hpToPx={hpToPx} menu={menu} onReturn={onReturn} onDelete={onDelete} {...props} />
}
