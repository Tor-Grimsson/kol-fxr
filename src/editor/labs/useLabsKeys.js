import { useEffect } from 'react'
import { useComposeState } from '../compose/state'
import { isTyping, motionFlip } from '../state/keymap'

/* R = reset (re-pick the selection at its defaults), Shift+R = reroll: labs' keys and the randomiser's, bound by
 * whichever surface is mounted (one layer, one surface). Same typing guard as the Space transport key.
 * M = Motion on / off (plan 120 2.5): the one layer's own run, where its loop has the switch (keymap.js `motionFlip`);
 * on any other layer the key does nothing. Shift+M is the modulation dots', bound by the page. */
export function useLabsKeys(onReset, onReroll) {
  const { layers, updateLayer } = useComposeState()
  const layer = layers[0] ?? null
  useEffect(() => {
    const onKey = (e) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return
      if (isTyping(e)) return
      if ((e.key === 'm' || e.key === 'M') && !e.shiftKey) {
        if (e.defaultPrevented) return /* one flip a press, should two surfaces ever be mounted */
        const flip = motionFlip(layer)
        if (flip) { e.preventDefault(); updateLayer(layer.id, flip) }
        return
      }
      if (e.key !== 'r' && e.key !== 'R') return
      e.preventDefault()
      if (e.shiftKey) onReroll?.()
      else onReset?.()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })
}
