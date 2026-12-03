---
title: Modules
type: reference
status: active
updated: 2026-12-03
verified: 2026-11-29
description: All 59 modules the rack offers, by category, with each one's label, registry key, size and what it does.
tags:
  - project/kol-fxr
  - editor/monitor
aliases:
  - monitor-modules
  - modules
related:
  - "[[INDEX|Monitor]]"
  - "[[01-the-screen|the screen]]"
  - "[[03-signals-and-cables|signals and cables]]"
covers:
  - the 59 entries of MODULE_DEFS
  - the five categories
sources:
  - src/monitor/modules/registry.js
  - src/monitor/modules/utility/eurorack.js
---

# Modules

The rack offers 59 modules. Each one has a width in HP, a height in U, a category, the label printed on the module and a description. This doc reads them out.

| Category | Modules | What the category is for |
|---|---|---|
| Control | 12 | Sources and shapers of control signals: clocks, oscillators, envelopes, a sequencer, logic, a joystick |
| Math | 22 | Processors: mixing, scaling, amplifying, delaying, filtering, and the ones that work on video or on points geometry |
| Generators | 14 | Sources of picture: waveforms, shapes, noise, textures, dither, SVG, Life |
| Display | 8 | Where a signal is seen or recorded |
| Utility | 3 | Patch management, power, a performance readout |

The sizes are the rack's: a module is `hp` wide (1HP is 16 px at 100 percent) and `1U` or `3U` tall. 25 modules are 1U and 34 are 3U; the narrowest are 4HP and the widest is Console at 48HP.

The label is what the module and the left rail show. The key is what a saved patch stores as the module's `type` (see [[04-patches-as-files|patches as files]]). The last column is the first sentence or two of the registry's own description.

### Control (12)

| Module | Key | Size | What it does |
|---|---|---|---|
| Clock | `clock` | 4HP 3U | Master tempo source for the entire patch. BPM knob sweeps from 20 to 300. |
| Clk Div | `clockDiv` | 4HP 3U | Divides an incoming clock signal into 8 separate division outputs. |
| LFO | `lfo` | 6HP 3U | Low frequency oscillator with 4 selectable wave shapes: sine, saw, triangle, and square. |
| Envelope | `envelope` | 6HP 3U | ADSR envelope generator with attack, decay, sustain, and release stages. |
| Sequencer | `sequencer` | 16HP 3U | 32-step sequencer spread across 4 pages (A-D). Buchla-style stepped faders with 10 snap positions per step. |
| Constant | `constant` | 4HP 1U | Outputs a fixed scalar value set by a single knob ranging from 0 to 100. |
| Logic | `logic` | 8HP 1U | Boolean logic processor for two inputs. 6 selectable modes: AND, OR, XOR, NOT, NAND, and NOR. |
| Comparator | `comparator` | 6HP 1U | Compares an input signal against an adjustable threshold. Outputs a gate of 100 when the input exceeds the threshold, 0 otherwise. |
| S&H | `sampleHold` | 6HP 1U | Samples the input signal on each trigger rising edge and holds the captured value until the next trigger. |
| Pen | `pen` | 6HP 3U | Controls the draw style consumed by display modules. Thickness ranges from 0.5 to 10 pixels with dash, gap, and opacity parameters. |
| Joystick | `joystick` | 12HP 1U | Interactive XY touchpad (96x96) with a vertical slider for three-axis manual control. |
| Expr | `expression` | 20HP 1U | Dual expression generator. Each row takes a math expression evaluated per frame as a signal source. |

### Math (22)

| Module | Key | Size | What it does |
|---|---|---|---|
| Mult | `mult` | 8HP 1U | Dual 1-to-4 signal splitter for distributing signals to multiple destinations. |
| Atten | `attenuator` | 26HP 1U | 4-channel attenuverter with cascading signal flow. Each channel has a level knob (0-100%) and a unipolar/bipolar toggle for inversion. |
| VCA | `vca` | 8HP 1U | Dual voltage-controlled amplifier that multiplies an input signal by a CV control value. |
| QVCA | `quadVca` | 16HP 3U | 4-channel polymorphic voltage-controlled amplifier modelled on the Intellijel Quad VCA. |
| Switch | `switch` | 10HP 1U | Dual CV-controlled A/B signal switch. When CV is positive (> 0), output selects input B; otherwise it selects input A. |
| Quantizer | `quantizer` | 4HP 1U | Snaps a continuous signal to discrete evenly-spaced steps. Steps knob selects from 2 to 16 divisions across the 0-100 range. |
| Rutt/Etra | `ruttEtra` | 10HP 3U | Scan processor after the 1972 Rutt/Etra: the Vasulka instrument. |
| Colorize | `colorize` | 8HP 1U | Sandin-style colorizer: maps any scalar onto a color palette gradient. |
| Scale/Ofs | `scaleOfs` | 4HP 1U | Scales and offsets an input signal to map it into a new range. |
| Window | `window` | 8HP 1U | Clips an input signal to a window between lo and hi bounds, re-zeros so the lower bound becomes zero, then applies a DC offset. |
| Ring Mod | `ringMod` | 6HP 1U | Ring modulator that multiplies two input signals together. Depth knob blends between dry input and the modulated result. |
| Waveshaper | `waveshaper` | 6HP 3U | Non-linear waveshaper with 8 distortion modes: exponential, logarithmic, s-curve, clip, fold, wrap, step, and sine. |
| Delay | `delay` | 6HP 3U | Frame-based delay buffer holding up to 256 frames of history. |
| Ghost | `reverb` | 10HP 1U | Multi-tap reverb using 12 prime-spaced delay taps for dense diffusion. |
| Mixer | `mixer` | 6HP 3U | 4-channel scalar mixer that sums weighted inputs to a single output. |
| Maths | `maths` | 20HP 3U | Dual function generator inspired by Make Noise Maths. Each channel has rise and fall envelopes with logarithmic, linear, and exponential curve shapes. |
| Filter | `filter` | 6HP 3U | State variable filter with 4 modes: low-pass, high-pass, band-pass, and notch. |
| Xform | `transform` | 6HP 3U | 3D transform processor for points geometry. Position X/Y, scale (0x to 2x), and rotation on X/Y/Z axes (0-360 degrees). |
| Magneto | `magneto` | 28HP 3U | 4-head video echo / slit-scan / smear processor. Time-based delay buffer (~2s window, FPS-independent). |
| Kaleido | `kaleidoscope` | 10HP 3U | Kaleidoscope mirror for points geometry. Replicates input shapes radially with alternating reflections. |
| S2V | `s2v` | 8HP 1U | Converts scalar signals into visual points geometry. 5 display modes: bar, gauge, plot, meter, and scatter. |
| V2S | `v2s` | 4HP 1U | Converts visual points geometry back into scalar signals. Analyzes the incoming points data and extracts 4 measurements. |

### Generators (14)

| Module | Key | Size | What it does |
|---|---|---|---|
| RGB Osc | `rgb` | 8HP 3U | Per-channel RGB color oscillator with independent control over each channel. |
| Waveform | `waveform` | 6HP 3U | Generates a 64-point waveform as visual geometry. 4 selectable shapes: sine, saw, triangle, and square. |
| Gen 3D | `wireframe` | 8HP 3U | 3D wireframe geometry generator with 7 built-in shapes: cube, tetrahedron, octahedron, icosahedron, sphere, torus, and cylinder. |
| Noise | `noise` | 22HP 1U | Multi-function noise and random signal utility. Provides both pink and white noise outputs simultaneously. |
| Ramp | `ramp` | 6HP 1U | Ramp and triangle waveform generator with 3 selectable shapes: up, down, and triangle. |
| SMX3 | `smx3` | 8HP 3U | 3x3 matrix mixer routing 3 inputs (A/B/C) to 3 outputs (R/G/B) via 9 bipolar knobs. |
| LineGen | `lineGen` | 6HP 3U | 2D geometric pattern generator with 5 modes: line, grid, circle, spiral, and lissajous. |
| Radial | `radialGen` | 12HP 3U | Harmonic radial shape generator with 7 presets: default, circle, triangle, rectangle, star, hexagon, and random. |
| Modulator | `modGen` | 14HP 3U | Breathing concentric circle generator with frequency modulation. |
| Gen Lofi | `generator` | 10HP 3U | Lo-fi texture generator sampling a 16x16 grid. 3 algorithms run simultaneously: gradient (linear/radial/conic), pattern (stripes/dots/checker), and wave (sin/saw/tri/sqr). |
| Gen Hifi | `generator2` | 10HP 3U | Hi-fi texture generator with per-algorithm continuous geometry. |
| Dither | `dither` | 14HP 3U | Dithering engine with 3 layouts (grid/hex/radial) and 6 filters (halftone/flow/crosshatch/CRT/glitch/melt). |
| SVG | `svg` | 10HP 1U | SVG file parser that converts vector paths into points geometry. |
| Life | `life` | 12HP 3U | Cellular automaton simulator with 9 rulesets: Seeds, Diamoeba, Day and Night, Maze, Life, HighLife, Morley, Anneal, and Replicator. |

### Display (8)

| Module | Key | Size | What it does |
|---|---|---|---|
| Scope | `scope` | 16HP 1U | 2-channel oscilloscope for monitoring signals. Split or overlay display modes for comparing two inputs. |
| Scope+ | `oscilloscope` | 28HP 3U | Expression-driven oscilloscope. Owns its signal source so it can sample forward in time and render the future curve before the playhead reaches it. |
| Monitor | `monitor` | 12HP 3U | 2-channel signal display with a larger canvas than scope. Split or overlay modes for dual-input comparison. |
| Raster | `raster` | 12HP 3U | Last-stop pixel display. Renders the input signal to pixels and applies raster-domain effects: video feedback, smear, blur, slitscan, ordered dither, and ascii. |
| Slit-Echo | `slitEcho` | 24HP 3U | Analog TV emulator: the raster descendant of Magneto. Broadcast repeater chain with per-generation softening, vidicon persistence trails with howl-around spin, slitscan time displacement over a 48-frame ring, and an analog hacking layer: scanline skew, Paik wobbulator wave, vertical roll, chroma split, VHS dropout/tracking, CRT scanline dress, and trigger-kicked sync tear. |
| Output | `output` | 16HP 3U | 4-layer compositing display as the final render destination. Inputs a, b, c, and d are layered with background brightness controlled by knob and CV. |
| Console | `console` | 48HP 3U | 4-channel mixer with integrated display canvas. Per-channel level fader, send 1/2 knobs, and mute toggle for each input. |
| Recorder | `recorder` | 20HP 3U | Video export module with realtime and offline rendering modes. |

### Utility (3)

| Module | Key | Size | What it does |
|---|---|---|---|
| Patch | `patch` | 6HP 1U | Preset manager with dropdown selector for organizing patches. |
| Power | `power` | 4HP 1U | Master power rocker switch with an animated toggle indicator. |
| Perf | `perf` | 4HP 1U | Real-time performance monitor displaying frame time in milliseconds, FPS counter, and active module count. |

## What a module has

Every module is drawn on one frame: a header with its name, knobs, faders, toggles and jacks. Jacks are where cables go ([[03-signals-and-cables|signals and cables]]). A module can be turned on or off on its own, and `M` or the Power module turns the whole case off. A module's knob values, switch positions and sequencer steps are its state, and the patch keeps the state that differs from the default.

## Build notes

### Detail moved from the text

- The modules are one table in the code, `MODULE_DEFS` in `src/monitor/modules/registry.js`: each entry has a component, a width in HP, a height in U, a category, a label and a description.

### Code map

| File | What it holds |
|---|---|
| `src/monitor/modules/registry.js` | `MODULE_DEFS` (59 entries), `CATEGORIES` (5), `getModulesByCategory` |
| `src/monitor/modules/control/` | The 12 control modules |
| `src/monitor/modules/math/` | The 22 math modules |
| `src/monitor/modules/generators/` | The 14 generator modules |
| `src/monitor/modules/display/` | The 8 display modules, `drawSignal.js`, `recordLive.js`, `recordOffline.js` |
| `src/monitor/modules/utility/` | Patch, Power and Perf, and the rack hardware: `Case.jsx`, `Module.jsx`, `ModuleFrame.jsx`, `JackSocket.jsx`, `PatchCableOverlay.jsx`, `eurorack.js` |
| `src/monitor/modules/parametric/` | The controls modules are built from: `Knob.jsx`, `Fader.jsx`, `Toggle.jsx`, `LED.jsx` and others |
