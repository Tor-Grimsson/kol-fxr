/* each control's name in plain words (the spec keeps the boards' own keys); a key not listed reads as its words */
const LABELS = {
  random: 'Random set', randomSpread: 'Variation', source: 'Source', preset: 'Preset', variant: 'Variant', effect: 'Amount',
  shape: 'Shape', size: 'Size', depth: 'Depth', breakUp: 'Break up', pattern: 'Pattern', letter: 'Letter', letterFont: 'Font',
  letterWeight: 'Weight', letterStretch: 'Stretch', letterLean: 'Lean', letterX: 'Left right', letterY: 'Up down', contrast: 'Contrast',
  waveAmp: 'Height', waveLength: 'Length', waveSpeed: 'Speed', waveDir: 'Direction', waveFill: 'Fill', waveInvert: 'Invert',
  waveAmp2: 'Height', waveLength2: 'Length', waveSpeed2: 'Speed', waveDir2: 'Direction', waveOffset: 'Offset', waveFill2: 'Fill',
  waveInvert2: 'Invert', waveSync: 'Same speed', waveHarmonic: 'Speed ratio', waveCombine: 'Combine', waveBand: 'Band', waveTurn: 'Turn',
  levels: 'Steps', invert: 'Invert', density: 'Density', angle: 'Angle', thin: 'Thinnest', thick: 'Thickest', taper: 'Taper',
  dash: 'Dashes', length: 'Line length', overhang: 'Overhang', ends: 'Ends', solid: 'Solid', solidTurn: 'Solid turn', solidGap: 'Solid gap',
  keys: 'Keys', keysFrom: 'Keys from', transition: 'Transition', curve: 'Curve', shift: 'Shift', growFrom: 'Grow from',
  palette: 'Colors', ink: 'Ink', ground: 'Ground', thickPart: 'Thick part', count: 'Lines', weight: 'Line weight', bend: 'Bend',
  softness: 'Softness', swell: 'Swell', wave: 'Wave', wavelength: 'Wavelength', phase: 'Phase', mode: 'Draw', hole: 'Hole',
  spread: 'Angle spread', ratio: 'Spacing ratio', push: 'Push', poles: 'Poles', position: 'Position', strength: 'Strength',
  gather: 'Gather', release: 'Release', fan: 'Fan', path: 'Path', bands: 'Bands', amplitude: 'Height', stretch: 'Stretch',
  drift: 'Drift', stagger: 'Stagger', seed: 'Random set', unit: 'Piece', width: 'Width', twist: 'Twist', inner: 'Inner edge',
  outer: 'Outer edge', rings: 'Rings', gap: 'Gap', count2: 'Pieces', unit2: 'Piece', width2: 'Width', twist2: 'Twist',
  inner2: 'Inner edge', outer2: 'Outer edge', angle2: 'Angle', ring: 'Ring', ringRadius: 'Ring size', ringWeight: 'Ring weight',
  ringCount: 'Ring waves', ringDepth: 'Ring depth', ringColor: 'Ring color', well: 'Depth shape', radius: 'Radius', fade: 'Fade',
  frame: 'Frame', tilt: 'Tilt', turn: 'Turn', x: 'Left right', y: 'Up down',
}
const words = (k) => { const w = k.replace(/([a-z])([A-Z0-9])/g, '$1 $2').toLowerCase(); return w[0].toUpperCase() + w.slice(1) }
export const plainLabel = (name) => LABELS[name] ?? words(name)
