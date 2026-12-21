import { lazy, Suspense } from 'react'

/* FX, A SCREEN IN FXR (plan 110 1.1, 2026-12-21): a picture through effects (src/fx/) on #/fx (a new file) and #/fx/<id>
   (an open one); lazy, so the engines are not in the first load. */
const FxScreen = lazy(() => import('../../fx/FxScreen.jsx'))

export default function Fx() {
  return (
    <div className="h-full overflow-hidden">
      <Suspense fallback={null}><FxScreen /></Suspense>
    </div>
  )
}
