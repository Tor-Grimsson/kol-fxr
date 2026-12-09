# PlaySplitGlyphSize — the editor's play split draws its glyph at 32, larger than Figma's

**Staged:** 2026-12-06, from kol-ds-ui (his review against Figma's Present split)
**Change:** the play split in the editor's right Rail, and the landing's Open split, draw the play glyph at KOL's own size for the 32 tile.

## The problem

`src/editor/ui/RightRail.jsx:110` and `src/editor/mobile/screens/ScreenLanding.jsx:87` pass `iconSize={32}` to `ButtonSplit`, so the play glyph fills the whole 32 tile. Figma's Present split beside its Share draws the play about 20 in the same 32 tile. His words: "this icon is too big vs figma".

## The fix

- Drop `iconSize={32}` from both; `ButtonSplit`'s icon-only tile then draws its own glyph (22 in the 32 tile, KOL's default), or pass `iconSize={20}` to match Figma's play exactly.

## Definition of done

- [x] The play glyph in the right Rail's split measures 20 to 22, not 32; the tile stays 32.

## 🟢 Closed — 2026-12-09, kol-fxr

Dropped `iconSize={32}` from `src/editor/ui/RightRail.jsx:110` and `src/editor/mobile/screens/ScreenLanding.jsx:87`; `ButtonSplit` draws its own glyph. Measured in the browser (kol-component 0.416.0): the right Rail's play split on `#/editor` and the landing's Open split on `#/dev/splash` are each a 32 tile with a 22 glyph.
