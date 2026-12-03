/* THE FONT WINDOW (plan 87 3.3, Glyphs' Font Info): what describes the whole font, out of the rail. fxr's window kind,
   the one Settings uses (KOL's ModalDialog with TabsRow). Four tabs:
   Metrics: ascender, cap height, x-height, descender, overshoot.
   Shape: weight, contrast, width, roundness, arch, aperture, slant, the nib and the ends; Randomise and Reset, and the
     locks (a locked row keeps its value on Randomise), the one place the locks are drawn; Lock the picked letter.
   Spacing: the font's side-bearing and the named nibs.
   Project: name, default string, what the file card shows.
   `lab` is the screen's state (TypeScreen.jsx). */
import { useState } from 'react'
import { Button, Input, LabeledControl, ModalDialog, TabsRow } from '@kolkrabbi/kol-component'
import LabeledControlSection from '../editor/nav/LabeledControlSection.jsx'
import { Act } from '../editor/shell/properties/parts.jsx'
import { groupRows, NibsRows, Switch } from './RailSections.jsx'

const TABS = [{ value: 'metrics', label: 'Metrics' }, { value: 'shape', label: 'Shape' }, { value: 'spacing', label: 'Spacing' }, { value: 'project', label: 'Project' }]

export default function FontWindow({ onClose, lab, tab: first = 'metrics' }) {
  const [tab, setTab] = useState(first)
  const { project, update, focus, target, lockOn, toggleLock, randomise, resetParams, addNib } = lab
  const locks = { locks: tab === 'shape' }
  return (
    <ModalDialog variant="kolbox" open onClose={onClose} title="Font" className="h-modal-generator-height">
      <div className="shrink-0 px-4 pb-2"><TabsRow variant="kolbox" tabs={TABS} value={tab} onChange={setTab} className="w-full" /></div>
      <div data-window="font" data-tab={tab}>
        {tab === 'metrics' && <LabeledControlSection label="Metrics">{groupRows(lab, 'Metrics')}</LabeledControlSection>}
        {tab === 'shape' && <>
          <LabeledControlSection label="Shape">{groupRows(lab, 'Shape', locks)}</LabeledControlSection>
          <LabeledControlSection>
            <div className="flex gap-2">
              <Button variant="kolbox" tone="secondary" iconLeft="shuffle" className="min-w-0 flex-1" onClick={randomise} data-randomise>Randomise</Button>
              <Button variant="kolbox" tone="secondary" iconLeft="rotate-left" className="min-w-0 flex-1" onClick={resetParams} data-reset>Reset</Button>
            </div>
            <LabeledControl variant="kolbox" horizontal label={target ? `Lock ${target}` : 'Lock a letter'}>
              <Switch label="Lock the picked letter" checked={lockOn} disabled={!target} onChange={toggleLock} />
            </LabeledControl>
          </LabeledControlSection>
        </>}
        {tab === 'spacing' && <>
          <LabeledControlSection label="Spacing">{groupRows(lab, 'Spacing')}</LabeledControlSection>
          <LabeledControlSection label="Nibs" end={<Act icon="plus" label="Add a nib" onClick={addNib} data-add-nib />}><NibsRows lab={lab} /></LabeledControlSection>
        </>}
        {tab === 'project' && (
          <LabeledControlSection label="Project">
            <LabeledControl variant="kolbox" horizontal label="Name">
              <Input variant="kolbox" className="min-w-0 flex-1" aria-label="Name" value={project.name} data-setting="name" onChange={(e) => update((p) => ({ ...p, name: e.target.value }))} />
            </LabeledControl>
            <LabeledControl variant="kolbox" horizontal label="Default string">
              <Input variant="kolbox" className="min-w-0 flex-1" aria-label="Default string" value={project.settings?.defaultString ?? ''} data-setting="defaultString"
                onChange={(e) => update((p) => ({ ...p, settings: { ...p.settings, defaultString: e.target.value } }))} />
            </LabeledControl>
            <LabeledControl variant="kolbox" horizontal label="Card shows">
              <Input variant="kolbox" className="min-w-0 flex-1" aria-label="Card shows" maxLength={12} placeholder={focus} value={project.card ?? ''} data-setting="card"
                onChange={(e) => update((p) => ({ ...p, card: e.target.value }))} />
            </LabeledControl>
          </LabeledControlSection>
        )}
      </div>
    </ModalDialog>
  )
}
