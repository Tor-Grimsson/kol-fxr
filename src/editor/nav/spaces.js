/* RAILSWITCHER'S SPACES (plan-2026-11-20-kolbox-everything-left W1.1): Home first, File (the editor) second, decided
   for his review; Media is its own page (#/media). A space is a row here. Settings at the foot opens the shell's Settings.
   THE ONE LIST OF SCREENS (plan 77 1.8): the rail, the search modal's Pages and the main menu's Chromes all read it, so a
   new screen lands once (the copies had stopped at six screens). A space's word (`home`, `editor`, `tune` …) is its path
   without the slash, the word the main menu checks. */
export const SPACES = [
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
  /* the Tuner (plan 72 2.1): the Editor's Tune effect with a place of its own */
  { value: '/tune', icon: 'bezier', label: 'Tuner' },
]
export const spaceWord = (path) => path.replace(/^\//, '')
