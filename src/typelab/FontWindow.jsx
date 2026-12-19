/* THE FONT WINDOW (plan 87 3.3, Glyphs' Font Info) is KOL's `FontWindow` (kol-component 0.424.0). fxr hands it the
   parameter rows (Metrics, Shape with its locks, Spacing, the named nibs: RailSections' groupRows and NibsRows) and the
   project's writes. `lab` is the screen's state (TypeScreen.jsx). fxr's window is in `_local/retired/102-fxr-48-to-kol/`. */
import { FontWindow as KolFontWindow } from '@kolkrabbi/kol-component'
import { groupRows, kernRow, NibsRows } from './RailSections.jsx'

export default function FontWindow({ onClose, lab, tab }) {
  const { project, update, focus, target, lockOn, toggleLock, randomise, resetParams, addNib } = lab
  return (
    <KolFontWindow onClose={onClose} tab={tab}
      metricsRows={groupRows(lab, 'Metrics')} shapeRows={groupRows(lab, 'Shape', { locks: true })} spacingRows={<>{groupRows(lab, 'Spacing')}{Object.keys(lab.kern).sort().map((k) => kernRow(lab, [...k]))}</>} nibRows={<NibsRows lab={lab} />}
      onRandomise={randomise} onReset={resetParams} target={target} lockOn={lockOn} onLock={toggleLock} onAddNib={addNib}
      name={project.name} onName={(name) => update((p) => ({ ...p, name }))}
      defaultString={project.settings?.defaultString ?? ''} onDefaultString={(defaultString) => update((p) => ({ ...p, settings: { ...p.settings, defaultString } }))}
      card={project.card ?? ''} onCard={(card) => update((p) => ({ ...p, card }))} cardPlaceholder={focus} />
  )
}
