import { createContext, useContext, useState } from 'react'
import { ASPECTS, pack, setAppSetting, toggleDots, transport, useAppSettings, useBindDots, useComposeState } from '../engine.js'
import { keymap } from './WindowShortcuts.jsx'
import Profile from './Profile.jsx'
import { useAccount } from '../../library/libraryApi.js'
import { STYLE_OPTIONS, useVariant } from '../../variant.js'
import { ColorInputRow, Dropdown, ToggleSwitch } from '@kolkrabbi/kol-component'
import { HubSettingsRail } from '@kolkrabbi/kol-shell'
import { PopoverSolid } from '../../ui/PopoverPaint.jsx'
import { Field } from '../properties/parts.jsx'

/* THE WINDOW IS KOL'S (ticket SettingsWindowFromKol, 2026-12-09): kol-shell's `HubSettingsRail frame="window"` draws the
   frame, the tabs, the Display section (Mode and Style, the skin, saved as `kol-style`), the Shortcuts and About tabs
   and the reset key; fxr hands it its rows as data. fxr's own frame is in _local/retired/096-window-settings-own-frame/.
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

/* light or dark within the theme: `data-theme` on <html>, remembered as `kol-theme` for index.html's boot. `system`
   drops the attribute, so the theme package follows the OS (explicit beats system beats light). */
const MODE_OPTIONS = ['dark', 'light', 'system']
const setThemeMode = (m) => {
  const el = document.documentElement
  if (m === 'system') delete el.dataset.theme
  else el.dataset.theme = m
  try { localStorage.setItem('kol-theme', m) } catch { /* private window: this session only */ }
}
/* the editor's style (C3), shown only where these screens are the editor's kolbox style (`<DesignEditor variant>`), never
   in apps/kolbox: the engine's Style row, in kolbox's kit. The host reloads on a change. */
function useStyleRow() {
  const s = useAppSettings()
  if (useVariant() !== 'kolbox') return []
  return [['Style', <Choice label="Style" options={STYLE_OPTIONS} value={s.style ?? 'default'} onChange={(v) => setAppSetting('style', v)} />]]
}

function ModeChoice() {
  const [m, setM] = useState(() => document.documentElement.dataset.theme || 'system')
  return <Choice label="Mode" options={MODE_OPTIONS} value={m} onChange={(n) => { setThemeMode(n); setM(n) }} />
}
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

/* THE PHONE'S CONTROLS: the phone's Settings (mobile/screens/ScreenSettings.jsx) hands in its own Switch and Choice at
   the phone's sizes, so a row's control is a phone part there and KOL's desk part here, on the same value and call */
export const PhoneControls = createContext(null)
const Switch = ({ label, on, onChange, disabled }) => {
  const phone = useContext(PhoneControls)
  if (phone) return <phone.Switch label={label} on={!!on} onChange={onChange} disabled={disabled} />
  return <span className="flex flex-1 justify-end"><ToggleSwitch variant="kolbox" aria-label={label} checked={!!on} onChange={onChange} disabled={disabled} /></span>
}
const Choice = ({ label, options, value, onChange }) => {
  const phone = useContext(PhoneControls)
  if (phone) return <phone.Choice label={label} options={options} value={value} onChange={onChange} />
  return <Dropdown variant="kolbox" ariaLabel={label} options={options} value={value} onChange={(v) => onChange(options.find((o) => String(o.value) === v)?.value ?? v)} className="flex-1" />
}
/* a row as KOL's data: a choice hands back the option's own value (a number stays a number) */
const choice = (label, options, value, set) => ({ id: label, label, type: 'choice', options, value, onChange: (v) => set(options.find((o) => String(o.value) === String(v))?.value ?? v) })
const toggle = (label, on, set) => ({ id: label, label, type: 'switch', on: !!on, onChange: set })

/* the hub's Defaults and Transport, once: the window reads them as data, the phone (useHubSections) as its own controls */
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

/* the hub's six (editor-hub AppLayout useSettings), in its order; the phone's Settings (plan 63 6.1) draws the same
   sections, so they are one list */
export function useHubSections() {
  const style = useStyleRow()
  const asControl = (r) => (r.type === 'switch' ? <Switch label={r.label} on={r.on} onChange={r.onChange} /> : <Choice label={r.label} options={r.options} value={r.value} onChange={r.onChange} />)
  return [
    ['Display', [
      ['Mode', <ModeChoice />],
      ...style,
    ]],
    ...useHubData().map((sec) => [sec.label, sec.rows.map((r) => [r.label, asControl(r)])]),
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
  const color = (k, label) => ({ id: label, label, align: 'fill', render: () => <span className="min-w-0 flex-1"><ColorInputRow variant="kolbox" picker={PopoverSolid} clearable label={label} value={w[k] ?? null} resolved={w[k] ?? null} opacity={null} onChange={(v) => put({ [k]: v ? `#${String(v).replace('#', '').toUpperCase()}` : undefined })} /></span> })
  return { label: 'Write', rows: [
    color('paper', 'Paper'),
    color('ink', 'Ink'),
    ...WRITE_MARGINS.map(([k, label]) => ({ id: label, label, align: 'fill', render: () => <Field aria-label={`${label} margin`} value={w.margins?.[k] ?? ''} placeholder="80" onCommit={(n) => put({ margins: { ...w.margins, [k]: Math.max(0, Math.min(400, Math.round(n))) } })} /> })),
  ] }
}
/* Profile stays fxr's: the first section while signed in, one stacked row (signed out it draws nothing, so no section) */
const PROFILE = { rows: [{ id: 'profile', stack: true, render: () => <Profile /> }] }

/* the editor's sections need its providers; the shell's own window (app/SettingsHost) has none, so it draws the hub's */
const EditorWindow = (props) => <SettingsWindow {...props} data={useEditorData()} defaults={DEFAULTS} />
const HubWindow = (props) => <SettingsWindow {...props} data={[...useHubData(), useWriteSection()]} defaults={HUB_DEFAULTS} />

function SettingsWindow({ onClose, view, first, title, data, defaults }) {
  const [tab, setTab] = useState(first)
  /* the Shortcuts tab draws a key's `combo` as caps: hand it the drawn keys (⌘Z), not the keymap's grammar (Mod+Z) */
  const user = useAccount()
  const shortcuts = keymap(view).map(({ section, items }) => ({ section, items: items.map((k) => ({ id: k.id, label: k.label, combo: k.keys })) }))
  return (
    <HubSettingsRail frame="window" open onClose={onClose} title={title} tab={tab} onTabChange={setTab}
      sections={[...(user ? [PROFILE] : []), ...data]} shortcuts={shortcuts} app={APP} onReset={resetTo(defaults)} />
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
