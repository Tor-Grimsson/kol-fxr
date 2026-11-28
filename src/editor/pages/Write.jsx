import { lazy, Suspense, useEffect } from 'react'
import { useTheme } from '@kolkrabbi/kol-framework'
import { setClient } from '../../writer/client.js'
import { fxrClient } from '../../writer/fxrClient.js'
import { setSettings } from '../../writer/settings.js'

/* THE WRITER, A SCREEN IN FXR (plan 61 1.1, 2026-11-28; the user: "we just import this and then we see when we develop
   it further"). Folio's writer (kol-ds-ui apps/folio, copied into `src/writer/`) on #/write (new) and #/write/<id>
   (open), in kolbox's frame. Its client is fxr's library (writer/fxrClient.js), set before the writer's modules load,
   as Folio's own root (Folio.jsx) did. Write draws its own frame on fxr's parts (plan 65); this box only fills the
   screen. The theme is fxr's, and the writer's "Canvas matches the theme" follows it. */
setClient(fxrClient)
const Writer = lazy(() => import('../../writer/Writer.jsx'))

export default function Write() {
  const { theme } = useTheme()
  useEffect(() => { setSettings({ theme }) }, [theme])
  return (
    <div className="h-full overflow-hidden">
      <Suspense fallback={null}><Writer /></Suspense>
    </div>
  )
}
