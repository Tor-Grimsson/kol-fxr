# Plan 56 W3: the parked work, file by file

**Made:** 2026-11-27, for plan 56 W3's first phase. OLD is `_tmp/2026-11-27-local-editor/src/` (fxr's own editor this morning), NEW is `src/` (kol-ds-ui design-editor 0.49.1, kolbox in `src/editor/kolbox/`). Paths below are relative to `src/`.

172 files are listed: 11 that exist only in OLD and 161 that differ. **7 bring back, 39 kolbox has it, 126 drop.** Almost every diff runs the same way: NEW is ahead (the `loops/lib` helpers moved to `editor/lib/`, `Icon` became `IconLoader`, `SegmentedToggle` became `ButtonGroup`, the Right Grotesk cut system became the Inter and Malromur variable fonts, plus frames, the layer model and Line Swell), and OLD holds nothing extra. fxr's own work that NEW lacks is one feature, plan 54: Generate in Labs (a Generate group in the Labs nav, Style and Preset dropdowns over the style's simplified rows, Randomize and Reset) and Generate in the Randomiser (a Generate card on the generator list, the dice landing on a random style and preset, and the Preset, Style, Randomize all and Reset buttons). The kolbox Labs and Randomiser screens are kolbox's own chrome, so that work comes back as one shared glue file (`editor/generate/labsGenerate.js`, ported whole) plus about 120 lines spread over `editor/labs/catalog.js`, `kolbox/labs/Generative.jsx`, `kolbox/randomiser/Screens.jsx`, `kolbox/pages/Randomiser.jsx` and `kolbox/randomiser/RailRandomiser.jsx`. The rest of plans 52 to 54 (the Generate, Repeat and Type windows, Expand, a letter or a layer as the mask, a photo as the field) is already in NEW through kol-ds-ui's W7 port: `editor/generate/windows.js`, `ModalSettings.jsx`, `tool.jsx` and `kolbox/editor/generate/GeneratorWindow.jsx`, opened from the kolbox menu bar's Generate…, Repeat… and Paratype letter…, with Generate also available as an effect row on a layer. In this table, "drop" means OLD holds only older paths, names or code that NEW has since replaced, so there is nothing to carry over.

## Files only in OLD

| file | mark | why (≤1 sentence) |
|---|---|---|
| editor/color/ColorModesWindow.jsx | kolbox has it | Renamed to `editor/color/ModalColorModes.jsx`, same body on `ModalShell`; kolbox draws it as `kolbox/editor/windows/WindowColorModes.jsx`. |
| editor/generate/GenerateWindow.jsx | kolbox has it | `kolbox/editor/generate/GeneratorWindow.jsx` over `editor/generate/windows.js` has style and preset, every section, the linked layer and photo pickers, Letter (open-type) and Expand. |
| editor/generate/labsGenerate.js | bring back | The plan 54 glue (generatePatch, labsSchema, rollGenerate with the must-draw re-roll and hold keys, randomGenerate) that nothing in NEW has; 70 lines, ports as-is since every import exists in NEW. |
| editor/generate/RepeatWindow.jsx | kolbox has it | The Repeat window (radial, grid, mirror) is the `repeat` window in `editor/generate/windows.js`, drawn by GeneratorWindow. |
| editor/generate/ToolWindow.jsx | kolbox has it | The floating window plan 54 W3.1 meant to retire; NEW's ModalSettings and kolbox's GeneratorWindow replace it. |
| editor/generate/TypeWindow.jsx | kolbox has it | The Paratype letter window is the `type` window in `editor/generate/windows.js` (kolbox menu: Paratype letter…). |
| editor/shell/LayerEffectsWindow.jsx | kolbox has it | Renamed to `editor/shell/ModalLayerEffects.jsx`; kolbox draws `kolbox/editor/windows/WindowLayerEffects.jsx`. |
| loops/lib/sandbox.js | kolbox has it | Moved byte-identical to `editor/lib/sandbox.js`. |
| loops/lib/themes.js | kolbox has it | Moved byte-identical to `editor/lib/themes.js`. |
| loops/lib/util.js | kolbox has it | Moved byte-identical to `editor/lib/util.js`. |
| loops/lib/viewport.js | kolbox has it | Moved byte-identical to `editor/lib/viewport.js`. |

## Files that differ

### Root

| file | mark | why (≤1 sentence) |
|---|---|---|
| core.jsx | drop | NEW only adds exports (TimelineRail, variant, appSettings); OLD has nothing extra. |
| index.jsx | drop | NEW adds the kolbox `DesignEditor variant`; OLD is the bare re-export. |
| index.lib.css | drop | NEW adds the canvas accent tokens and a workspace `@source`; OLD has nothing extra. |

### data

| file | mark | why (≤1 sentence) |
|---|---|---|
| data/typography-cuts.js | kolbox has it | OLD's Right Grotesk WEIGHTS and familyFor gave way to the variable-font families in `editor/modes/type/families.js`. |

### editor

| file | mark | why (≤1 sentence) |
|---|---|---|
| editor/Compose.jsx | kolbox has it | OLD mounts the Generate, Type and Repeat windows; NEW mounts ModalLayerEffects and the generator windows come through the generators pack (`GeneratorWindows`). |
| editor/Editor.jsx | drop | Renames only (ModalColorModes, MODE_ICONS from mode.js), plus NEW's children and modalVariant props. |
| editor/mode.js | drop | NEW holds MODE_ICONS, which OLD kept in labs/catalog.js. |

### editor/color

| file | mark | why (≤1 sentence) |
|---|---|---|
| editor/color/cssVar.js | drop | NEW adds cssColorHex; OLD has nothing extra. |
| editor/color/PaintPopover.jsx | drop | Icon becomes IconLoader and NEW adds the bare swatch. |
| editor/color/palette.check.mjs | drop | Themes import path only. |
| editor/color/palette.js | drop | Themes import path only. |
| editor/color/PaletteBody.jsx | drop | IconLoader and the pack seam for loopById; nothing fxr-only. |
| editor/color/StrokePanel.jsx | drop | SegmentedToggle becomes ButtonGroup. |
| editor/color/useColorTarget.js | drop | NEW also clears the fill or stroke style on a direct edit; OLD is the older line. |

### editor/components

| file | mark | why (≤1 sentence) |
|---|---|---|
| editor/components/PanelHeader.jsx | drop | Icon becomes IconLoader. |

### editor/compose

| file | mark | why (≤1 sentence) |
|---|---|---|
| editor/compose/AlignmentPanel.jsx | drop | IconLoader and ButtonGroup. |
| editor/compose/AssetsBody.jsx | drop | One icon name. |
| editor/compose/boolean-ops.js | drop | NEW exports two helpers; same code. |
| editor/compose/build.js | kolbox has it | Generate and Repeat export the same way through the pack's generateBody, and NEW adds frames, stroke rings and the layer model. |
| editor/compose/CanvasArea.jsx | kolbox has it | Double-click on a generate or repeat layer opens its settings through `editLayer` in NEW; the rest of the diff is NEW's frames and layer model. |
| editor/compose/InspectorRail.jsx | drop | Icon becomes IconLoader. |
| editor/compose/labels.js | drop | NEW adds the Frame label. |
| editor/compose/LayerRenderer.jsx | kolbox has it | GenerateLayer renders through the pack in NEW, and OLD's Right Grotesk text paths became the variable-font ones. |
| editor/compose/LayerStack.jsx | drop | IconLoader and NEW's canvas rename. |
| editor/compose/LayerStackView.jsx | drop | NEW adds renaming the canvas row; OLD is the fixed label. |
| editor/compose/masks.js | drop | NEW adds frames as masks. |
| editor/compose/paintFill.js | drop | NEW adds the hidden fill row. |
| editor/compose/savedMark.js | drop | NEW tracks styles and canvas position too. |
| editor/compose/SoftformsHandleOverlay.jsx | drop | Util import path only. |
| editor/compose/state.jsx | kolbox has it | The generate layer's default and marks come from the generators pack in NEW, and NEW adds frames, styles and the layer model on top. |
| editor/compose/useComposeFile.js | drop | NEW's export is frame-aware; OLD is the older single-stage export. |
| editor/compose/vectorEffects.js | drop | modeOffset now comes from `compose/distressModes.js`. |

### editor/compose/inspectors

| file | mark | why (≤1 sentence) |
|---|---|---|
| editor/compose/inspectors/EffectsPanel.jsx | drop | Controls imports, ButtonGroup and LabeledControl horizontal. |
| editor/compose/inspectors/KineticPanel.jsx | drop | IconLoader, ButtonGroup and the themes path. |
| editor/compose/inspectors/LayerInspector.jsx | drop | NEW moves the rotation commit into `commitRotation` and keeps the constrain lock; the rest is icons and ButtonGroup. |
| editor/compose/inspectors/LoopFields.jsx | drop | Imports and renames; NEW also applies themeId after the theme params. |
| editor/compose/inspectors/LoopPicker.jsx | drop | Button import path only. |
| editor/compose/inspectors/ParametersPanel.jsx | kolbox has it | Generate settings and Expand open through `editLayer` in NEW, and Repeat layers get them too. |
| editor/compose/inspectors/ProfileEditor.jsx | drop | Util import path only. |
| editor/compose/inspectors/SoftformsLayers.jsx | drop | Util import path only. |
| editor/compose/inspectors/TextPanel.jsx | kolbox has it | OLD's Right Grotesk style matrix and random width or weight locks became a weight slider on the variable-font axis. |
| editor/compose/inspectors/TreePicker.jsx | drop | Controls import path only. |

### editor/generate

| file | mark | why (≤1 sentence) |
|---|---|---|
| editor/generate/generateCore.js | kolbox has it | Same renderer; NEW adds Fit, Fill and Actual size (`genFit`). |
| editor/generate/RepeatLayer.jsx | drop | NEW also reads a Repeat effect row's source. |
| editor/generate/rings.js | kolbox has it | The letter mask loads an outline family at a weight instead of a Right Grotesk cut. |
| editor/generate/useGenerateFont.js | kolbox has it | The ASCII font loads by family and weight instead of the `rg-` cut keys. |
| editor/generate/useGenerateImage.js | drop | NEW also reads an image fill as the photo. |

### editor/labs

| file | mark | why (≤1 sentence) |
|---|---|---|
| editor/labs/catalog.js | bring back | The Generate group under Generative (one page per style, each landing on its first preset through generatePatch), which kolbox Labs reads through `buildLabsCatalog`; about 15 lines. |
| editor/labs/LabsCatalogCard.jsx | drop | SPREAD import path only. |
| editor/labs/LabsParams.jsx | bring back | GenerateSurface (Style and Preset dropdowns, the style's simplified rows, Randomize, Reset, R and Shift+R) has no kolbox counterpart; about 35 lines into `kolbox/labs/Generative.jsx`, not into this legacy file. |
| editor/labs/LabsSourcePicker.jsx | drop | ButtonGroup and SPREAD path. |
| editor/labs/LabsView.jsx | drop | NEW moves the boot into the shared `useLabsBoot`; same code. |
| editor/labs/ModelSource.jsx | drop | Controls import path only. |
| editor/labs/sheetLabels.js | drop | NEW drops the middot title for a title plus a kind. |

### editor/lib

| file | mark | why (≤1 sentence) |
|---|---|---|
| editor/lib/appSettings.js | drop | NEW adds the style setting. |
| editor/lib/clipStore.js | drop | NEW also stores an image fill's blob. |

### editor/library

| file | mark | why (≤1 sentence) |
|---|---|---|
| editor/library/FilesDialog.jsx | drop | NEW wraps it in ModalShell and adds tooltips. |
| editor/library/filesDialogStore.js | drop | OLD matches kol-ds-ui's copy; the diff is your own edit today. |
| editor/library/LibraryProvider.jsx | drop | OLD lacks kol-ds-ui's frame and pages fields, and the rest of the diff is your own edit today. |
| editor/library/MediaPickerDialog.jsx | drop | NEW wraps it in ModalShell. |
| editor/library/mergeRemote.check.mjs | drop | OLD matches kol-ds-ui's copy; the diff is your own edit today. |
| editor/library/mergeRemote.js | drop | OLD matches kol-ds-ui's copy; the diff is your own edit today. |
| editor/library/shipped.js | drop | NEW reads the registry and kinetic presets through the pack seam. |

### editor/mobile

| file | mark | why (≤1 sentence) |
|---|---|---|
| editor/mobile/CategoryScreen.jsx | bring back | The Generate card on the Randomiser's generator list; 4 lines into `kolbox/randomiser/Screens.jsx` CategoryScreen. |
| editor/mobile/device.js | drop | NEW holds SPREAD here. |
| editor/mobile/EffectScreen.jsx | drop | SPREAD import path only. |
| editor/mobile/MobileOverlay.jsx | bring back | The Randomiser's Generate tab (Preset, Style, Randomize all, Reset, R and Shift+R on a generate layer); about 30 lines into `kolbox/randomiser/RailRandomiser.jsx`. |
| editor/mobile/MobileView.jsx | bring back | The dice for Generate (randomGenerate on pick, and swapping between a loop and a generate layer); about 15 lines into `kolbox/pages/Randomiser.jsx`. |

### editor/modes/type

| file | mark | why (≤1 sentence) |
|---|---|---|
| editor/modes/type/axisRandom.js | kolbox has it | The per-letter random cut pool became a random weight on the variable axis. |
| editor/modes/type/buildTypeSvg.js | kolbox has it | Same build over one variable file at two weights. |
| editor/modes/type/curveMath.js | drop | Util import path only. |
| editor/modes/type/cuts.js | kolbox has it | The width cuts and cssFor gave way to the variable-font families. |
| editor/modes/type/families.js | kolbox has it | The Right Grotesk cut matrix became the Inter and Malromur outline families; JetBrains and Google stay. |
| editor/modes/type/fontLoader.js | kolbox has it | The Right Grotesk TTF loader became the variable-font loader with the opentype fixes. |
| editor/modes/type/morph.js | drop | NEW shares fontLoader's loadFontFile. |
| editor/modes/type/MorphedText.jsx | kolbox has it | It now morphs between two weights of one variable font instead of between two cuts. |
| editor/modes/type/state.jsx | kolbox has it | Family and weight replace width, width2 and the random locks. |
| editor/modes/type/textOutline.js | kolbox has it | Same outline export on the variable families, plus NEW's paragraph settings. |

### editor/morph

| file | mark | why (≤1 sentence) |
|---|---|---|
| editor/morph/MorphTab.jsx | drop | ButtonGroup and controls imports. |
| editor/morph/shape.js | drop | Util import path only. |

### editor/params

| file | mark | why (≤1 sentence) |
|---|---|---|
| editor/params/AudioInputRow.jsx | drop | ButtonGroup. |
| editor/params/AutoControls.jsx | drop | Controls imports, ButtonGroup and LabeledControl horizontal. |
| editor/params/expr.js | drop | Sandbox import path only. |
| editor/params/InputRows.jsx | drop | Controls import path only. |
| editor/params/ModulationEditor.jsx | drop | ButtonGroup. |
| editor/params/motionPresets.js | drop | Comment path only. |
| editor/params/QuickMotion.jsx | drop | Controls import path only. |
| editor/params/RollScopesDialog.jsx | drop | NEW wraps it in ModalShell. |
| editor/params/schemas.check.mjs | drop | Viewport import path only. |
| editor/params/schemas/text.js | kolbox has it | Cut and weight selects became a weight range on the variable axis. |
| editor/params/TimelineDock.jsx | kolbox has it | OLD's 461-line dock was carried whole into `editor/params/Timeline.jsx`; this file now re-exports it. |
| editor/params/TransportBar.jsx | drop | IconLoader solid and outline, ButtonGroup. |

### editor/shell

| file | mark | why (≤1 sentence) |
|---|---|---|
| editor/shell/CanvasView.jsx | drop | NEW adds frame offset, pinch zoom and the quiet edge line; OLD has nothing extra. |
| editor/shell/LiveFilterRows.jsx | drop | Icon becomes IconLoader. |
| editor/shell/MenuTop.jsx | kolbox has it | Tools, Generate and Repeat live in `kolbox/editor/MenuBar.jsx` (Generate…, Repeat…, Paratype letter…), and applying to a selected layer is NEW's Generate effect row (`compose/layerModel.js`). |
| editor/shell/panels/EditorFooter.jsx | drop | NEW folds the export buttons into one ButtonSplit and adds `part`. |
| editor/shell/panels/tabs.jsx | drop | Comment rename only. |
| editor/shell/panels/ToolStrip.jsx | drop | One icon name. |
| editor/shell/zoomStore.js | drop | NEW adds the settled zoom. |

### editor/state

| file | mark | why (≤1 sentence) |
|---|---|---|
| editor/state/keymap.js | drop | NEW moved to Figma's keys (lock and hide on Cmd+Shift, F frame, L line, H hand). |
| editor/state/tools.jsx | drop | NEW adds the frame and kinetic tools and the Orbit guard. |

### filters

| file | mark | why (≤1 sentence) |
|---|---|---|
| filters/fxBitmap.js | drop | Util import path only. |

### generate

| file | mark | why (≤1 sentence) |
|---|---|---|
| generate/field.js | kolbox has it | The letter mask's Cut and Weight selects became Font (Inter or Malromur) and a weight range. |
| generate/index.js | drop | NEW adds Fit and Line Swell and leaves Ground unset; OLD's black default ground is the only difference. |
| generate/letter.check.mjs | bring back | NEW reads `scripts/fixtures/PPRightGrotesk-Black.ttf`, which fxr does not have, while OLD's `public/fonts/right-grotesk-ttf/` path exists; a one-line path fix so the check runs here. |
| generate/presets.js | kolbox has it | The same presets with font and letter keys moved to the variable families (the black ground left as in index.js). |
| generate/styles/ascii.js | kolbox has it | The Right Grotesk fonts became Inter and Malromur with a weight; old `rg-` keys still read. |

### kinetic

| file | mark | why (≤1 sentence) |
|---|---|---|
| kinetic/animations.js | drop | Util import path only. |
| kinetic/fonts.js | kolbox has it | Rot, Malromur and Gullhamrar are still there, with Inter added and the outline families registered through families.js. |
| kinetic/KineticType.js | drop | NEW adds italic files and the slant axis. |
| kinetic/knobs.js | drop | Label wording, and NEW reads the font key through fontByKey. |

### loops

| file | mark | why (≤1 sentence) |
|---|---|---|
| loops/contract.js | drop | Viewport import path only. |
| loops/distress/engine.js | kolbox has it | modeOffset and MODE_OPTIONS moved to `editor/compose/distressModes.js`. |
| loops/field/camera.js | drop | Util import path only. |
| loops/field/fieldGL.js | drop | Util import path only. |
| loops/field/halftone.js | drop | Util import path only. |
| loops/flow/asciiField.js | drop | Util import path only. |
| loops/flow/chargeLines.js | drop | Util import path only. |
| loops/flow/fieldCore.js | drop | Util import path only. |
| loops/flow/glyphVortex.js | drop | Util import path only. |
| loops/flow/letterGap.js | drop | Util import path only. |
| loops/flow/obstacleFlow.js | drop | Util import path only. |
| loops/flow/voronoiPulse.js | drop | Util import path only. |
| loops/gl/host.js | drop | Themes import path only. |
| loops/gl/primitiveKeyframes.js | drop | Util import path only. |
| loops/math/mathfn.js | drop | Sandbox import path only. |
| loops/math/presets.js | drop | NEW adds the relief loop and its presets. |
| loops/modulator/rings.js | drop | Util import path only. |
| loops/optic/halftone.js | drop | Util import path only. |
| loops/optic/moire.js | drop | Util import path only. |
| loops/paratype/math.js | drop | Util import path only. |
| loops/pattern/fields/organicField.js | drop | Util import path only. |
| loops/pattern/fields/stripeField.js | drop | Util import path only. |
| loops/pattern/fields/tartanField.js | drop | Util import path only. |
| loops/pattern/glyphTile.js | kolbox has it | The glyph tile draws in an outline family instead of a Right Grotesk cut. |
| loops/pattern/patternLoop.js | kolbox has it | The glyph tile's Font and Weight moved to the families; old tiles read as Inter. |
| loops/pattern/shapes.js | drop | Comment only. |
| loops/penrose/host.js | drop | It reads TG_FACES and the new themes path. |
| loops/registry.js | drop | NEW adds the Line Swell loops and the still-loop guard. |
| loops/scanline/engine.js | drop | Util import path only. |
| loops/shape/arcSweep.js | drop | Util import path only. |
| loops/shape/barsWave.js | drop | Util import path only. |
| loops/shape/blob.js | drop | Util import path only. |
| loops/shape/checkerPulse.js | drop | Util import path only. |
| loops/shape/concentricArcs.js | drop | Util import path only. |
| loops/shape/gridRotor.js | drop | Util import path only. |
| loops/shape/lissajous.js | drop | Util import path only. |
| loops/shape/morphCircle.js | drop | Util import path only. |
| loops/shape/orbitDots.js | drop | Util import path only. |
| loops/shape/presets.js | drop | NEW adds cube lattice, the signal set, dot warp and record tape. |
| loops/shape/radialBars.js | drop | Util import path only. |
| loops/shape/ringPulse.js | drop | Util import path only. |
| loops/shape/rose.js | drop | Util import path only. |
| loops/shape/spiral.js | drop | Util import path only. |
| loops/shape/squareToCircle.js | drop | Util import path only. |
| loops/shape/starMorph.js | drop | Util import path only. |
| loops/shape/waveGrid.js | drop | Util import path only. |
| loops/taxonomy.js | drop | NEW adds the Line Swell group. |
| loops/theme.js | drop | Themes import path only. |

### packs

| file | mark | why (≤1 sentence) |
|---|---|---|
| packs/generators.js | drop | NEW adds the generate layer type, RailSettings and GeneratorWindows to the pack; OLD has nothing extra. |

### settings

| file | mark | why (≤1 sentence) |
|---|---|---|
| settings/AppSettings.jsx | drop | NEW adds the Style row. |
