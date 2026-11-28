import {
  Button as KButton, ButtonGroup as KButtonGroup, ToggleSwitch as KToggleSwitch, Dropdown as KDropdown,
  Slider as KSlider, Input as KInput, Textarea as KTextarea, ViewToggle as KViewToggle,
  LabeledControl as KLabeledControl, SettingsRow as KSettingsRow, LabeledControlSection as KLabeledControlSection, AccordionPanel as KAccordionPanel,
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
export function ViewToggle(p) { return <KViewToggle {...p} /> }
export function LabeledControl(p) { return <KLabeledControl {...p} /> }

export function SettingsRow({ label, hint, align = 'end', labelWidth = 160, text = false, stack = false, children }) {
  return <KSettingsRow label={label} hint={hint} align={align} labelWidth={labelWidth} text={text} stack={stack}>{children}</KSettingsRow>
}

export function LabeledControlSection({ label, divided = false, rowGap = 2, children, className = '' }) {
  return <KLabeledControlSection label={label} divided={divided} rowGap={rowGap} className={className}>{children}</KLabeledControlSection>
}

export function AccordionPanel(p) { return <KAccordionPanel {...p} /> }
