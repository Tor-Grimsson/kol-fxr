/* FX'S LEFT RAIL, INPUT SOURCE (plan 110 W2): Media or Shader. Media: Upload and Library, fxr's primitives, the files
   you brought this visit, then the picture's fit and scale, or the model's colour, background, material and motion.
   Shader: the Loops' engines, each with its own settings. Then Animation and the Adjustments, which run before any effect. */
import { Button, LabeledControl, LabeledControlSection, MenuDropdown, NavRow, SwatchGrid, TabsRow } from '@kolkrabbi/kol-component'
import { Row, Rows } from './Rows.jsx'
import { MATERIALS, PRIMITIVES, SHADERS, shaderDef, shaderParams } from './source.js'
import { SOURCE_ROWS } from './settings.js'
import { PRESETS as POSES } from '../loops/gl/primitivePresets.js'

/* efecto's Basic swatches for a model's colour */
const BASIC = ['#8a8a8a', '#2b2b2b', '#c9b08a', '#f2f2f2', '#6e3b5e']
const KINDS = [{ value: 'media', label: 'Media' }, { value: 'shader', label: 'Shader' }]

export default function SourceRail({ s, set, yours, onUpload, onLibrary, onPick }) {
  const m = s.media ?? {}
  const is3d = s.kind === 'media' && (m.type === 'primitive' || m.type === 'model')
  const picture = s.kind === 'media' && !is3d
  const model = (k, v) => set((x) => ({ ...x, model: { ...x.model, [k]: v } }))
  const d = shaderDef(s.shader?.loop)
  const shaderValues = shaderParams(d, s.shader?.params)
  const setShader = (k, v) => set((x) => ({ ...x, shader: { ...x.shader, params: { ...(x.shader?.params ?? {}), [k]: v } } }))
  const kv = (k) => (v) => set((x) => ({ ...x, [k]: v }))
  return (
    <div className="flex flex-col" data-fx-source>
      <LabeledControlSection variant="rail" label="Input source">
        <TabsRow variant="track" choice className="w-full" tabs={KINDS} value={s.kind} onChange={kv('kind')} data-fx-kind />
      </LabeledControlSection>
      {s.kind === 'media' && (
        <>
          <LabeledControlSection variant="rail" label="Media">
            <div className="flex gap-1">
              <Button variant="secondary" className="flex-1" iconLeft="upload" onClick={onUpload} data-fx-upload>Upload</Button>
              <Button variant="secondary" className="flex-1" iconLeft="library" onClick={onLibrary} data-fx-library>Library</Button>
            </div>
            <p className="kol-ui-help text-oq-64">Or drop an image, a video, a GIF or a 3D model on the canvas.</p>
          </LabeledControlSection>
          <LabeledControlSection variant="rail" label="3D">
            <nav className="-mx-1.5 flex flex-col">
              {PRIMITIVES.map((p) => (
                <NavRow key={p.value} size="xs" icon="cube" label={p.label} selected={m.type === 'primitive' && s.primitive === p.value}
                  onClick={() => onPick({ type: 'primitive', src: null, name: p.label }, { primitive: p.value })} data-fx-primitive={p.value} />
              ))}
            </nav>
          </LabeledControlSection>
          {yours.length > 0 && (
            <LabeledControlSection variant="rail" label="Yours">
              <nav className="-mx-1.5 flex flex-col">
                {yours.map((y) => (
                  <NavRow key={y.src} size="xs" icon={y.type === 'model' ? 'cube' : y.type === 'video' ? 'video' : 'image'} label={y.name}
                    selected={m.src === y.src} onClick={() => onPick(y)} data-fx-yours />
                ))}
              </nav>
            </LabeledControlSection>
          )}
          {picture && (
            <LabeledControlSection variant="rail" label="Picture">
              <LabeledControl horizontal label="Fit">
                <TabsRow variant="track" choice className="w-full" tabs={[{ value: 'contain', label: 'Contain' }, { value: 'cover', label: 'Cover' }]} value={s.fit} onChange={kv('fit')} />
              </LabeledControl>
              <Row p={{ key: 'scale', label: 'Scale', type: 'range', min: 0.1, max: 4, step: 0.01 }} values={s} set={(k, v) => set((x) => ({ ...x, [k]: v }))} />
              <Row p={{ key: 'background', label: 'Background', type: 'color' }} values={s.model} set={model} />
            </LabeledControlSection>
          )}
          {is3d && (
            <LabeledControlSection variant="rail" label="Model">
              <Row p={{ key: 'color', label: 'Colour', type: 'color' }} values={s.model} set={model} />
              <SwatchGrid colors={BASIC} value={s.model.color} onChange={(c) => model('color', c)} />
              <Row p={{ key: 'background', label: 'Background', type: 'color' }} values={s.model} set={model} />
              <LabeledControl horizontal label="Material">
                <MenuDropdown fused={false} ariaLabel="Material" className="min-w-0 flex-1" value={s.model.material} options={MATERIALS} onChange={(v) => model('material', v)} data-fx-material />
              </LabeledControl>
              <LabeledControl horizontal label="Motion">
                <MenuDropdown fused={false} ariaLabel="Motion" className="min-w-0 flex-1" value={s.model.pose ?? 'spin'} options={POSES.map((p) => ({ value: p.id, label: p.label }))} onChange={(v) => model('pose', v)} />
              </LabeledControl>
            </LabeledControlSection>
          )}
        </>
      )}
      {s.kind === 'shader' && (
        <>
          <LabeledControlSection variant="rail" label="Shader">
            <LabeledControl horizontal label="Engine">
              <MenuDropdown fused={false} ariaLabel="Engine" className="min-w-0 flex-1" value={d.id} options={SHADERS.map((x) => ({ value: x.id, label: x.label }))}
                onChange={(v) => set((x) => ({ ...x, shader: { loop: v, params: null } }))} data-fx-shader />
            </LabeledControl>
          </LabeledControlSection>
          <Rows key={d.id} schema={d.params} values={shaderValues} set={setShader} title={d.label} />
        </>
      )}
      <LabeledControlSection variant="rail" label="Animation">
        <Row p={{ key: 'loop', label: 'Loop', type: 'toggle' }} values={s} set={(k, v) => set((x) => ({ ...x, [k]: v }))} />
        <Row p={{ key: 'speed', label: 'Speed', type: 'range', min: 0.1, max: 4, step: 0.05 }} values={s} set={(k, v) => set((x) => ({ ...x, [k]: v }))} />
      </LabeledControlSection>
      <Rows schema={SOURCE_ROWS} values={s} set={(k, v) => set((x) => ({ ...x, [k]: v }))} />
    </div>
  )
}
