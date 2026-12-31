---
title: Finish
type: reference
status: active
updated: 2026-12-31
verified: 2026-12-31
description: The Finish section of a simulation's rail, the five things the eye sees that have a setting there (smoothing, glow, gradient, grain, colour steps), which of the 54 simulations and Physarum draws which, and the settings a piece leaves out because they would do nothing.
tags:
  - project/kol-fxr
  - domain/generative
  - editor/loops
aliases:
  - finish
  - finish-section
related:
  - "[[01-loops-and-families|Loops and families]]"
  - "[[02-engines-and-schema|Engines and schema]]"
  - "[[07-labs|Labs]]"
  - "[[INDEX|Generative]]"
sources:
  - src/loops/penrose/palette.js
  - src/loops/penrose/crisp.js
  - src/loops/penrose/host.js
  - src/loops/penrose/round2/presets-rest.js
  - src/loops/gl/catalog.js
  - src/loops/gl/PhysarumEngine.js
  - src/loops/penrose/finish.check.mjs
covers:
  - the Finish settings and their start values
  - which simulation draws which of the five
  - the host settings a simulation leaves out
---

# Finish

Finish is the section of a simulation's rail that holds what the eye sees in its drawing, after the piece's own settings and its colours. A setting is there only on a piece that draws the thing. Each starts at the value that draws what the piece drew before it had the setting, so a file saved before opens the same.

| Setting | Key | Range | Starts | What it does |
|---|---|---|---|---|
| Smoothing | `smoothing` | 0 to 1 | 1 | How the piece's small grid is brought up to the layer's pixels. 1 is the curve through the cells, 0 is the cells themselves, hard |
| Glow | `glowAmount` | 0 to 2 | 1 | How strong the piece's own halo is. 0 switches it off |
| Gradient | `tonePaint` | stops | the piece's own colours | The colours a piece runs a value through, as stops in the Editor's picker. The minus brings the piece's own back |
| Grain | `grainAmount` | 0 to 2 | 1 | How strong the piece's own noise is |
| Steps | `colourSteps` | 2 to 12 | the piece's own | How many flat tones a ramp is cut into |
| Resolution | `resolution` | 480 to 1920 | 960 | The size the simulation is worked out at. Left out where it changes nothing, below |
| Downsample | `downsample` | 1 to 12 | 1 | The finished picture through a canvas that many times smaller, with hard pixels |

Three settings a piece already had sit in Finish under their own names: Orbit trap's "trap sharpness" (how tight its glow is), Quasicrystal waves' "color bands" (its steps), and Physarum's Diffusion and Gain.

## Which piece draws what

The 54 simulations of the dev list and Physarum. Totals: Smoothing 16, Glow 4, Gradient 15, Grain 1, Steps 2.

| Piece | Smoothing | Glow | Gradient | Grain | Steps | What it is in this piece |
|---|---|---|---|---|---|---|
| Asymptotic Lenia | yes | no | yes | no | no | the field under the height lines; the lines and wash run dim, ink, warm by height |
| Flow Lenia | no | no | no | no | no |  |
| Glaberish | yes | no | no | no | no | the living and their residue; the residue is a halftone, which is dots and not grain |
| Open L-system oracle | no | no | no | no | no |  |
| Stochastic specimens | no | no | no | no | no |  |
| Signal wave | no | no | no | no | no |  |
| NoiseNCA | yes | no | no | no | no | the marbling's two fields |
| Steerable NCA | no | no | no | no | no |  |
| Isotropic NCA | yes | no | no | no | no | the cells' field |
| Oregonator BZ reaction | yes | no | yes | no | no | the front and its wake; the wake runs ground, dim, warm as it cools |
| Lengyel-Epstein | yes | no | no | no | no | the spots' field |
| Anisotropic Schnakenberg | yes | no | yes | no | no | the ridges; the relief runs ground, dim, warm, ink by how it is lit |
| Sandpile identity | no | no | no | no | no |  |
| OFC earthquake | no | no | no | no | no |  |
| Manna sandpile | no | no | no | no | no |  |
| Rössler fold | no | no | no | no | no |  |
| Standard map | no | no | no | no | no |  |
| Sprott-Linz threads | no | no | no | no | no |  |
| Lattice Boltzmann wake | yes | no | yes | no | no | the spin of the water, each way a colour, stronger where it spins faster; only with "show vorticity" on |
| Vortex particles | no | no | no | no | no |  |
| Shallow water resonance | no | no | no | no | no |  |
| Tidal disruption | no | no | no | no | no |  |
| Jeans collapse | yes | yes | no | no | no | the gas haze, and the halo round a star |
| Roche lobes | no | no | no | no | no |  |
| Slime mould memory | yes | no | yes | no | yes | the long memory as strata, ground to dim; Steps is how many strata |
| Ginzburg-Landau vortices | yes | no | yes | no | no | the two parts of the wave; the colour comes up from the ground with the wave's strength, dark in a spiral's core |
| Halftone spirals | no | no | no | no | no |  |
| Ripple tank | yes | no | no | no | no | the wave's field |
| Willmore agate | no | no | no | no | no |  |
| Tangent-angle strands | no | no | no | no | no |  |
| Vortex sheet roll-up | no | no | no | no | no |  |
| Power diagram | no | no | no | no | no |  |
| Travelling density | no | no | no | no | no |  |
| Hyperbolic {p,q} tiling | no | no | yes | no | no | each triangle is shaded from its edge to its middle |
| Schottky pearls | no | no | yes | no | no | a pearl runs from a light at its upper left to the ground at its rim |
| Ford circles | no | no | no | no | no |  |
| Truchet arcs | no | no | no | no | no |  |
| Quasicrystal waves | no | no | yes | no | yes | the bands are cut from the five colours' ramp; Steps is the piece's own "color bands" |
| Kolam | no | no | no | no | no |  |
| Active nematics | no | no | no | no | no |  |
| Chiral swimmers | no | no | no | no | no |  |
| Orbit trap | no | yes | yes | no | no | the halo round the trap, with "trap sharpness" as how tight it is; the whole runs through the five colours' ramp |
| Kaleidoscopic IFS | no | yes | no | no | no | a pane is lit along its lines and falls off away from them |
| Bifurcation tree | yes | no | yes | yes | no | the orbits' density, dim, warm, ink; the speckle is each frame's fresh throw of points |
| Small-world rewiring | no | no | no | no | no |  |
| Random graph giant | no | no | no | no | no |  |
| Explosive percolation | no | no | no | no | no |  |
| Node graph | no | no | no | no | no |  |
| Lissajous knot | no | no | yes | no | no | the rope runs dim to accent from far to near |
| Bessel drumhead | no | no | no | no | no |  |
| Detuned Lissajous | no | no | no | no | no |  |
| Invasion percolation | no | no | no | no | no |  |
| Gaussian free field | yes | no | yes | no | no | the field; land and sea get stronger the farther from the shore |
| First-passage percolation | yes | no | yes | no | no | the arrival time; each ring fills up toward its rim |
| Physarum | yes | yes | yes | no | no | Diffusion is its smoothing; Gain is its gradient's strength, ground to accent to ink; Glow is how much accent a thin trail takes |

The seven simulations out of the pickers ([[01-loops-and-families|Loops and families]]) are not in the table and have none of the settings.

### How a yes was decided

- Smoothing is the shared painter's (`crisp.js`): a piece that hands it a field has it, and a piece it paints from a formula alone (Orbit trap, Kaleidoscopic IFS, Hyperbolic {p,q} tiling, Quasicrystal waves) has no field to smooth. Gaussian free field also relaxes its own field before it is painted; that setting is the piece's, and reads "field smoothing".
- Glow is a halo the piece draws on purpose. A trail that fades, or a front with a soft rim, is not one.
- Gradient is a value run through a fixed ramp between colours. A piece that picks one of a few flat inks from a table (Rössler fold's four depths, Manna sandpile's eight heats, Chiral swimmers' trail, the Voronoi pieces' levels) has no ramp and no Steps: its inks are its colours, in the Color section.
- Grain is noise in the drawing. A halftone (Glaberish, Flow Lenia, Halftone spirals) is dots of a set size. A setting named noise in a piece's own list (Active nematics, Chiral swimmers) is the simulation's, not the picture's.
- Steps is a ramp cut into a count of flat tones. Height lines and level lines (Asymptotic Lenia, Gaussian free field, Roche lobes) are lines, with their own count.
- Lissajous knot fell into a few shades when he reviewed it. Its rope is one smooth tube now (plan 120 4.2), so it has a Gradient and no Steps.

## Settings a piece leaves out

A control is shown only when it acts. The host gives every simulation Seed and Resolution; a piece that never reads one names it in `skip` on its proto and it is left out of the rail. The key stays legal, so a file that has it opens as it did.

| Setting | Left out on | Why |
|---|---|---|
| Seed | Lattice Boltzmann wake, Hyperbolic {p,q} tiling, Ford circles, Quasicrystal waves, Orbit trap, Kaleidoscopic IFS, Detuned Lissajous, Hopf fibration, Clifford torus 4D | no chance in the piece (Lattice Boltzmann wake uses it only to place a post that fell outside a Shape) |
| Resolution | Asymptotic Lenia, Steerable NCA, Isotropic NCA, Lengyel-Epstein, Sandpile identity, OFC earthquake, Manna sandpile, Lattice Boltzmann wake, Shallow water resonance, Ginzburg-Landau vortices, Halftone spirals, Kolam, Explosive percolation, Gaussian free field, First-passage percolation | the piece has a grid setting of its own, and scales it to whatever size the host bakes |
| Resolution | Rössler fold, Sprott-Linz threads, Tangent-angle strands, Vortex sheet roll-up, Lissajous knot, Detuned Lissajous, Aizawa trail, Thomas cyclic, Hopf fibration | a curve or surface drawn at the layer's own size |
| Resolution | Hyperbolic {p,q} tiling, Ford circles, Orbit trap, Kaleidoscopic IFS | worked out for every pixel from a formula |

Two settings were made to act, and one of a piece's own was left out:

| Setting | Piece | What changed |
|---|---|---|
| Resolution | Roche lobes | its level lines are cut on a grid of 104 cells at 960, finer or coarser with Resolution |
| starting gap | Sprott-Linz threads | the ties of the twins at the start follow it, and moving it starts the piece over. Before, it was read only once the threads had run 900 steps |
| reflections | Hyperbolic {p,q} tiling | left out: the fold stops by itself once a triangle is under a pixel, long before the fewest the setting allowed, so every value drew the same |

A colour is listed only when the running piece has drawn it (`penrose/roles.js`), so a role a piece never asks for is not in its Color section.

Six pieces had a setting of their own labelled "speed" beside the host's Speed, and two one labelled "spin" beside the Frame's Spin. Each now says what it is; the keys are as they were.

| Piece | Was | Is |
|---|---|---|
| Asymptotic Lenia, Glaberish | speed | rule rate |
| Oregonator BZ reaction, Lengyel-Epstein, Anisotropic Schnakenberg | speed | reaction rate |
| Flow field | speed | flow speed |
| Node graph | spin | spoke spin |
| Lissajous knot | spin | knot spin |

## How the Gradient works

| Point | How it is |
|---|---|
| Stored | under `tonePaint`, a paint in the Editor's own form (`src/editor/compose/gradient.js`). None is the piece's own colours |
| The stops it opens on | the piece's own colours, from its `start` in `GRADIENT(start, covers)`, in the layer's colours. The first change stores them |
| No kinds | the colours follow a value and not a place, so the row has the stops alone. KOL's picker draws its kind menu even so, and `kolbox.css` hides it here |
| Colour rows | a role the gradient stands in for leaves the Color section while it is set (`covers`) |
| Droste, Apollonius diagram | outside the 54, with the Gradient alone: Droste's hues go round the spiral (a gradient whose ends differ runs there and back), Apollonius gives each source its place on it. They open on the pieces' own hues |
| Schottky pearls | the gradient takes the place of the light and the ground each pearl shades to; the four colours stay the pearls' own |
| The two numbers before it | `gradient` and `gradientMid` are out of the rail; a file that has them draws as it did |

A gradient on one of the piece's colours is another thing: it lies over the frame ([[02-engines-and-schema|Engines and schema]]).

## How it is checked

`node src/loops/penrose/finish.check.mjs` reads the registry and the sources: every Finish setting lands in Finish, starts where it leaves the picture alone, and is not rolled by the dice; the table above is what the schema holds; no piece shows two labels that differ only in capitals; a piece with no chance shows no Seed; a piece that paints a field has Smoothing.

That a setting moves the picture is read in a browser, by the walk of plan 120 2.3: every setting a piece's rail shows is moved to a far value, the piece is started over and stepped 60 frames on the render clock, and its last frame is compared with the same run unmoved. A setting that moves nothing at rest is tried again under the pointer, with the piece's other sliders at their far ends, and on a run four times as long.

## History

- 2026-12-31: the Gradient is the Editor's stops, not two numbers (plan 121 W2).
- 2026-12-31: written with the Finish section's first settings (plan 120 3.2) and the settings that were left out or made to act (2.3).

## Build notes

### Code map

| Thing | File |
|---|---|
| The Finish settings a piece lists (`SMOOTHING`, `GLOW`, `GRADIENT`, `GRAIN`, `steps`), the live values and `grade` | `src/loops/penrose/palette.js` |
| Smoothing and Gradient in the shared painter (`field`, `grade`) | `src/loops/penrose/crisp.js` |
| Resolution and Downsample in Finish, `skip`, the sync each draw | `src/loops/penrose/host.js` |
| Physarum's Diffusion, Gain, Glow and Gradient | `src/loops/gl/catalog.js`, `src/loops/gl/PhysarumEngine.js` |
| The Gradient's row | `src/editor/labs/GradientRow.jsx` |
| The Gradient's stops in a drawing (`paintSet`, `toneStart`) | `src/loops/lib/paints.js` |
| The check | `src/loops/penrose/finish.check.mjs` |
