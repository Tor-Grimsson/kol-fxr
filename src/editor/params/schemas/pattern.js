/**
 * Pattern-layer param schema — the simple knobs of the pattern surface
 * (Phase 1 breadth). Bespoke UI stays hand-wired in LayerInspector: the
 * saved-pattern picker, the rules editor, and the library / Pattern-mode /
 * flatten actions.
 *
 * Integer grid counts are non-animatable (same policy as shape's sides:
 * integer morphs read as jank); continuous px knobs animate.
 */
import { DEFAULT_SHAPE_ID, shapeOptions } from '../../../loops/lib/shapes.js'

export const GRID_LAYOUTS = [
  { value: 'grid', label: 'Grid' },
  { value: 'brick', label: 'Brick' },
  { value: 'hex', label: 'Hex' },
]

export const PATTERN_SCHEMA = [
  { key: 'shapeId',   label: 'Shape',       type: 'select', default: DEFAULT_SHAPE_ID, picker: 'shape', options: shapeOptions({ none: false, glyph: false }), svgKey: 'customSvg' },
  { key: 'customSvg', label: 'Custom SVG',  type: 'text',   default: '', rows: 3,
    placeholder: '<svg viewBox="0 0 24 24">…</svg>', when: (l) => l.shapeId === 'custom' },
  /* the pattern grid's rows (the user's pictures 82 to 84). Unset, each draws nothing new, so a saved pattern is as it was.
     Clip to cell cuts a shape at the edge of its own cell, so it shows only while a shape is larger than one */
  { key: 'shapeSize', label: 'Shape size',  type: 'range', min: 10, max: 400, step: 1, default: 100, format: (v) => `${v}%`, noRandom: true },
  { key: 'clipToCell', label: 'Clip to cell', type: 'toggle', default: false, noRandom: true, when: (l) => (l.shapeSize ?? 100) > 100 },
  { key: 'softness',  label: 'Softness',    type: 'range', min: 0, max: 32, step: 0.5, default: 0, format: (v) => `${v}px`, noRandom: true },
  { key: 'gridLayout', label: 'Layout',     type: 'select', default: 'grid', options: GRID_LAYOUTS, noRandom: true, section: 'Grid' },
  { key: 'cols',      label: 'Cols',        type: 'range', min: 1, max: 32, step: 1, default: 6,  format: (v) => `${v}`, animatable: false, section: 'Grid' },
  { key: 'rows',      label: 'Rows',        type: 'range', min: 1, max: 32, step: 1, default: 6,  format: (v) => `${v}`, animatable: false, section: 'Grid' },
  { key: 'gap',       label: 'Gap',         type: 'range', min: -64, max: 64, step: 1, default: 0, format: (v) => `${v}px`, section: 'Grid' },
  { key: 'padding',   label: 'Padding',     type: 'range', min: -128, max: 128, step: 1, default: 0, format: (v) => `${v}px`, section: 'Grid' },
  { key: 'offsetX',   label: 'Offset X',    type: 'range', min: -100, max: 100, step: 1, default: 0, format: (v) => `${v}%`, noRandom: true, section: 'Grid' },
  { key: 'offsetY',   label: 'Offset Y',    type: 'range', min: -100, max: 100, step: 1, default: 0, format: (v) => `${v}%`, noRandom: true, section: 'Grid' },
  { key: 'shapeStroke', label: 'Stroke color', type: 'color', default: '#888888', noRandom: true, section: 'Stroke' },
  { key: 'shapeStrokeWidth', label: 'Stroke width', type: 'range', min: 0, max: 32, step: 0.5, default: 0, format: (v) => `${v}px`, noRandom: true, section: 'Stroke' },
  { key: 'stretch',   label: 'Stretch',     type: 'toggle', default: false, section: 'Tile' },
  { key: 'overflow',  label: 'Overflow',    type: 'toggle', default: false, labels: ['Clip', 'Visible'], section: 'Tile' },
  { key: 'scale',     label: 'Tile size',   type: 'range', min: 64, max: 1024, step: 16, default: 256, format: (v) => `${v}px`, section: 'Tile' },
  { key: 'bgOn',      label: 'Tile bg',     type: 'toggle', default: false, section: 'Color' },
  { key: 'bg',        label: 'Tile bg color', type: 'color', default: null, when: (l) => !!l.bgOn, section: 'Color' },
]
