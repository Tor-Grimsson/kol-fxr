import { useEffect, useRef } from 'react'
import { useComposeState } from '../compose/state'
import { transport } from '../params/transport'
import { getAppSettings } from '../lib/appSettings'

/* Labs' boot and draft slot, split out of the retired LabsView (plan 60 2.1): the kolbox Labs and Morph screens read
   them through labs/engine.js. */

/* labs' boot, shared by LabsView and FloatLabsView: the default aspect and loop length once, then undo's floor */
export function useLabsBoot() {
  const { setAspect } = useComposeState()
  const bootedRef = useRef(false)
  /* Boot once: theme, then the global default aspect — the same
   * reconciliation EditorBody does (the provider seeds aspect '4:5' but
   * canvas 1080×1080, so a full-frame layer would otherwise be built square
   * inside a 4:5 frame).
   *
   * Deliberately NOT autoplaying and NOT picking anything: labs opens on an
   * empty stage and the nav is the entry point. Auto-seeding a generator
   * meant every visit silently started on whatever sat first in the tree. */
  useEffect(() => {
    if (bootedRef.current) return
    bootedRef.current = true
    /* UI theme: the topbar ThemeToggle's framework store applies it on
     * mount — labs no longer boots the editor's theme store. */
    const s = getAppSettings()
    if (s.defaultAspect && s.defaultAspect !== 'custom') setAspect(s.defaultAspect)
    if (s.defaultLoopSeconds) transport.setLoopSeconds(s.defaultLoopSeconds)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  /* THE LOADED PATCH IS THE FLOOR OF UNDO (plan 49 3.4): the seed above, a file opened by URL and the frame's fit to the
     aspect all write tracked history on mount; clear it once they have landed, so ⌘Z never walks below what was opened.
     ponytail: a settle delay, not a "boot done" signal — 800 ms covers the deep link, UrlIntents' tick and the fit. */
  const { clearHistory } = useComposeState()
  useEffect(() => { const t = setTimeout(clearHistory, 800); return () => clearTimeout(t) }, [clearHistory])
}

/* Own draft slot — never the editor's `kol.editor.draft` (opening labs must
 * not offer to restore, or later overwrite, a composition). Phase 11.6. */
export const LABS_DRAFT_KEY = 'kol.editor.labs-draft'
