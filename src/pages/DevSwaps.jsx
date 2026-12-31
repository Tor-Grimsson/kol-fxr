import { useState } from 'react'
import {
  AboutButton as KolAboutButton, Button, ButtonBase, FileRow, LabeledControl, LabeledControlSection, PathNodeOverlay,
  RailHeader, RollScopes, SelectionOverlay, Switch, Toggle, Tooltip,
} from '@kolkrabbi/kol-component'
import { MobileScreen, PhonePage } from '@kolkrabbi/kol-shell'
import { AboutButton } from '../editor/labs/Params.jsx'
import Icon from '../editor/ui/Icon.jsx'

/* #/dev/swaps (plan 123 2.3): the eleven parts whose look would change, each drawn twice, fxr's now and KOL's part, for
   his ruling by number. The numbers are the `#` column of docs/documentation/00-overview/03-ui-fxr-still-draws.md.
   "fxr now" is the markup copied from the place named over it, or the part itself. Dev server only. */

const Pair = ({ id, name, differs, children }) => (
  <section className="flex flex-col gap-3 border-b border-(--kol-ui-line) p-6" data-swap={id}>
    <h2 className="kol-ui-title text-surface-on-primary">{id}. {name}</h2>
    <div className="flex items-start gap-8">{children}</div>
    <p className="kol-ui-label text-oq-64">{differs}</p>
  </section>
)
const Side = ({ label, children, className = '' }) => (
  <div className="flex flex-col gap-2" data-side={label}>
    <span className="kol-ui-help text-oq-64">{label}</span>
    <div className={className}>{children}</div>
  </div>
)
/* the surfaces the parts sit on */
const CANVAS = 'relative h-[140px] w-[360px] overflow-hidden bg-(--kol-kolbox-canvas)'
const RAIL = 'w-[240px] bg-surface-secondary p-2'
const PHONE = 'relative h-[300px] w-[390px] overflow-hidden [transform:translateZ(0)]'

const ABOUT = { kind: 'Simulation', engine: 'Canvas', dimension: '2D', basis: 'Streamlines bend round three obstacles and close behind them.' }
const SCOPES = [{ id: 'Expression', label: 'Expression' }, { id: 'Shape', label: 'Shape' }, { id: 'Motion', label: 'Motion' }]
const READ = [['Stem', 92, 'n'], ['x-height', 500, 'x'], ['Cap height', 700, 'H']]
const HELP = 'text-[11px] leading-[15px] text-oq-64'
const REF = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><circle cx="20" cy="20" r="14"/></svg>')
const noop = () => {}

function Star({ kol }) {
  const [on, setOn] = useState(false)
  if (kol) return <Toggle variant="plain" icon="star" color="starred" size="md" label={on ? 'Unstar' : 'Star'} pressed={on} onChange={setOn} />
  /* pages/Home.jsx 603 */
  return (
    <Tooltip label={on ? 'Unstar' : 'Star'}><Button variant="outline" size="md" iconOnly={on ? 'star-solid' : 'star'} aria-label="Star" aria-pressed={on} onClick={() => setOn(!on)}>
      {on ? <Icon name="star-solid" size={20} className="text-(--kol-status-starred)" /> : <Icon name="star" size={20} />}</Button></Tooltip>
  )
}

export default function DevSwaps() {
  return (
    <div className="h-full overflow-y-auto bg-surface-primary" data-dev-swaps>
      <Pair id={16} name="Line tool preview" differs="The dashed line becomes solid. The round start dot stays.">
        <Side label="fxr now" className={CANVAS}>
          {/* compose/CanvasArea.jsx 2356 */}
          <svg width="100%" height="100%" viewBox="0 0 360 140" preserveAspectRatio="none" style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
            <line x1={40} y1={100} x2={300} y2={40} stroke="var(--kol-accent-primary)" strokeWidth={2} strokeDasharray="6 4" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
            <circle cx={40} cy={100} r="4" fill="var(--kol-accent-primary)" />
          </svg>
        </Side>
        <Side label="KOL's part" className={CANVAS}>
          <PathNodeOverlay drawing={{ nodes: [{ x: 40, y: 100 }], cursor: { x: 300, y: 40 } }} pointMark="round" viewW={360} viewH={140} />
        </Side>
      </Pair>

      <Pair id={17} name="Box while a layer is dragged out" differs="The dashed edge becomes solid and the tint is lighter. KOL's is the same box the app already draws when you drag to select.">
        <Side label="fxr now" className={CANVAS}>
          {/* compose/CanvasArea.jsx 2343 */}
          <div style={{ position: 'absolute', left: 60, top: 30, width: 220, height: 80, outline: '1px dashed var(--kol-accent-primary)', pointerEvents: 'none', background: 'color-mix(in srgb, var(--kol-accent-primary) 12%, transparent)' }} />
        </Side>
        <Side label="KOL's part" className={CANVAS}>
          <SelectionOverlay variant="area" box={{ x: 60, y: 30, w: 220, h: 80 }} scale={1} />
        </Side>
      </Pair>

      <Pair id={18} name="Canvas outline with corner squares" differs="The four filled squares become white squares with a blue edge, as a frame's already are.">
        <Side label="fxr now" className={CANVAS}>
          {/* compose/FrameChrome.jsx 62 to 82, at zoom 1 */}
          <div className="absolute" style={{ left: 60, top: 30, width: 220, height: 80 }}>
            <div className="absolute inset-0" style={{ boxShadow: '0 0 0 1px var(--kol-accent-primary)' }} />
            {[[0, 0], [1, 0], [0, 1], [1, 1]].map(([x, y]) => (
              <div key={`${x}${y}`} className="absolute" style={{ left: `${x * 100}%`, top: `${y * 100}%`, width: 6, height: 6, marginLeft: -3, marginTop: -3, background: 'var(--kol-accent-primary)' }} />
            ))}
          </div>
        </Side>
        <Side label="KOL's part" className={CANVAS}>
          <SelectionOverlay variant="corners" box={{ x: 60, y: 30, w: 220, h: 80 }} scale={1} showLabel={false} />
        </Side>
      </Pair>

      <Pair id={27} name="Folder star" differs="The outline round the button goes. Press each to see it starred.">
        <Side label="fxr now" className="p-2"><Star /></Side>
        <Side label="KOL's part" className="p-2"><Star kol /></Side>
      </Pair>

      <Pair id={28} name="Phone Media screen ground" differs="The page starts lower, under the phone's status bar.">
        <Side label="fxr now" className={PHONE}>
          {/* pages/Library.jsx 220 */}
          <div className="fixed inset-0 bg-surface-secondary" data-screen="media">
            <PhonePage title="Media" wide><p className="kol-ui-help text-oq-64">Sample files. Sign in to see your own.</p></PhonePage>
          </div>
        </Side>
        <Side label="KOL's part" className={PHONE}>
          <MobileScreen><PhonePage title="Media" wide><p className="kol-ui-help text-oq-64">Sample files. Sign in to see your own.</p></PhonePage></MobileScreen>
        </Side>
      </Pair>

      <Pair id={30} name="Wild button" differs="It looks the same. What changes is Alt and press: it would reset Wild's own settings, not Expression's.">
        <Side label="fxr now" className={RAIL}>
          {/* labs/Generative.jsx 422 */}
          <RollScopes scopes={SCOPES} onRoll={noop} onReset={noop} extra={<Button className="min-w-0 pr-1 pl-1">Wild</Button>} />
        </Side>
        <Side label="KOL's part" className={RAIL}>
          <RollScopes scopes={[...SCOPES, { id: 'Wild', label: 'Wild' }]} onRoll={noop} onReset={noop} />
        </Side>
      </Pair>

      <Pair id={32} name="About card" differs={'KOL\'s card does not open under its button, and has no word "still".'}>
        <Side label="fxr now" className={`${RAIL} flex justify-end`}><AboutButton about={ABOUT} still /></Side>
        <Side label="KOL's part" className={`${RAIL} flex justify-end`}><KolAboutButton about={ABOUT} /></Side>
      </Pair>

      <Pair id={36} name="Folder link in the file header" differs="The underline on hover goes, and the word sits in a button.">
        <Side label="fxr now" className="w-[240px] bg-surface-secondary">
          {/* ui/LeftRail.jsx 29 */}
          <RailHeader file={{ name: 'Untitled', place: <ButtonBase hover={false} className="cursor-pointer rounded-[2px] hover:text-surface-on-primary hover:underline" data-file-place-link>Drafts</ButtonBase> }} />
        </Side>
        <Side label="KOL's part" className="w-[240px] bg-surface-secondary">
          <RailHeader file={{ name: 'Untitled', place: <Button variant="text" data-file-place-link>Drafts</Button> }} />
        </Side>
      </Pair>

      <Pair id={40} name="Values read off the font" differs="Each row is taller, the value is larger, and where it came from stands beside the name, which cuts long names short.">
        <Side label="fxr now" className="w-[320px] bg-surface-secondary p-4">
          {/* typelab/GenerateLetter.jsx 274 */}
          <div className="grid grid-cols-[1fr_auto_auto] gap-x-3 gap-y-1">
            {READ.map(([k, v, f]) => (
              <div key={k} className="contents"><span className={HELP}>{k}</span><span className="text-[11px] leading-[15px] text-surface-on-primary">{String(v)}</span><span className={HELP}>{`from ${f}`}</span></div>
            ))}
          </div>
        </Side>
        <Side label="KOL's part" className="w-[320px] bg-surface-secondary p-4">
          {READ.map(([k, v, f]) => <LabeledControl key={k} horizontal text label={k} hint={`from ${f}`}>{String(v)}</LabeledControl>)}
        </Side>
      </Pair>

      <Pair id={46} name="Relation row" differs={'The text is larger, and "(could not hold)" moves to a line of its own under the sentence.'}>
        <Side label="fxr now" className="w-[320px] bg-surface-secondary p-4">
          {/* tune/Rules.jsx 265 */}
          <div className="flex items-center gap-3 py-1">
            <span className="kol-ui-label flex-1">The bar is as wide as the stem<span className="kol-ui-help text-oq-64"> (could not hold)</span></span>
            <Switch size="xs" variant="bare" aria-label="The bar is as wide as the stem" checked onChange={noop} />
          </div>
        </Side>
        <Side label="KOL's part" className="w-[320px] bg-surface-secondary p-4">
          <LabeledControl size="md" horizontal align="end" label="The bar is as wide as the stem" description="(could not hold)">
            <Switch size="xs" variant="bare" aria-label="The bar is as wide as the stem" checked onChange={noop} />
          </LabeledControl>
        </Side>
      </Pair>

      <Pair id={47} name="Reference row" differs="The picture is smaller, and the row lights when the pointer is on it.">
        <Side label="fxr now" className={RAIL}>
          {/* tune/TuneMode.jsx 63 */}
          <LabeledControlSection variant="rail" label="Reference">
            <div className="flex items-center gap-2">
              <span data-theme="light" data-theme-variant="kolbox" className="flex size-12 shrink-0 bg-(--kol-construction-ground) p-1">
                <img src={REF} alt="" className="block size-full object-contain" />
              </span>
              <span className="kol-ui-label flex-1 truncate">logo-mark.svg</span>
              <Button iconOnly="minus" aria-label="Remove the reference image" />
            </div>
          </LabeledControlSection>
        </Side>
        <Side label="KOL's part" className={RAIL}>
          <LabeledControlSection variant="rail" label="Reference">
            <FileRow size="xl" tree={false} name="logo-mark.svg"
              thumb={<span data-theme="light" data-theme-variant="kolbox" className="flex size-10 shrink-0 bg-(--kol-construction-ground) p-1"><img src={REF} alt="" className="block size-full object-contain" /></span>}
              actions={<Button iconOnly="minus" aria-label="Remove the reference image" />} />
          </LabeledControlSection>
        </Side>
      </Pair>
    </div>
  )
}
