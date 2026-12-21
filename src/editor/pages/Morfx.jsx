import { lazy, Suspense } from 'react'

/* MORFX, A SCREEN IN FXR (plan 118, 2026-12-21): type under a field (src/morfx/) on #/morfx; lazy, so the engine is not
   in the first load */
const MorfxScreen = lazy(() => import('../../morfx/MorfxScreen.jsx'))

export default function Morfx() {
  return (
    <div className="h-full overflow-hidden">
      <Suspense fallback={null}><MorfxScreen /></Suspense>
    </div>
  )
}
