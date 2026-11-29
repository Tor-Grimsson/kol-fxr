import { lazy, Suspense } from 'react'

/* THE TYPE LAB, A SCREEN IN FXR (plan 68 2.1, 2026-11-28): the foundry's type lab (src/typelab/) on #/type (a new
   project) and #/type/<id> (an open one), in kolbox's frame; lazy, so its engine is not in the first load. The screen
   draws its own frame on fxr's parts (TypeScreen.jsx); this box only fills the screen. */
const TypeScreen = lazy(() => import('../../typelab/TypeScreen.jsx'))

export default function Type() {
  return (
    <div className="h-full overflow-hidden">
      <Suspense fallback={null}><TypeScreen /></Suspense>
    </div>
  )
}
