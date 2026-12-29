import { useEffect, useState } from 'react'
import { ASPECTS, pack, setAppSetting, toggleDots, transport, useAppSettings, useBindDots, useComposeState } from '../engine.js'
import { keymap } from './WindowShortcuts.jsx'
import Profile from './Profile.jsx'
import { useAccount } from '../../library/libraryApi.js'
import { ColorInputRow, useMobile } from '@kolkrabbi/kol-component'
import { HubSettingsRail } from '@kolkrabbi/kol-shell'
import { PopoverSolid } from '../../ui/PopoverPaint.jsx'
import { Field } from '../properties/parts.jsx'

/* THE WINDOW IS KOL'S (ticket SettingsWindowFromKol, 2026-12-09): kol-shell's `HubSettingsRail frame="window"` draws the
   frame, the tabs, the Display section (Mode and Style, the skin, saved as `kol-style`), the Shortcuts and About tabs
   and the reset key; fxr hands it its rows as data. On mobile it is a page in
   the rail, the same tabs and rows (review 2026-12-29 P48). fxr's own frame is in _local/retired/096-window-settings-own-frame/.
   The notes below describe the rows, which are fxr's.
   Display settings, as the real AppSettings drawer with the editor's host section: Display, Defaults, Canvas,
   Transport, then the editor's own Canvas (Show grid); the reset foot. Every row reads and writes the engine's
   appSettings store (localStorage and the host's settings store), so a change outlives a reload. Display holds Mode (dark,
   light, system); the Theme row left with plan 77 1.19.
   Round 4, W12, the real hub's Settings rail (kol-shell HubSettingsRail over editor-hub AppLayout's rows): the tabs
   Settings, Shortcuts and About on every screen. view: the screen, the keymap's word for it ('editor' default, 'labs',
   or any other for a page with no chrome). On the editor the Settings tab keeps the editor's own rows above; elsewhere
   it is the hub's six (Defaults: Default aspect, Loop theme, Clip to frame, Modulation dots; Transport: Autoplay, Loop
   length) and the hub's reset. Shortcuts is the S sheet's keymap for the same view (WindowShortcuts' ShortcutsList);
   About is the hub's FXR text, its links and the colophon. The hub foot's dark and light toggle stays out.
   tab: the tab it opens on ('settings' default, 'shortcuts', 'about'). */
const ASPECT_OPTIONS = ASPECTS.map((a) => ({ value: a.id, label: a.label })).filter((o) => o.value !== 'custom')
const PREVIEW_RES_OPTIONS = [{ value: 'full', label: 'Full' }, { value: 'half', label: 'Half' }]
const LOOP_LENGTH_OPTIONS = [2, 4, 8, 12, 16].map((n) => ({ value: n, label: `${n} s` }))
/* THE THEME ROW LEFT (plan 77 1.19, decided for review): it offered kolcore, minimal and folio, but fxr's roles
   (kolbox.css: the construction roles, Inter and JetBrains Mono, Figma's accents) are kolbox's only, so any other pick drew
   a broken app. fxr is kolbox (main.jsx stamps it); the row is in _local/retired/080-w1-dead-code/. */

/* AppSettings' DEFAULTS, written back through setAppSetting by the reset foot; the hub's (SETTING_DEFAULTS) add Write's
   page. Modulation dots is M's own switch (params/dotVisibility.js), not a setting the reset writes */
const DEFAULTS = { defaultAspect: '4:5', defaultTheme: 'kol', autoplay: false, clipToFrame: true, defaultLoopSeconds: 4 }
const HUB_DEFAULTS = { defaultAspect: '4:5', defaultTheme: 'kol', autoplay: false, clipToFrame: true, defaultLoopSeconds: 4, writePage: null }
const resetTo = (defaults) => () => {
  for (const [k, v] of Object.entries(defaults)) setAppSetting(k, v)
  transport.setLoopSeconds(defaults.defaultLoopSeconds)
}

/* editor-hub AppLayout's APP, verbatim */
const APP = {
  name: 'FXR',
  about: 'A DOM/SVG design compositor — frames, layers, vector tools — with generative, kinetic-type and effects layers on the same engine, served through three chromes: the Editor, Labs, and the Randomiser. Ships as a standalone app and as the embeddable @kolkrabbi/design-editor library.',
  links: [
    { label: 'GitHub', url: 'https://github.com/Tor-Grimsson/kol-fxr' },
    { label: 'Kolkrabbi', url: 'https://fxr.kolkrabbi.io' },
    { label: 'Vercel', url: 'https://vercel.com/tor-grimssons-projects/kol-fxr' },
  ],
}

/* a row as KOL's data: a choice hands back the option's own value (a number stays a number) */
const choice = (label, options, value, set) => ({ id: label, label, type: 'choice', options, value, onChange: (v) => set(options.find((o) => String(o.value) === String(v))?.value ?? v) })
const toggle = (label, on, set) => ({ id: label, label, type: 'switch', on: !!on, onChange: set })

/* the hub's Defaults and Transport, the window's rows as data */
function useHubData() {
  const s = useAppSettings()
  const gen = pack('generators')
  const dots = useBindDots()
  return [
    { label: 'Defaults', rows: [
      choice('Default aspect', ASPECT_OPTIONS, s.defaultAspect, (v) => setAppSetting('defaultAspect', v)),
      ...(gen ? [choice('Loop theme', gen.THEME_OPTIONS, s.defaultTheme, (v) => setAppSetting('defaultTheme', v))] : []),
      toggle('Clip to frame', s.clipToFrame, (v) => setAppSetting('clipToFrame', v)),
      /* one switch with M (plan 77 W1): the row wrote `labsModDots`, which nothing read */
      toggle('Modulation dots', dots, (v) => { if (v !== dots) toggleDots() }),
    ] },
    { label: 'Transport', rows: [
      toggle('Autoplay', s.autoplay, (v) => setAppSetting('autoplay', v)),
      choice('Loop length', LOOP_LENGTH_OPTIONS, s.defaultLoopSeconds, (n) => { setAppSetting('defaultLoopSeconds', n); transport.setLoopSeconds(n) }),
    ] },
  ]
}

/* the editor's own rows, as before; Show grid reads the compose state, so this mounts only under its providers. Mode and
   Style are the window's, at the top of Display */
function useEditorData() {
  const s = useAppSettings()
  const dots = useBindDots()
  const { showGrid, toggleGrid } = useComposeState()
  const gen = pack('generators')
  return [
    { label: 'Display', rows: [choice('Preview resolution', PREVIEW_RES_OPTIONS, s.previewRes, (v) => setAppSetting('previewRes', v))] },
    { label: 'Defaults', rows: [
      choice('Default aspect', ASPECT_OPTIONS, s.defaultAspect, (v) => setAppSetting('defaultAspect', v)),
      ...(gen ? [choice('Loop theme', gen.THEME_OPTIONS, s.defaultTheme, (v) => setAppSetting('defaultTheme', v))] : []),
      toggle('Clip to frame', s.clipToFrame, (v) => setAppSetting('clipToFrame', v)),
      toggle('Modulation dots', dots, (v) => { if (v !== dots) toggleDots() }),
    ] },
    { label: 'Canvas', rows: [
      toggle('Grab (C)', s.grab, (v) => setAppSetting('grab', v)),
      toggle('Interactions', s.interactions !== false, (v) => setAppSetting('interactions', v)),
      toggle('Zoom lock (Z)', s.zoomLock, (v) => setAppSetting('zoomLock', v)),
      /* the editor's host row: Show grid is compose state, not an app default (it was a second Canvas section; KOL keys
         a section by its label) */
      toggle('Show grid', showGrid, toggleGrid),
    ] },
    { label: 'Transport', rows: [
      toggle('Autoplay', s.autoplay, (v) => setAppSetting('autoplay', v)),
      choice('Loop length', LOOP_LENGTH_OPTIONS, s.defaultLoopSeconds, (n) => { setAppSetting('defaultLoopSeconds', n); transport.setLoopSeconds(n) }),
    ] },
  ]
}

/* Write's defaults (plan 66 7.2): the Paper, Ink and four margins a new document starts with (`writePage`, the same
   shape the document keeps, { paper, ink, margins: { l, r, t, b } }); an existing document keeps its own. Paper and Ink
   are the Editor's Page row (ColorInputRow with fxr's picker), the margins its number cells; emptied, a value is unset
   (the app's ground and text, a sheet's 80) */
const WRITE_MARGINS = [['l', 'Left'], ['r', 'Right'], ['t', 'Top'], ['b', 'Bottom']]
function useWriteSection() {
  const w = useAppSettings().writePage ?? {}
  const put = (patch) => setAppSetting('writePage', { ...w, ...patch })
  const color = (k, label) => ({ id: label, label, align: 'fill', render: () => <span className="min-w-0 flex-1"><ColorInputRow variant="joined" picker={PopoverSolid} clearable label={label} value={w[k] ?? null} resolved={w[k] ?? null} opacity={null} onChange={(v) => put({ [k]: v ? `#${String(v).replace('#', '').toUpperCase()}` : undefined })} /></span> })
  return { label: 'Write', rows: [
    color('paper', 'Paper'),
    color('ink', 'Ink'),
    ...WRITE_MARGINS.map(([k, label]) => ({ id: label, label, align: 'fill', render: () => <Field aria-label={`${label} margin`} value={w.margins?.[k] ?? ''} placeholder="80" onCommit={(n) => put({ margins: { ...w.margins, [k]: Math.max(0, Math.min(400, Math.round(n))) } })} /> })),
  ] }
}
/* PROFILE AND INVITES are the window's Account tab while signed in (plan 101 2.1): KOL's account slot, first in the
   tabs. As a row of Settings they stood side by side and their dividers broke (his picture 5). Signed out, no tab */

/* the editor's sections need its providers; the shell's own window (app/SettingsHost) has none, so it draws the hub's */
const EditorWindow = (props) => <SettingsWindow {...props} data={useEditorData()} defaults={DEFAULTS} />
const HubWindow = (props) => <SettingsWindow {...props} data={[...useHubData(), useWriteSection()]} defaults={HUB_DEFAULTS} />

function SettingsWindow({ onClose, view, first, title, data, defaults }) {
  const [tab, setTab] = useState(first)
  /* a second ask while open (Account settings… over Settings) moves the window to that tab */
  useEffect(() => { setTab(first) }, [first])
  /* the Shortcuts tab draws a key's `combo` as caps: hand it the drawn keys (⌘Z), not the keymap's grammar (Mod+Z) */
  const user = useAccount()
  const mobile = useMobile()
  const shortcuts = keymap(view).map(({ section, items }) => ({ section, items: items.map((k) => ({ id: k.id, label: k.label, combo: k.keys })) }))
  return (
    <HubSettingsRail frame="window" open onClose={onClose} title={title} tab={tab} onTabChange={setTab}
      account={user ? { content: <Profile touch={mobile} /> } : undefined} sections={data} shortcuts={shortcuts} app={APP} onReset={resetTo(defaults)} />
  )
}

/* hubRows: the shell's own window (app/SettingsHost) opens only when no chrome answered, so no editor providers are
   around it; it always draws the hub's rows, the keymap still the screen's (the narrow gate over #/editor, 2026-11-27) */
export default function WindowSettings({ onClose, view = 'editor', tab: first = 'settings', hubRows = false }) {
  const editor = view === 'editor' && !hubRows
  return editor
    ? <EditorWindow onClose={onClose} view={view} first={first} title="Display settings" />
    : <HubWindow onClose={onClose} view={view} first={first} title="Settings" />
}
