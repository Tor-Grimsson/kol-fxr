import { lazy, Suspense } from 'react'

/* THE TUNER, A SCREEN IN FXR (plan 72 2.1, 2026-11-29): the tuner (src/tune/) on #/tune (a new form) and #/tune/<id>
   (an open one), in kolbox's frame; lazy, so the tuner is not in the first load. The screen draws its own frame on fxr's
   parts (TunerScreen.jsx); this box only fills the screen. */
const TunerScreen = lazy(() => import('../../tune/TunerScreen.jsx'))

export default function Tuner() {
  return (
    <div className="h-full overflow-hidden">
      <Suspense fallback={null}><TunerScreen /></Suspense>
    </div>
  )
}
