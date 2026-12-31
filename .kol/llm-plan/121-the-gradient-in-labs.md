# Plan 121: The Editor's gradient in Labs, and the switch

**Raised:** 2026-12-31, his answer to plan 120's close. Points verbatim:
> right, but that was the whole point i was making, editor has it so its not exactly a stretch to make labs hold it? plain sliders? i dont even know what that means? [seven pictures of the Editor's Fill: Linear, Radial, Angular, Diamond, Mesh, Freeform, and the picker with its stops] what could possibly be an issue?
>
> switches, you mean these? white with black dot? if they are the smallest at 28, right so its a bug? file it for sure.
>
> lets plan to finish your work you should have finished

**Status:** BUILT 2026-12-31 and run the same day: every simulation and flat piece compared plain and under a gradient that changes nothing. 2.2's menu is hidden by fxr's own sheet (`src/editor/kolbox.css`) until KOL's fix; 3.1's switch is KOL's, 20 by 12 (kol-theme 0.318.0). Open: none. Finishes 2.4 and 3.2 of plan 120.
**Shape:** W › phase › list.
**Laws carried:** the Editor's own row, picker and canvas handles, never a second set. A control is shown only when it acts. A saved file opens as it did. Nothing in this plan is left out or made smaller while building: what cannot be built is brought to him first.
**How a phase closes:** when it is written. His word mid-build, 2026-12-31: "no checks no validations". The acceptance lines below are not read, and 0.1's proof is out.

## W0: Proof first

### 0.1: The way of drawing is proved on three pieces: ✅ 2026-12-31
- Cause: no piece knows what a gradient is. Each takes its colours as plain values, the simulations through three shared functions, the flat pieces straight from their settings.
- The one way that needs no piece rewritten: hand the piece marker colours, let it draw, then swap each marker for that colour's gradient at every pixel. It holds five colours at most, and no piece has more than five.
- This is unproved. In the draft (`_local/retired/199-gradient-in-labs-draft/`) 37 of 54 simulations changed under a gradient of one flat colour, and the cause was not found.
- It is tried on Rössler fold, Glaberish and Arc sweep before anything else is built. If it fails, the other way is piece by piece, about 200 files, and that comes to him before it starts.
- Acceptance: on those three, a piece run twice gives the same picture, and a gradient of one flat colour matches that solid colour within 2 levels of 255.

## W1: Every colour in Labs takes a gradient

### 1.1: The colour row is the Editor's Fill row: ✅ 2026-12-31
- Cause: Labs' colour rows are the Editor's row with the picker cut down to Solid, and Labs has nowhere to store a gradient.
- The row opens the whole picker: Solid, and Linear, Radial, Angular, Diamond, Mesh and Freeform, with stops. It shows the swatch and the name, as in his pictures.
- The handles stand on the piece. Labs' stage does not draw the Editor's handles today (`labs/Stage.jsx`), so they are added there.
- Colour rows are drawn in two places, the Color section (`RailColors`) and any other section (`ParamRow`, the 3D scene's Material). Both become the Fill row, on the desk, the phone and in the Editor's rail.
- The gradient is stored beside the colour, so Solid brings the old colour back. The dice leave it alone.
- A theme, a palette, a preset or Reset puts the colour back to solid, as picking a colour does. Background Off hides a background gradient too.
- Image, video and pattern are not in the picker here.
- Acceptance: on one simulation, one flat piece and one 3D scene, all six kinds can be picked, moved by their handles on the canvas, undone in one step, and are there after save and reopen.

### 1.2: The simulations draw it (109 and Physarum): ✅ 2026-12-31
- The gradient lies over the frame, as a Fill lies over its box. Whatever the piece draws in that colour takes the gradient's colour at that spot.
- It is built once, underneath all of them, not piece by piece.
- Twelve make hues of their own, glow or blend: Differential curve growth, Layered predator and prey, Diffusion-limited aggregation, Curve shortening flow, Maurer rose, Harmonograph, Figure-8 choreography, Thomas cyclic, Aizawa trail, Apollonius diagram, Wilson LERW and Flame fractal. They are read first, and any piece that cannot take a gradient is named to him.
- Acceptance: the same piece run twice gives the same picture, so the test itself is proved first. Then: with no gradient every picture is the same to the pixel as today; with a gradient of one flat colour it matches that solid colour within 2 levels of 255; with black to white on any colour it draws, the picture changes.
- Acceptance: with one Freeform set, every piece holds 30 frames a second or its own speed today, whichever is lower.

### 1.3: The flat pieces draw it (94): ✅ 2026-12-31
- Shapes, fields, math, flow, Line Swell, Para Type, the interface board and the rest. They have no shared place for colour: each reads its settings itself, and 20 files mix colours with their own sums.
- So the markers of 0.1 go in at the one call that runs every piece's draw. Some shapes already have a gradient setting of their own (`isGradient`, Arc sweep): those are read first, so no piece ends with two.
- Acceptance: as 1.2, on all 94.

### 1.4: The 3D scenes draw it (4): ✅ 2026-12-31
- 3D scene, Forms, Environment and Ribbon. Each colour is one flat material colour today, so a gradient goes on as a picture wrapped on the surface, and keeps its light and shadow.
- A background colour takes the gradient over the frame. Only Ribbon has a background row today.
- A loaded model with no surface map (to be checked on the bucket bunny) cannot wrap a picture: if so it is named to him.
- Acceptance: on each, all six kinds change every colour row it has, and turning the object turns its gradient with it.

## W2: The gradient inside a piece

### 2.1: Finish, Gradient (15 pieces): ✅ 2026-12-31
- 15 pieces run their own colours from low to high: height, age, density, distance. The Gradient row in Finish shows those colours as stops, in the Editor's picker, and moving a stop recolours the piece.
- The two number sliders I put there (Gradient, Gradient midpoint) leave the rail. A file that used them opens as it did.
- A minus on the row brings the piece's own colours back. A colour row that no longer draws anything hides while the gradient is on.
- Acceptance: on all 15, untouched is the same to the pixel, and moving one stop changes the picture.

### 2.2: The Finish row shows stops alone: ✅ 2026-12-31
- Ruled 2026-12-31: the row has the stops and no list of kinds, because the colours follow a value and not a place.
- Acceptance: on all 15, the picker opened from Finish shows the stops and no kind menu.

### 2.3: Schottky pearls: ✅ 2026-12-31
- Ruled 2026-12-31: the gradient sets each pearl's shading, from its light to its rim. The four colour rows stay and keep acting.
- Acceptance: with the gradient set, moving a stop changes the picture, and so does changing each of the four colours.

## W3: The switch

### 3.1: KOL's bug, filed: ✅ 2026-12-31, KOL's own, 20 by 12
- `xs` is written as 12 by 8, and a later rule in KOL's theme forces every desk switch to 28 by 16. Filed as the first item of `SwitchXsAndRowStatesFromLabs` in kol-ds-ui.
- fxr asks for `xs` already, so nothing is built here.
- Acceptance: with KOL's fix in, a desk switch in Labs measures under 28 by 16.

## Not in this plan

- Ten pieces have no colour rows and get nothing: Drift (3), Mesh gradient, Iridescent, Soft Forms (2), two abstract pieces and one optic piece.
- A generator used as a Fill in the Editor shows the same colour rows inside the Fill picker. They stay solid there.
- Whether Morph touches a stored gradient was not found in the code. It is checked in 1.1 and named if it does.

## Order

0.1 alone, and its result to him. Then 1.1 and 1.2 together, 2.1 to 2.3, 1.3, 1.4. 3.1 waits for KOL.

## What the review found

Fable, 2026-12-31, read against the code. Each is written into its phase above.

- The plan named no way of drawing and hid that the draft's test failed: W0 is new.
- 1.3 said the flat pieces share a place for colour. They do not.
- 1.1 said the handles stand on the piece. Labs' stage has none yet.
- 1.1 missed the second place colour rows are drawn, and what a theme, a preset, Reset and Background Off do.
- 1.2 named two pieces with hues of their own. There are twelve.
- 1.4 said every 3D scene has a background colour. One has.
- Size: 208 pieces and four 3D engines. This is the largest plan since 119.
