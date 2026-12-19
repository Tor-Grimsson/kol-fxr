# Session: The tools audited, and the Editor behaves like Figma

**Date:** 2026-12-17
**Agent:** Grim (Claude Opus 5.5), MBP
**Summary:** Plans 105 and 106 built except the parts KOL owns; eleven tickets are with KOL.

## Changes Made

### Files Modified
- `src/editor/compose/tree.js` (new, with `tree.check.mjs`): which layer a press picks, in and out of groups, steps in a group's own space, the group's size.
- `src/editor/compose/InGroup.jsx`, `Gaps.jsx` (new): the selection over a group's layer; the distances Option shows.
- `src/editor/compose/CanvasArea.jsx`, `state.jsx`: presses, drags and keys reach inside groups; `cancelTransaction`, `frameSelection`; groups keep their frame or group.
- `src/components/styleguide/TypeBlock.jsx`, `LayerRenderer.jsx`: a text reopens, grows as typed, stays selected.
- `src/editor/shell/layers/LayersList.jsx`, `shell/export/WindowExport.jsx`, `state/keymap.js`, `app/chrome.js`.
- `src/tune/move.js`, `MoveStage.jsx`, `src/typelab/views/Proof.jsx` (plan 105).
- Docs corrected under `docs/documentation/`, mostly 04-editor, 05-generative, 14-type and 15-tuner.

### Features Added/Removed
- Plan 105: the Tuner has redo, plain labels, Use in a design and a form that moves; Type has font export, kerning, easing, animation export, knot delete and Proof; slow pieces, simulation speed and the Dither row fixed; Morph, Monitor and Media fixes.
- Plan 106: double click, Enter, Shift+Enter, Tab and Cmd click walk the layers; Export closes on a click away; Escape calls a drag off, Shift holds it straight, Cmd+D repeats an Option drag; range select and Cmd+R in Layers; Figma's free keys.

## Current State

### Working
- All 55 checks and the docs check are green. Plan 106's acceptance lines pass in headless Chrome on the dev server (`_local/tmp/063-editor-figma-walk/accept*.mjs`); one Export line fails because its test press lands on the window itself.

### Known Issues
- Plan 106 was not run in the built app, on a phone, or on a recording; dragging was looked at in stills.
- Export was held open through a picture being written, not a video.
- Resizing a group changes its box, not the layers in it (older, in no plan).
- Vite's dependency cache went stale twice ("does not provide an export named 't'"): restart with `--force`.

## Next Steps
1. When KOL ships: bump, then check 106's 3.2 and 6.1 and 105's 2.7, 4.3 and phone parts (W8; W6 waits on them).
2. The user's iPhone check, then plan 103's W6 and 7.2.

## Amended — 2026-12-19

- KOL closed all eleven tickets from plans 105 and 106, the seven phone ones included; none is published yet.
- One phone part not done by KOL: the small windows (colour and the like) at the foot over the phone rail; fxr keeps its own rule there.
- KOL's release ticket `lobby/inbox/KolRelease1217-fxr.md` waits on the user's yes; the plan is to move fxr once, to the KOL release after the fixes publish.
