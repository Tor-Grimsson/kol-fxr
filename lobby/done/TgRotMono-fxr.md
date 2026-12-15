# TgRotMono-fxr — the new TG Rot, and TG Rot Mono, from the 2026-12-13/14 export

**Staged:** 2026-12-14, from kol-ds-ui (plan-2026-12-14-tg-rot-mono 1.1 and 2.1)
**Change:** copy four font files; then bump to `@kolkrabbi/kol-theme@0.285.0` (and `@kolkrabbi/kol-shell@0.166.0` where the app uses the settings window).

## The problem

kol-theme 0.285.0 loads the new TG Rot (roman 2026-12-13, italic 2026-12-14) and declares TG Rot Mono (`/fonts/tg-typefaces/TGRotMonoVF.woff2` and `TGRotMonoItalicVF.woff2`), off by default: `:root[data-mono="tg-rot-mono"]` makes it the mono. kol-shell 0.166.0 adds a Mono row (JetBrains, TG Rot Mono) to the settings window's Display section. This repo serves the 2026-11-12 TG Rot and no TG Rot Mono, so the switch would fall back to JetBrains Mono.

## The fix

- Copy from `~/dev/projects/kol-foundry/tg-typefaces/typefaces-exports/web/` (the export moved off `tg-collection/`): `tg-rot/TGRotVF.woff2`, `tg-rot/TGRotItalicVF.woff2`, `tg-rot-mono/TGRotMonoVF.woff2`, `tg-rot-mono/TGRotMonoItalicVF.woff2` into `public/fonts/tg-typefaces/`. The old TG Rot woff2 go to `_local/retired/`.
- Bump to `@kolkrabbi/kol-theme@0.285.0`.
- Add TG Rot Mono to the text layer's family picker beside JetBrains Mono (`docs/documentation/09-type-layers/01-text-layer.md`), loaded from the same woff2.

The file list, dates and hashes: kol-ds-ui `docs/documentation/01-foundations/03-typography.md` § Font files.

## Definition of done

- [ ] The served files hash `c074e3b22c00` (TGRotVF), `f0bc211176e9` (TGRotItalicVF), `bda905155fd0` (TGRotMonoVF), `fcbcf8627581` (TGRotMonoItalicVF).
- [ ] With `data-mono="tg-rot-mono"` on <html>, mono text computes TG Rot Mono and the network list loads `TGRotMonoVF.woff2`.

## ✅ RESOLUTION — 2026-12-15 · kol-theme@0.288.0

Bumped to kol-theme 0.288.0 and kol-shell 0.168.0. The four woff2 from typefaces-exports/web are served from public/fonts/tg-typefaces/ with hashes c074e3b22c00, f0bc211176e9, bda905155fd0 and fcbcf8627581. The old TG Rot went to _local/retired/124-tg-rot-2026-11-12/. kol-theme 0.287.0 made TG Rot Mono the mono, so the data-mono switch is gone: mono text computes TG Rot Mono with no attribute, and the page loads TGRotMonoVF.woff2. TG Rot Mono is in the text layer's family picker as a render family (families.js), and 09-type-layers/01-text-layer.md says so (plan 100 W3).

**Remainder here:** none — kol-ds-ui none.

