import { useEffect, useRef, useState } from 'react'
import { Button, ButtonBase, ButtonGroup, Input, ModalRollScopes, ToggleGroup } from '@kolkrabbi/kol-component'
import { MobileWork } from '@kolkrabbi/kol-shell'
import { CategoryScreen, EffectScreen, leave } from './Screens.jsx'
import { useRandomiserEngine } from './RailRandomiser.jsx'
import { resolvedChain } from './engine.js'
import WorkHead from '../phone/WorkHead.jsx'
import { PLACES, setPhoneRoll, useWorkRail } from '../phone/phone.js'
import MenuMain, { appRows } from '../ui/MenuMain.jsx'

/* THE RANDOMISER ON MOBILE: KOL's MobileWork, as Labs and Morph, on the engine the desk's panel reads. Until a generator or
   a picture is on the stage (`live`) there is no rail: the cards stand over the picture. The name opens the generator list;
   Randomize all is the rail's Roll. */
const TABS = [{ value: 'generate', label: 'Generate' }, { value: 'effects', label: 'Effects' }, { value: 'transport', label: 'Transport' }, { value: 'output', label: 'Output' }]
const FRAMES = [['9:16', '3:5', '4:5', '1:1'], ['5:4', '5:3', '16:9', 'fill']].map((r) => r.map((v) => ({ value: v, label: v === 'fill' ? 'Fill' : v })))
const LOOPS = [2, 4, 8, 16].map((s) => ({ value: String(s), label: `${s}s` }))
const Grid = ({ children }) => <ButtonGroup columns={2}>{children}</ButtonGroup>

function Transport({ clock: c }) {
  const length = `${Math.round(c.loopSeconds * 100) / 100} s`
  const commit = (e) => { const n = parseFloat(e.target.value); if (n > 0) c.setLoopSeconds(n); else e.target.value = length }
  return (
    <>
      <div className="flex items-center gap-2">
        <Input size="xs" key={length} prefix="Loop /" aria-label="Loop length in seconds" defaultValue={length} onBlur={commit} onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()} className="min-w-0 flex-1" />
        <ButtonGroup variant="icons" options={[{ icon: 'stop', ariaLabel: 'Stop', onPress: c.stop }, { icon: 'rewind', ariaLabel: 'Rewind', onPress: c.rewind }]} />
      </div>
      <ToggleGroup ariaLabel="Loop length" className="w-full" options={LOOPS} value={String(c.loopSeconds)} onChange={(v) => c.setLoopSeconds(Number(v))} />
    </>
  )
}

export default function WorkRandomiser({ layer, live, openEffects, onSwitchCategory, onInsert, onRestart, aspectValue, onAspect, moved, children }) {
  const e = useRandomiserEngine(layer)
  const workRail = useWorkRail('randomiser', { on: live })
  const [tab, setTab] = useState('generate')
  const [cats, setCats] = useState(false)
  const [fx, setFx] = useState(false)
  const [scopesOpen, setScopesOpen] = useState(false)
  const [hidden, setHidden] = useState(false)
  const [menu, setMenu] = useState(false)
  const at = useRef(null)
  useEffect(() => { if (live && openEffects) setFx(true) }, [live, openEffects])
  /* Hide UI: Labs' hold to look, kept on until a tap */
  useEffect(() => {
    document.documentElement.toggleAttribute('data-phone-bars-hidden', hidden)
    return () => document.documentElement.removeAttribute('data-phone-bars-hidden')
  }, [hidden])
  const on = live && e
  const media = e?.kind === 'media'
  const chain = e?.chain ?? []
  const rolls = !on ? null : media ? (chain.length ? [{ label: 'Randomize', run: e.rollFilters }] : null) : [
    { label: 'Randomize all', run: e.rollAll },
    ...(e.kind === 'loop' ? [{ label: 'Preset', run: e.shufflePreset }] : [{ label: 'Preset', run: e.genPreset }, { label: 'Style', run: e.genStyle }]),
    ...(chain.length ? [{ label: 'Effects', run: e.rollFilters }] : []),
  ]
  useEffect(() => { setPhoneRoll(rolls) })
  useEffect(() => () => setPhoneRoll(null), [])

  const tabs = TABS.filter((t) => (t.value !== 'generate' || !media) && (t.value !== 'effects' || e?.effectable) && (t.value !== 'transport' || e?.motion))
  const current = tabs.some((t) => t.value === tab) ? tab : tabs[0].value
  const body = on && (
    <>
      {current === 'generate' && <>
        <Grid>
          <Button iconRight="refresh" onClick={e.kind === 'loop' ? e.shufflePreset : e.genPreset}>Preset</Button>
          {e.kind === 'generate' && <Button iconRight="refresh" onClick={e.genStyle}>Style</Button>}
          <Button onClick={() => setCats(true)}>Generator</Button>
          {e.scopes.map((s) => <Button key={s.id} onClick={() => e.rollScope(s)}>{s.label}</Button>)}
          {e.kind === 'loop' && <Button onClick={e.retrigger}>Re-trigger</Button>}
          <Button onClick={e.reset}>Reset to defaults</Button>
          {e.kind === 'loop' && <Button className="col-span-2" onClick={() => setScopesOpen(true)}>What Randomize all rolls</Button>}
        </Grid>
      </>}
      {current === 'effects' && <>
        <Grid>
          <Button onClick={() => setFx(true)}>Add effect</Button>
          {chain.length > 0 && <Button onClick={e.rollFilters}>Randomize</Button>}
        </Grid>
        {chain.map((stage, i) => (
          <Grid key={stage.key}>
            <Button className="col-span-2" iconLeft="trash" onClick={() => e.removeEffect(i)}>{`${i + 1}. ${stage.label}`}</Button>
            {stage.scopes.map((sc) => <Button key={sc.id} onClick={() => e.rollStage(i, sc)}>{sc.label}</Button>)}
          </Grid>
        ))}
      </>}
      {current === 'transport' && <Transport clock={e.clock} />}
      {current === 'output' && <>
        {FRAMES.map((row) => <ToggleGroup key={row[0].value} ariaLabel="Output" className="w-full" options={row} value={aspectValue} onChange={onAspect} />)}
        <Grid>
          <Button onClick={e.save}>Save…</Button>
          <Button onClick={e.download}>Download</Button>
          <Button onClick={() => setHidden(true)}>Hide UI</Button>
          <Button onClick={onRestart}>Start over</Button>
        </Grid>
      </>}
    </>
  )
  return (
    <>
      <MobileWork title={on ? (e.subtitle ?? e.title) : 'Randomiser'} sub={on && e.subtitle ? e.title : null} onBack={leave}
        onName={on && !media ? () => setCats(true) : undefined} nameLabel="Generator"
        primary={on ? { label: 'Download', icon: 'download', onPress: e.download } : undefined}
        more={[
          ...(on ? [[{ label: 'Save…', run: e.save }, { label: 'Hide UI', run: () => setHidden(true) }, { label: 'Start over', run: onRestart }]] : []),
          PLACES.filter((x) => x.label !== 'Randomiser'),
          [{ label: 'Main menu', run: () => setMenu(true) }],
        ]}
        moved={moved}
        rail={on ? { ...workRail, head: <WorkHead history={false} />, tabs, tab: current, onTab: setTab, content: body } : undefined}>
        {children}
      </MobileWork>
      {/* under KOL's phone top bar, by the sum its PhoneTopBar writes; fxr's `--phone-top` is in `_local/retired/218-plan-126-scan-swaps/phone.css` */}
      <span ref={at} aria-hidden className="pointer-events-none fixed top-[calc(var(--kol-safe-top)+var(--kol-phone-top))] right-4 size-0" />
      <MenuMain anchor={at} open={menu} onClose={() => setMenu(false)} app={appRows({ mode: 'randomiser' })} />
      {on && <ModalRollScopes open={scopesOpen} onClose={() => setScopesOpen(false)} {...e.rollScopes} />}
      {on && cats && (
        <CategoryScreen onPick={(entry) => { onSwitchCategory(entry); setCats(false) }} onInsert={() => { setCats(false); onInsert() }}
          onBack={() => { setCats(false); onRestart() }} onDismiss={() => setCats(false)} />
      )}
      {on && fx && <EffectScreen layer={layer} chain={resolvedChain(layer)} onPick={(id) => { e.addEffect(id); setFx(false) }} onBack={() => setFx(false)} />}
      {hidden && <ButtonBase hover={false} aria-label="Show controls" className="fixed inset-0 z-[60]" onClick={() => setHidden(false)} />}
    </>
  )
}
