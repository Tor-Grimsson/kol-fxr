# Session: A picture into every Labs tool

**Date:** 2026-12-17
**Agent:** Grim (Claude Opus 5.5)
**Summary:** Plan 104 drafted, reviewed and built whole: a picture or a clip drives Labs' Line Swell, Generate and effect tiles, and every mark and style can move.

## Changes Made

### Files Modified
- `src/generate/picture.js`, `motion.js` (new): a picture as a field, how a style reads one, one value in motion
- `src/generate/lineSwell/labs.js`, `engine/core.js`, `engine/swell.js`, `labels.js` (new): Source, Image on the marks; Piano's keys follow a picture; Motion on the eleven still boards
- `src/generate/geom.js`: `fillMarks`, marks filled 64 at a time
- `src/generate/styles/stipple.js`, `src/filters/dither.js`: kept points; a `warm` setting so a tile grows its texture over frames
- `src/editor/generate/GenerateLayer.jsx`, `generateCore.js`, `usePicture.js` (new): a moving style on a canvas, clips read at the transport's clock
- `src/editor/labs/FromPicture.jsx`, `PictureRow.jsx`, `picture.js` (new), `Generate.jsx`, `LineSwellLabs.jsx`, `useCatalog.js`, `presetStep.js`; `src/editor/pages/Labs.jsx`
- `src/editor/phone/PhoneParts.jsx`, `touch.js`: the catalog's picture page; one finger on Generate styles
- `src/editor/compose/LayerRenderer.jsx`, `clipFrame.js`, `frameReady.js` (new), `src/editor/shell/export/render.js`: moving styles and clips in the export, the picture kept inside a saved file
- Docs: `05-generative/06-generate-styles.md`, `17-phone/02`, `20-navigation/02-making-in-labs.md`

### Features Added/Removed
- From a picture, first in Labs' catalog: 18 tools as tiles drawn from the picture, each opening on it and playing
- Picture row on a tool (Upload, Library, Remove, Fit, Size, place); the picture follows a change of tool
- Line Swell has Generate and Animation tabs (Randomiser on a phone); Generate has an Animation tab

## Current State

### Working
- 212 drawings with no picture are byte-identical to before; the Upload board equals the Editor's at 0 px for the same values
- Every picture-taking Generate preset follows the test picture (ink by a factor of 2 or more)
- WebM exports have 120 frames for 4 s; a clip that cuts at 2 s cuts on frame 60
- Under a 4x slowdown: Generate styles 22 to 55 fps or better with ASCII at 12; Moire 15, Radial 17, Piano half on a clip 16
- Docs check and build pass; looked at on a desk and at 390, light and dark

### Known Issues
- Tested with a drawn test face and emulated touch only: no real photo, no iPhone; the Library button was not walked
- `pnpm checks` fails on `controls`, `docs/names`, `nav/spaces`, `ownership` and `tooltips`. The errors read name other files (the phone rail's plain buttons, a missing `src/docs/Blocks.jsx`); whether they failed before this session was not checked
- The catalog's Dither row under Effects opens a moire pattern; the Dither tile opens the real effect
- A run closes its loop only on whole turns

## Next Steps
1. His iPhone check, plans 103 and 104 together, with a real photo and a clip
2. The rest of plan 103 (W6, W7, 8.0 on), agreed and waiting
3. The five failing checks, and the Dither row
