# TgFontsWoff2-fxr — serve TG Rot and TG Malromur as woff2 from the Glyphs export

**Staged:** 2026-12-06, from kol-ds-ui (plan-2026-12-06-tg-fonts-woff2 3.2)
**Change:** copy four font files; then bump to `@kolkrabbi/kol-theme@0.259.0`.

## The problem

kol-theme 0.259.0 loads `/fonts/tg-typefaces/TGRotVF.woff2` and `TGRotItalicVF.woff2` (TG Rot, now with its drawn italic), and `TGMalromurRomanVF.woff2` and `TGMalromurItalicVF.woff2` (the `malromur` font mode), each with the old ttf after it as a fallback. This repo serves the old ttf in `public/fonts/TG/TGRotVF.ttf`, outside the theme's path: the theme asks for `/fonts/tg-typefaces/`, so move the files there (or keep your own `@font-face` and say so in the resolution). Nothing breaks on the bump: the ttf still loads, but italics stay slanted by the browser and the files are twice the size.

## The fix

- Copy `~/dev/projects/kol-foundry/tg-collection/web/tg-rot/` and `web/tg-malromur/` (the Glyphs export, created 2026-11-12) to `public/fonts/tg-typefaces/`.
- Bump to `@kolkrabbi/kol-theme@0.259.0`.
- The old ttf go to `_local/retired/` once nothing names them.

The file list, their creation dates and ledger hashes: kol-ds-ui `docs/documentation/01-foundations/03-typography.md` § Font files.

## Definition of done

- [x] The app's network list loads `TGRotVF.woff2` and no `TGRotVF.ttf`.
- [x] An italic TG Rot heading loads `TGRotItalicVF.woff2`.

## Note — 2026-12-06, kol-fxr

The four woff2 are in `public/fonts/tg-typefaces/`. The bump waits: the registry's latest kol-theme is 0.258.0, so this closes on 0.259.0. The ttf in `public/fonts/TG/` stay: fxr's own type code parses them with opentype.js (`src/kinetic/fonts.js`, `src/editor/modes/type/fontLoader.js`), which cannot read woff2, and TG Gullhamrar has no woff2.

## 🟢 Closed — 2026-12-06, kol-fxr

kol-theme 0.259.0 pinned; the four woff2 are in `public/fonts/tg-typefaces/` (TGRotVF 47a1681a5fcd and TGRotItalicVF 7490cc97afab, as the theme's ledger). On `vite preview` of the build, loading roman and italic TG Rot and TG Malromur fetched only `TGRotVF.woff2`, `TGRotItalicVF.woff2`, `TGMalromurRomanVF.woff2` and `TGMalromurItalicVF.woff2`, all 200, and no ttf (`_local/tmp/052-tg-woff2/fonts.mjs`). Build, checks, controls and docs:check green. The ttf in `public/fonts/TG/` stay: fxr's own type code parses them with opentype.js, which cannot read woff2.
