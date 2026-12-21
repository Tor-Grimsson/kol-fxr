import {
  Button as KButton, ButtonGroup as KButtonGroup, Switch as KToggleSwitch, MenuDropdown as KDropdown,
  Slider as KSlider, Input as KInput, Textarea as KTextarea,
  LabeledControl as KLabeledControl, LabeledControlSection as KLabeledControlSection, AccordionPanel as KAccordionPanel,
} from '@kolkrabbi/kol-component'

/* THE SHARED PARAM PARTS (moved from float/controls.jsx 2026-11-27, float out): Labs' params, the effect / loop / kinetic
 * panels and the footer import these names from here. They pass straight through to kol-component, keeping the
 * defaults the shared parts were written against (SettingsRow's 160 label column, the section's rowGap 2). */

export function Button(p) { return <KButton {...p} /> }
export function ButtonGroup(p) { return <KButtonGroup {...p} /> }
export function ToggleSwitch(p) { return <KToggleSwitch {...p} /> }
export function Dropdown(p) { return <KDropdown {...p} /> }
export function Slider(p) { return <KSlider {...p} /> }
export function Input(p) { return <KInput {...p} /> }
export function Textarea(p) { return <KTextarea {...p} /> }
export function LabeledControl(p) { return <KLabeledControl {...p} /> }

export function SettingsRow({ label, hint, align = 'end', labelWidth = 160, text = false, stack = false, children }) {
  /* KOL retired SettingsRow for LabeledControl with `align` (kol-ds-ui 04-retirements) */
  return <KLabeledControl label={label} hint={hint} align={stack ? 'fill' : align} labelWidth={stack ? undefined : labelWidth} horizontal={!stack} text={text}>{children}</KLabeledControl>
}

export function LabeledControlSection({ label, divided = false, rowGap = 2, children, className = '' }) {
  return <KLabeledControlSection label={label} divided={divided} rowGap={rowGap} className={className}>{children}</KLabeledControlSection>
}

export function AccordionPanel(p) { return <KAccordionPanel {...p} /> }
