/* RAILSWITCHER'S SPACES (plan-2026-11-20-kolbox-everything-left W1.1): Home first, File (the editor) second, decided
   for his review; Media is its own page (#/media). A space is a row here. Settings at the foot opens the shell's Settings.
   THE ONE LIST OF SCREENS (plan 77 1.8): the rail, the search modal's Pages and the main menu's Chromes all read it, so a
   new screen lands once (the copies had stopped at six screens). A space's word (`home`, `editor`, `tune` …) is its path
   without the slash, the word the main menu checks. */
export const SPACES = [
  /* the two the switcher draws, in its own order, are listed in KolboxView.jsx (plan 90 3.10, his word 2026-12-03, Figma's
     own: File, Home and Settings; "others can be accessed from the logo"). Every other screen opens from the main menu's
     Chromes and from Home */
  { value: '/home', icon: 'home-01', label: 'Home' },
  { value: '/editor', icon: 'file', label: 'File' },
  { value: '/media', icon: 'image', label: 'Media' },
  { value: '/library', icon: 'library', label: 'Library' },
  { value: '/labs', icon: 'globe', label: 'Labs' },
  { value: '/morph', icon: 'swap', label: 'Morph' },
  { value: '/randomiser', icon: 'refresh', label: 'Randomiser' },
  { value: '/monitor', icon: 'rack-h', label: 'Monitor' },
  { value: '/write', icon: 'file-pen', label: 'Write' },
  /* the type lab (plan 68 2.1) */
  { value: '/type', icon: 'type', label: 'Type' },
  /* decks (plan 89 1.2): slides as a file kind */
  { value: '/deck', icon: 'presentation', label: 'Deck' },
  /* FX (plan 110 1.1): a picture through effects, a screen of its own, not under Labs */
  { value: '/fx', icon: 'sparkles', label: 'FX' },
  /* Morfx (plan 118): type under a field, promotional and experimental, a screen of its own */
  { value: '/morfx', icon: 'letter-a', label: 'Morfx' },
]
export const spaceWord = (path) => path.replace(/^\//, '')
/* THE PHONE'S PLACES (plan 80, his word 2026-12-02: "mobile should show file from editor, but not editor functions, then
   labs and randomiser"; his ruling 2026-12-09: Write opens on a phone): under 768 these and nothing else; Morph is reached from Labs' picker, File is the view-only
   file. Every other place draws GatePhone's card on a phone (app/GatePhone.jsx) */
export const PHONE_SPACES = new Set(['/home', '/editor', '/labs', '/morph', '/randomiser', '/write', '/settings', '/dev'])
export const phoneNow = () => window.matchMedia('(max-width: 767px)').matches
/* the place an address is in: '/write/abc' → '/write' */
export const screenOf = (path) => `/${path.replace(/^\//, '').split(/[/?]/)[0]}`
export const deskOnly = (path) => !PHONE_SPACES.has(screenOf(path))
