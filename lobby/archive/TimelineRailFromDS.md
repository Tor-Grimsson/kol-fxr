# TimelineRailFromDS — take TimelineRail and timelineView into fxr's source

**Staged:** 2026-11-04 · from a kol-ds-ui session (float-figma-review W6.1)
**Change:** `src/editor/params/Timeline.jsx` and `src/core.jsx` carry what `@kolkrabbi/design-editor` 0.27.0 added, so the next mirror refresh does not erase it

---

## The problem
`packages/design-editor` in kol-ds-ui is a mirror of this repo's `src/`. Since 0.26.0 and 0.27.0 it differs in three places, all DS-side:

- `src/editor/params/Timeline.jsx` exists only there: the float timeline, and from 0.27.0 `TimelineRail` plus `timelineView(loop, zoom, now)`. It is the float Rail with no engine under it: a layout hands it rows as data, every handler optional. The editor's `Timeline` renders through the same Rail. A row's `layer.icon` overrides its type's glyph, and a clip lane takes a `label`.
- `src/core.jsx` has one extra export line: `export { TimelineRail, timelineView } from './editor/params/Timeline'`.
- `src/editor/params/TimelineDock.jsx` is a three-line re-export of `./Timeline`. The 461-line dock it replaced is byte-identical to yours.

Nothing here is ahead of the DS (checked 2026-11-04). The next mirror refresh copies this repo over the package and erases all three.

## The fix
1. Take `src/editor/params/Timeline.jsx` from `@kolkrabbi/design-editor` 0.27.0 (the published package, or `packages/design-editor/src/editor/params/Timeline.jsx` in kol-ds-ui).
2. Add the `TimelineRail` and `timelineView` export to `src/core.jsx`.
3. Make `TimelineDock.jsx` the re-export (`export { default, useTimelineUp, sampleTrack } from './Timeline'`), or keep your dock and mount `Timeline` where you choose. Your call; the mirror needs `Timeline.jsx` and the core export to exist here.

## Definition of done
- [ ] `Timeline.jsx` is in `src/editor/params/` and the editor's timeline renders through `TimelineRail`
- [ ] `core.jsx` exports `TimelineRail` and `timelineView`
- [ ] a `diff -rq` of `src/` against `packages/design-editor/src` shows no timeline differences

## Withdrawn — 2026-11-04
Withdrawn by kol-ds-ui the same day on the user's ruling: fxr owns its editor and never consumes the DS copy; the DS copy of the editor stops being refreshed from fxr and is the base for the float versions. Nothing owed here.
