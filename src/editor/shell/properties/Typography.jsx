import { useEffect, useRef, useState } from 'react'
import {
  applyCase, ensureFamilyLoaded, FAMILY_OPTIONS, familyCssFor, familyPatch, featureOn, fontFeatures, fontStyleFor, isBinding, layerFamily, layerWeight,
  SIZE_PRESETS, stylesFor, styleValueFor, textCss, VARIABLE_FAMILIES, weightLabel,
} from '../engine.js'
import { autoUnderline, underlineOf } from '../../modes/type/textSettings.js'
import { textLayerFont } from '../../modes/type/textOutline.js'
import { Act, Field, useBeside } from './parts.jsx'
import { TextStylesButton } from './Styles.jsx'
import { TEXT_STYLE_KEYS } from '../../compose/styles.js'
import { useComposeState } from '../engine.js'
import { Button, ButtonGroup, Input, InputGroup, MenuDropdown, FieldPair, LabeledControlSection, Menu, PopoverTypeSettings } from '@kolkrabbi/kol-component'
import { PopoverSolid } from '../../ui/PopoverPaint.jsx'

/* Typography, as Figma's text inspector: the styles action in the title, then four rows with no labels: the font; the
   weight (its named weights and their italics) beside the size with its presets chevron; line height beside letter
   spacing, both in percent; text alignment, vertical alignment and Type settings. Type settings is KOL's
   `PopoverTypeSettings` (kol-ds-ui plan-2026-12-09-fxr-forks-home 3.12): fxr hands in the text layer and what its font
   carries. fxr's Basics, Details, Variable and Underline are in `_local/retired/113-style-type-popovers/`. A metric
   bound to motion reads "animated". */

function Metric({ layer, k, ...rest }) {
  if (isBinding(layer[k])) return <span className="flex h-(--kol-kolbox-ctl) items-center kol-ui-help text-oq-64 italic">animated</span>
  return <Field {...rest} />
}

/* the weight list: each named weight and its italic; a weight between the names (set on the Variable tab) is listed too.
   A pick sets the slant to the italic's end or upright (the Variable tab's slant in between is cleared) */
function weightOptions(layer) {
  const family = layerFamily(layer)
  const rows = stylesFor(family).flatMap((s) => {
    const w = s.patch.weight
    return [
      { value: s.value, label: s.label, patch: { ...s.patch, italic: false, slant: undefined } },
      { value: `${s.value}/i`, label: w === 400 ? 'Italic' : `${s.label} Italic`, patch: { ...s.patch, italic: true, slant: undefined } },
    ]
  })
  const value = `${styleValueFor(layer)}${layer.italic ? '/i' : ''}`
  if (!rows.some((r) => r.value === value)) {
    const w = layerWeight(layer)
    rows.unshift({ value, label: `${weightLabel(w)}${layer.italic ? ' Italic' : ''}`, patch: { weight: w, italic: !!layer.italic } })
  }
  return { rows, value }
}


/* what the layer's font file carries ({ gsub, gpos, names }); none for a family with no file here */
const NONE = { gsub: new Set(), gpos: new Set(), names: {} }
export function useFontFeatures(layer) {
  const family = layerFamily(layer)
  const italic = !!layer.italic
  const [feats, setFeats] = useState(null)
  useEffect(() => {
    let live = true
    fontFeatures(family, italic).then((f) => { if (live) setFeats(f ?? NONE) }).catch(() => { if (live) setFeats(NONE) })
    return () => { live = false }
  }, [family, italic])
  return feats ?? NONE
}
const has = (feats, tag) => feats.gsub.has(tag) || feats.gpos.has(tag)

/* the one Case list (plan 77 W1): the rail's tabs and the Text menu's Case rows */
export function caseTabs(feats) {
  return [
    { value: 'original', label: '–', tooltip: 'As typed' },
    { value: 'upper', label: 'AG', tooltip: 'Upper case' },
    { value: 'lower', label: 'ag', tooltip: 'Lower case' },
    { value: 'title', label: 'Ag', tooltip: 'Title case' },
    { value: 'small-caps', label: 'ᴀɢ', tooltip: 'Small caps', disabled: !has(feats, 'smcp') },
  ]
}

/* the popover's data from the layer: its text in its own font, weight, slant, case, spacing and features; the underline
   as drawn (the font's own when Auto); the font's axes, with a stop at each named weight */
function typeSettings(layer) {
  const family = layerFamily(layer)
  const font = textLayerFont(layer)
  const vf = VARIABLE_FAMILIES[family]
  return {
    preview: {
      text: applyCase(layer.text ?? '', layer.case),
      style: { fontFamily: familyCssFor(layer), fontWeight: layerWeight(layer), fontStyle: fontStyleFor(layer), letterSpacing: `${layer.tracking ?? 0}em`, ...textCss(layer), textWrap: undefined },
    },
    underline: { ...underlineOf(layer, font), auto: autoUnderline(font) },
    variable: vf && { ...vf, weight: layerWeight(layer), stops: stylesFor(family).map((s) => s.patch.weight) },
  }
}

export default function Typography({ layer, edit: own }) {
  /* W7: a type edit on a layer with a text style detaches it (Figma's), keeping the values */
  const { styles } = useComposeState()
  const textStyle = layer.textStyle ? styles.texts.find((s) => s.id === layer.textStyle) : null
  const detaching = (p) => (layer.textStyle && Object.keys(p).some((k) => TEXT_STYLE_KEYS.includes(k)) ? { ...p, textStyle: undefined } : p)
  const edit = { ...own, patch: (p) => own.patch(detaching(p)), setProp: (k, v) => own.patch(detaching({ [k]: v })) }
  const set = edit.setProp
  const family = layerFamily(layer)
  const weights = weightOptions(layer)
  const feats = useFontFeatures(layer)
  const [open, setOpen] = useState(null)
  const sizeRef = useRef(null)
  const [setRef, setAnchor] = useBeside()
  const toggle = (k) => setOpen((o) => (o === k ? null : k))
  const close = (k) => setOpen((o) => (o === k ? null : o))
  return (
    <LabeledControlSection variant="editor"
      label="Typography"
      end={<TextStylesButton layer={layer} write={own.patch} />}
    >
      {/* the style in use, as Figma's: its name and size over the rows, detach beside it */}
      {textStyle && (
        <FieldPair size="xs" span data-text-style={textStyle.name}
          first={<Input size="xs" readOnly aria-label="Text style" className="min-w-0 flex-1" value={textStyle.name} suffix={Math.round(textStyle.value.size ?? 0)}
            slotLeft={<span aria-hidden style={{ fontFamily: familyCssFor(textStyle.value), fontWeight: textStyle.value.weight }}>Ag</span>} />}
          trailing={<Act icon="link" label="Detach style" onClick={() => own.patch({ textStyle: undefined })} />} />
      )}
      <FieldPair size="xs" span columns="own"
        first={<MenuDropdown fused={false} ariaLabel="Font family" className="w-full" value={family} options={FAMILY_OPTIONS}
          onChange={(id) => { ensureFamilyLoaded(id); edit.patch(familyPatch(layer, id)) }} />}
      />
      <FieldPair size="xs" columns="own"
        first={<MenuDropdown fused={false} ariaLabel="Weight" className="min-w-0 flex-1" value={weights.value} options={weights.rows.map(({ value, label }) => ({ value, label }))}
          onChange={(v) => { const s = weights.rows.find((x) => x.value === v); if (s) edit.patch(s.patch) }} />}
        second={(
          <span ref={sizeRef} className="flex min-w-0 flex-1">
            {/* KOL's group at its defaults, as ModeField draws it (parts.jsx): fxr's own chevron width, size and field padding
                are in `_local/retired/220-size-field-and-resize-row/` */}
            {isBinding(layer.size) ? <Metric layer={layer} k="size" /> : (
              <InputGroup size="xs" className="w-full">
                <Field aria-label="Font size" className="min-w-0 flex-1" value={Math.round(layer.size ?? 0)} onCommit={(n) => set('size', Math.max(1, Math.round(n)))} />
                <Button variant="primary" size="xs" iconOnly="chevron-down" aria-label="Size presets" aria-haspopup="menu" aria-expanded={open === 'size'} onClick={() => toggle('size')} />
              </InputGroup>
            )}
          </span>
        )}
      />
      <FieldPair size="xs" columns="own"
        first={<Metric layer={layer} k="lineHeight" icon="line-height" aria-label="Line height" value={Math.round((layer.lineHeight ?? 1) * 100)} trailing="%" onCommit={(n) => set('lineHeight', Math.round(n) / 100)} />}
        second={<Metric layer={layer} k="tracking" icon="letter-spacing" aria-label="Letter spacing" value={Math.round((layer.tracking ?? 0) * 1000) / 10} trailing="%" onCommit={(n) => set('tracking', Math.round(n / 100 / 0.005) * 0.005)} />}
      />
      <FieldPair size="xs"
        first={<ButtonGroup variant="icons" className="w-full" options={[['left', 'text-align-left', 'Align text left'], ['center', 'text-align-center', 'Center text'], ['right', 'text-align-right', 'Align text right']]
          .map(([v, icon, label]) => ({ icon, ariaLabel: label, pressed: (layer.textAlign ?? 'center') === v, onPress: () => set('textAlign', v) }))}/>}
        second={<ButtonGroup variant="icons" className="w-full" options={[['top', 'text-valign-top', 'Align top'], ['middle', 'text-valign-middle', 'Align middle'], ['bottom', 'text-valign-bottom', 'Align bottom']]
          .map(([v, icon, label]) => ({ icon, ariaLabel: label, pressed: (layer.verticalAlign ?? 'middle') === v, onPress: () => set('verticalAlign', v) }))}/>}
        trailing={<span ref={setRef} className="inline-flex"><Act icon="slider-01" label="Type settings" lit={open === 'settings'} onClick={() => toggle('settings')} /></span>}
      />
      <Menu
        aria-label="Size presets"
        anchor={sizeRef}
        open={open === 'size'}
        onClose={() => close('size')}
        onSelect={(row) => set('size', Number(row.value))}
        groups={[SIZE_PRESETS.map((s) => ({ label: String(s), value: s, check: Math.round(layer.size) === s }))]}
      />
      <PopoverTypeSettings anchor={setAnchor} open={open === 'settings'} onClose={() => close('settings')} layer={layer} set={set} patch={edit.patch}
        features={{ ...feats, on: (tag) => featureOn(layer, tag) }} cases={caseTabs(feats)} picker={PopoverSolid} {...typeSettings(layer)} />
    </LabeledControlSection>
  )
}
