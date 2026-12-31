import { createContext, useContext, useMemo, useRef } from 'react'
import { ComposeContext } from '../../compose/composeContext.js'
import { contentView } from '../../compose/layerModel.js'
import { edited, isTrack, keyAt, toggleKey, withKey } from '../../params/keyframes.jsx'
import { resolveValue } from '../../params/resolve.js'
import { transport } from '../../params/transport.js'
import { ContentScope, contentOf, findLayerDeep, useComposeState } from '../engine.js'

/* ContentScopeAll (W8): ContentScope over several layers' rows of the same effect. The settings read as the first row;
   a write to it lands in every row, a key at each row's own value (`onOwn`), one undo step:
   inside a transaction the settings opened (a coalesced drag) the writes join it, else they open and close their own.
   `hits`: [{ hostId, rowKey }], the first is the one shown. A control reads `useMixed` to say Mixed where the rows
   disagree. */
const Views = createContext(null)

/* true where the rows the settings were opened on hold different values for `get` (read on each row as its layer) */
export function useMixed(get) {
  const views = useContext(Views)
  if (!views || views.length < 2) return false
  const first = JSON.stringify(get(views[0]))
  return views.some((v) => JSON.stringify(get(v)) !== first)
}
/* a control's name with Mixed beside it */
export const mixedLabel = (label, mixed) => (mixed ? <>{label}<span className="ml-2 text-oq-64">Mixed</span></> : label)

/* a write on the shown row's setting, put on another row's own (kol-ds-ui plan-2026-12-31-after-his-review 3.1). A diamond's
   press sets or takes away a key on each row at that row's own value; a typed value is the same on all, a key where the
   row's is keyed */
function onOwn(own, was, next) {
  const t = transport.getT(), had = keyAt(was, t), has = keyAt(next, t)
  if (had && !has) return keyAt(own, t) ? toggleKey(own, t, resolveValue(own, transport.getCtx())) : own
  if (!has) return edited(own, next)
  const at = (v) => resolveValue(v, transport.getCtx()), v = at(next)
  const press = !had && (was === undefined || JSON.stringify(at(was)) === JSON.stringify(v))
  if (press) return withKey(own, t, own === undefined ? v : at(own), next.keys.every((k) => k.easing === 'hold') ? 'hold' : undefined)
  return isTrack(own) ? withKey(own, t, v) : v
}

export default function ContentScopeAll({ hits, children }) {
  const state = useComposeState()
  const depth = useRef(0)
  const [a] = hits
  const views = hits.map((h) => { const l = findLayerDeep(state.layers, h.hostId); const r = contentOf(l).find((c) => c.key === h.rowKey); return l && r ? contentView(l, r) : null }).filter(Boolean)
  const value = useMemo(() => ({
    ...state,
    /* the settings read the selected layer: here, the row shown */
    selectedId: a.hostId,
    updateContent: (id, key, patch) => {
      if (id !== a.hostId || key !== a.rowKey) return state.updateContent(id, key, patch)
      const own = depth.current === 0
      if (own) state.beginTransaction()
      const rowOf = (h) => contentOf(findLayerDeep(state.layers, h.hostId)).find((c) => c.key === h.rowKey)?.params ?? {}
      const was = rowOf(a)
      hits.forEach((h, i) => { const own = i ? rowOf(h) : null; state.updateContent(h.hostId, h.rowKey, own ? Object.fromEntries(Object.entries(patch).map(([k, v]) => [k, onOwn(own[k], was[k], v)])) : patch) })
      if (own) state.commitTransaction()
      return undefined
    },
    beginTransaction: (label) => { depth.current += 1; state.beginTransaction(label) },
    commitTransaction: () => { depth.current = Math.max(0, depth.current - 1); if (!depth.current) state.commitTransaction() },
  }), [state, hits, a])
  return (
    <Views.Provider value={views}>
      <ComposeContext.Provider value={value}>
        <ContentScope hostId={a.hostId} rowKey={a.rowKey}>{children}</ContentScope>
      </ComposeContext.Provider>
    </Views.Provider>
  )
}
