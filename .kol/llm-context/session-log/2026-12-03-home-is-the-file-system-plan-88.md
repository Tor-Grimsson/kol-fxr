# Session: Home is the file system (plan 88)

**Date:** 2026-12-03
**Agent:** Claude Opus 5.5 (Grim), with one kol-build-agent
**Summary:** Plan 88 built: Home without the strip and its title a menu, one ASCII character list, the docs reader on KOL components, a Names and icons page; file rows show their kind's icon.

## Changes Made

### Files Modified
- `src/editor/KolboxView.jsx` — no strip on Home (desk)
- `src/editor/ui/HomeRail.jsx`, `src/editor/pages/Home.jsx` — the Home title is a menu (screens without files from `SPACES`, Docs, Landing, Settings); file rows, cards and starred rows show their kind's icon
- `src/filters/fxAscii.js`, `src/generate/styles/ascii.js`, `src/editor/generate/windows.js`, `src/generate/ascii.check.mjs` — `CHARSETS` the one list (12 sets), `RAMPS` gone, vector style stores `charset`
- `src/docs/Rails.jsx`, `src/docs/DocsPage.jsx`, `src/docs/content.js`, `src/docs/names.check.mjs` — KOL Input, TabsRow, Button, NavRow, LabeledControlSection; feature blocks from `SPACES`
- `docs/documentation/00-overview/02-names-and-icons.md` (new); Home, app strip, generate styles and effects catalog docs updated
- `.kol/llm-plan/88-home-is-the-file-system.md` — written and built

## Current State

### Working
- Build, checks, docs check green (132 docs); Playwright at 1440 and 390

### Known Issues
- Scanline's glyph mark keeps its own 4 character sets
- /docs light theme unchecked
- Generate window ramp labels now the list's names

## Next Steps
1. His word on the Home menu rows and on the Names and icons wording
2. File kinds: colour per kind (Figma's tiles) waiting on his direction; icons per kind now from the rail's place icons
