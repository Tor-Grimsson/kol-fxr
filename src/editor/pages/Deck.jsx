import { lazy, Suspense } from 'react'

/* DECKS, A SCREEN IN FXR (plan 89 1.2, 2026-12-03): slides (src/deck/) on #/deck (a new deck) and #/deck/<id> (an open
   one), in kolbox's frame; lazy, so the deck and its exports are not in the first load. The screen draws its own frame
   on fxr's parts (DeckScreen.jsx); this box only fills the screen. */
const DeckScreen = lazy(() => import('../../deck/DeckScreen.jsx'))

export default function Deck() {
  return (
    <div className="h-full overflow-hidden">
      <Suspense fallback={null}><DeckScreen /></Suspense>
    </div>
  )
}
