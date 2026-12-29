import { MOBILE_QUERY } from '@kolkrabbi/kol-component/hooks/useMobile'

/* RAILSWITCHER'S SPACES (plan-2026-11-20-kolbox-everything-left W1.1): Home first, the Editor second, decided
   for his review; Media is its own page (#/media). A space is a row here. Settings at the foot opens the shell's Settings.
   THE ONE LIST OF SCREENS (plan 77 1.8): the rail, the search modal's Pages and the main menu's Screens all read it, so a
   new screen lands once (the copies had stopped at six screens). A space's word (`home`, `editor`, `tune` …) is its path
   without the slash, the word the main menu checks. */
export const SPACES = [
  /* the two the switcher draws, in its own order, are listed in KolboxView.jsx (plan 90 3.10, his word 2026-12-03, Figma's
     own: Editor, Home and Settings; "others can be accessed from the logo"). Every other screen opens from the main menu's
     Screens and from Home */
  { value: '/home', icon: 'home-01', label: 'Home' },
  { value: '/editor', icon: 'file', label: 'Editor' },
  { value: '/media', icon: 'image', label: 'Media' },
  { value: '/library', icon: 'library', label: 'Library' },
  { value: '/labs', icon: 'globe', label: 'Labs' },
  { value: '/morph', icon: 'swap', label: 'Morph' },
  { value: '/randomiser', icon: 'refresh', label: 'Randomiser' },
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
/* MOBILE'S PLACES (plan 80, his word 2026-12-02: "mobile should show file from editor, but not editor functions, then
   labs and randomiser"; his ruling 2026-12-09: Write opens on a phone; review 2026-12-29 P48: Media has a mobile view): on KOL's mobile rule (kol-component's
   MOBILE_QUERY) these and nothing else; the Library opens as a tab of Files; Morph is reached from Chrome, the Editor shows a
   file view only. Every other place draws GatePhone's card on a phone (app/GatePhone.jsx) */
export const PHONE_SPACES = new Set(['/home', '/editor', '/labs', '/morph', '/randomiser', '/write', '/media', '/settings'])
/* the screens a menu or the search lists at this size. On mobile the Editor's place is Files, the list of your files
   (Home's Designs): the editor's own address there is the last file, open view only (plan 102 3.4) */
/* Media stands last, so the bar keeps Home, Files, Labs and Morph */
const mobileScreens = [...SPACES.filter((s) => PHONE_SPACES.has(s.value) && s.value !== '/media'), SPACES.find((s) => s.value === '/media')].map((s) => (s.value === '/editor' ? { ...s, value: '/home/designs', label: 'Files' } : s))
export const screensNow = () => (phoneNow() ? mobileScreens : SPACES)
/* mobile's bar, on the app and on the docs: Home, Files, Chrome and More. Chrome opens the screens that make a picture;
   Home's Start opens the same list */
const place = (value, over) => { const s = mobileScreens.find((x) => x.value === value); return { label: s.label, icon: s.icon, path: s.value, ...over } }
export const CHROME_ITEMS = ['/labs', '/morph', '/randomiser'].map((v) => place(v))
export const PHONE_ITEMS = [
  place('/home', { icon: 'home-nav' }), place('/home/designs', { icon: 'file-nav' }), { id: 'chrome', label: 'Chrome', icon: 'panels-top-left', menu: CHROME_ITEMS },
  place('/write'), place('/media'), { path: '/docs', icon: 'book-open', label: 'Docs' }, { path: '/settings', icon: 'settings-01', label: 'Settings' },
]
export const phoneNow = () => window.matchMedia(MOBILE_QUERY).matches
/* the place an address is in: '/write/abc' → '/write' */
export const screenOf = (path) => `/${path.replace(/^\//, '').split(/[/?]/)[0]}`
export const deskOnly = (path) => !PHONE_SPACES.has(screenOf(path))
