---
_template:
  version: 1
  path: .kol/llm-context/AGENT-CONTEXT.md
  sync: skip
---

# kol-fxr — Agent Context

Current project state + operational reference. Updated at the end of each significant session.

For chronological detail see `session-log/`. For load-bearing decisions see `ARCHITECTURE.md`. For decision history / alternatives considered see `./history.md`. For speculative future work see `./plan.md`.

**Cloud sessions:** start at `docs/operations/02-cloud-sessions/INDEX.md` (authorship, branch + handoff, deploy, house rules). No active cloud brief — plan 22's audit was built locally (plans 23–24).

**Last updated:** 2026-11-29 (**OFFLINE RENDER ON ONE CLOCK; FXR AS A MAC APP: PLAN 75**). A render steps one clock (`src/editor/params/clock.js`), so sims, engines and clips are calculated frame by frame and repeat exactly; one `render({ sink })` in `src/editor/shell/export/render.js`; the Export window's Video has Length, Rate, Warm up, Cancel and opens from Labs and Morph too. Time in `src/loops`, `src/filters`, `src/kinetic`, `src/editor/compose` is read only through the clock (`clockReads.check.mjs`). The Mac app is `src-tauri/` (Tauri 2; `pnpm mac`, `pnpm mac:build`, `pnpm mac:ffmpeg`), writing PNG sequence, ProRes 4444 or H.264 to a folder; doc `docs/operations/06-the-mac-app/INDEX.md`. **What leaves the tree goes to `_local/`** (plan 75 W4): `retired/NNN-<what>/` kept, `tmp/NNN-<what>/` scratch, `screenshots/` his numbered pictures and nothing else, `trash/` only on his word; rule in `_local/README.md`. There is no `_tmp/` or `_screenshots/` at the root. Plan 75 is closed; `_local/trash/` holds the old scratch and pictures (2.2 GB) for him to empty, and the ask to make `_local/` every repo's rule is filed to dotfiles (`local-folder-replaces-tmp`). Log: `session-log/2026-11-29-offline-render-and-the-mac-app-plan-75.md`.

**Prior:** 2026-11-29 (**THE DOCS REWRITTEN: PLAN 74**). `docs/` was rebuilt against the code: 129 docs in `documentation/00-overview` to `18-research` and `operations/01-services` to `05-sources`, guarded by `pnpm docs:check`; `pnpm checks` runs every `*.check.mjs`. The writers found 119 things wrong in the app, listed unfixed in `.kol/llm-context/audit/2026-11-29-app-findings.md`. Log: `session-log/2026-11-29-docs-rewritten-plan-74.md`.

**Prior:** 2026-11-29 (**TYPE, THE NIB, THE TUNER, ONE CONSTRUCTION STYLE: PLANS 68 TO 73 BUILT**). The foundry's type lab is a screen (`#/type`, `src/typelab/`): one canvas at two depths, the Editor's dock, Animate with the timeline, Code as a rail; a nib (width, height, angle) per letter and knot, swept along the whole line, with ends, corners, named nibs, Expand stroke and Expand all. The Tuner has its own screen (`#/tune`, `src/tune/`) and file kind and still loads as the Tune effect; its engine is fxr's source now (`src/tune/engine/`, ported from kol-branding's reorganized canvas; `@kolkrabbi/kol-tuner` and the DS boards are gone), on fxr's own board. Both draw construction with six marks measured off the Atlas sheet (`src/construction/`). Build green, 31 of 31 checks. None of it reviewed by him yet; the two LogoShapes tickets stay open for their line-effects half. See `session-log/2026-11-29-type-lab-nib-tuner-construction-style.md`.

**Prior:** 2026-11-28 (**WRITE: PLAN 66 BUILT AND CLOSED**). After his review of Write: one ground colour with sheets as lines, rails on `[` and `]`, the Editor's rail header and second row; two formats (Text, Code with Markdown as a language); a zoom that reads the scale drawn, with Figma's menu; a Page section (Paper, Ink, margins) saved in the file as `write.page`, with defaults in Settings; Two up as two sheets; kol-icons 0.74.0 for the format buttons; the account chip on Figma's numbers. Build green, 28 of 28 checks. Six tickets wait at kol-ds-ui. His rule while dictating a plan: log it, no questions back. See `session-log/2026-11-28-write-plan-66-zoom-formats-page.md`.

**Prior:** 2026-11-28 (**FIGMA'S MEASURED LOOK; WRITE ON FXR'S LOOK**). The accent is Figma's blue with the yellow as a secondary (`src/editor/kolbox.css`); fxr has its own split button, 32 tile and tooltip (`src/editor/ui/SplitButton.jsx`, `TileButton.jsx`, `Tip.jsx`), nav rows have one state (hover), the landing is `#/home/start` on every device, search runs on `@kolkrabbi/kol-search`. Plan 65 (closed): Write (`src/writer/`, was the Folio writer) sits in the Editor's frame, opens on Text, has heading styles, images that wrap, and no old-look classes. Build green, 28 of 28 checks. Plan 64 is still unverified on screen. Three tickets wait at kol-ds-ui (accent, tooltip, plain text input). See `session-log/2026-11-28-figma-look-and-write-on-fxrs-look.md`.

*(Older entries trimmed to the 5-entry cap 2026-10-22 — each keeps its detail in its own `session-log/…md`.)*

---

## Status at a glance

- **Lobby queue: EMPTY (2026-10-23)** — plan 37 closed the two inbox tickets (color pass, effects intake). Earlier: — nothing queued here; 39 tickets filed out to kol-ds-ui over the arc, the last four (plan 17 #16–19) closed and adopted as kol-component 0.252.0. 35 tickets filed out to kol-ds-ui over the arc; the round-trip inventory is `round-trip-inventory.md`. **No new DS tickets for editor work** — the user ruled that out 2026-10-08; see plan 06.
- **The release-age policy is scope-wide (2026-09-04)** — `pnpm-workspace.yaml`'s `minimumReleaseAgeExclude` is `'@kolkrabbi/*'`, not a per-version list. The old list had to gain four numbers per bump or `pnpm dev` refused to start; the 24h delay still guards every third-party dep.
- **Export + history are packaged (2026-09-04)** — `svgToPngBlob` · `inlineFontFaces` · `embedFontFace` · `downloadBlob` · `useHistory` in kol-component 0.208.0. **Never synthesize an `@font-face`** — rewrite the block and swap only `src`, or Google's `unicode-range` subsets collapse and every glyph exports as a system fallback while the screen looks perfect. **Never push history inside a `setState` updater** — StrictMode doubles every entry.
- **D1 `kol-fxr` exists and is EMPTY (2026-09-04)** — `3dfc8e68-1c2e-4525-96ae-7bbfa20bd61d`, WEUR, no tables, nothing wired. One database per app, named after the repo; clients bare. Local-first when it lands: **localStorage stays the session's truth, D1 is write-behind, and the draft autosave never goes near it** (100k row writes/day, hard-enforced since 2026-09-01). The API has to be a **Worker in this repo** — Vercel cannot hold a D1 binding. Accounts + credential locations: `docs/operations/01-services/INDEX.md`; the card with the password: `_local/retired/001-database/README.md`.
- **THE EDITOR IS THIS REPO'S SOURCE AGAIN (2026-10-08, plan 06).** `src/index.jsx` is the editor; `src/editor/` `loops/` `filters/` `kinetic/` are ours to edit, nothing is published, **no DS tickets for editor work** (user ruling). The DS's `packages/design-editor` still publishes for its own apps — its fate is an open ruling. **A green `pnpm build` is not verification and neither is a dev walk: walk `vite preview` of the built bundle** — the `sideEffects` tree-shake shipped live past both.
- **The layout is `AppStudio` (2026-10-24, `AppHub` before that)** — Home, Library's frame and Settings are kol-shell's Hub pages; `src/` is `App.jsx` · `AppLayout.jsx` · `pages/Library` · `components/hooks` · two stylesheets · `main.jsx`. The keys split by route (see the 2026-10-08 entry); ⌥-digits stay local. The editor's stylesheet is imported first in `index.css` and the raw-source KOL packages are excluded from dep optimization — both load-bearing, both explained in the files.
- **The library syncs to D1 (2026-10-08, plan 07)** — Worker `kol-fxr-api` (`api/`, `pnpm api:dev|schema|deploy`), `VITE_FXR_API` names it (set on Vercel; `.env.local` for dev), a rail **Sign in** row opens a per-session sync (one password, the Worker secret; Bitwarden item still to create, the card is `_local/retired/001-database/README.md`). Explicit saves only; the draft autosave never. Without the env or a sign-in: localStorage, as before.
- **Deploys as the standalone app** (Vercel, `vercel.json` `/media` rewrite). It no longer ships an npm library; `vite.lib.config.js` + `index.lib.css` are vestigial.
- **Two module stores must come from the PACKAGE, never a local copy** — `railExtras` (labs writes, AppLayout reads) and `mode.js` (`let navigator`; a second copy silently turns every in-package hop into a full page reload). Same rule as a React context: one copy or it does not work.
- **Settings, TWO surfaces off ONE definition** (`src/settings/AppSettings.jsx`): the `/settings` page (on `ContentFilters` — section chips, keyword search over rows AND shortcuts) and a `SettingsPanel` drawer over any chrome (cog in the editor topbar, or `,` / `⌥,` anywhere; a shell page navigates to the page instead). Show grid rides the drawer's host slot (compose state, not an app default).
- **Canvas fills theme-aware:** frame (`--kol-surface-absolute-split`) + infinite backdrop (`--kol-surface-secondary`, own inspector swatch) + rulers (`--kol-fg-*`) all flip. Fill model: `null`=None, `var(--kol-*)`=themed-auto, hex/`palette:*`=explicit.
- **Hierarchy:** METHOD > TYPE > CATEGORY > PRESET everywhere (`docs/documentation/05-generative/05-hierarchy.md`, canonical).
- **Layer types:** background · pattern · photo · shape · text · path · **bool** (non-destructive booleans) · group · loop · kinetic · **misc** (Para Type; Interfaces later).
- **Catalog:** full labs parity — ~380 generative presets (incl. Penrose 55), 90 kinetic (incl. morph 6), 30+ filters, Misc glyphs/styles.
- **DS:** consumes published `@kolkrabbi/kol-*` via npm (external consumer, no linking); **component 0.259.0 · theme 0.173.0 · shell 0.63.0 · icons 0.37.0 · framework 0.49.0 · brand 0.1.3 · media-client 0.5.0** (2026-10-09), ALL PINNED EXACT (2026-08-30 — a `^` range moved theme 0.108→0.109 mid-verification, so a fix was verified and a revert shipped without a version line changing). **No local DS shims** (user ruling 2026-08-09 — shipped components are the truth; DS gaps go through the kol-ds-ui lobby, which round-trips same-day). ⚠ Check versions with `npm view <pkg> dist-tags`, not `pnpm outdated` (stale registry cache, FOUR times now). ⚠ **After ANY bump: re-read the dep's source from DISK and load the app in a BROWSER** — build-green + node-green miss import-time failures entirely; fxr shipped a browser-fatal `kol-media-client` 0.3.1 that way, and separately filed a DS defect that was our own fork of stale source. **0.x packages are pinned EXACT** (no semver contract below 1.0) — enforced across every kol-* dep since 2026-08-30, not just media-client. ⚠ **A GREEN BUILD IS NOT VERIFICATION** — it says nothing about whether a CSS selector matched or a branch rendered; only a browser measurement does. A whole 2026-08-30 arc was reported as done on `pnpm build` alone and none of it worked. ⚠ A long-running dev server can serve a STALE module while the server serves fresh source: restart before concluding a change did nothing. **This repo owns no app-tier CSS** — `src/styles/kol-app.css` was retired to `_tmp/` 2026-08-28 with the rail it patched, and `src/index.css` is imports-only again.
- - **Labs' two rails are one treatment (2026-08-30):** the right rail is the shell rail's twin — 48/`--kol-sidenav-w` widths, `surface-primary` + hairline, `useGrabEdge` wake/travel via kol-framework 0.36.0, mirrored grab (`left: -3.5px`), a collapsed footer folding to `NavRail`'s pinned-row anatomy, and both rails synced two ways in `LabsView`. `min-width: 0` on `.kol-editor-shell`/`.kol-editor-grid` is what stops the editor overflowing the page — do not remove it.
- **Mobile chrome (user-approved):** touch-primary → generative-only `MobileView` (`src/editor/mobile/`, doc `docs/documentation/17-phone/INDEX.md`); tabbed overlay, all controls `lg`. Tablet ↔ desktop via `goDesktop`/`goMobile`; **Settings → Simple mode** is the desktop entry. `?view=mobile|desktop|output` force views. Ephemeral (`persistDraft={false}`). **Every touch device gets a Labs door (2026-09-01)** — tablets route to the real labs chrome, phones open `LabsBrowseScreen` (the shared catalog as a two-level sheet) over the same stage; the Editor door stays tablet-only. ⚠ Verified under touch EMULATION only.
- **Labs mode (`/labs`):** the labs.kolkrabbi.io chrome over the editor engine, built to the kol-labs-single SOURCE contract (read the repo, not screenshots). `LabsParams` rail + labs keys + zoom/fps chips + S-card overlay. **ON TOUCH IT IS THE SAME CHROME AS DRAWERS (2026-09-02):** `AppShell touch="drawer"` puts the shell rail off-canvas under 768px (DS hamburger, catalog as L1/L2), the params rail is a right drawer at 264 under a one-toggle bar, and the transport folds into a ▶ glyph opening a viewport-wide sheet. **The rail renders at ONE size group** — `ControlSizeContext` in `src/editor/params/controlSize.js`, `sm` on desktop / `md` on touch; never write a `size="sm"` literal in a rail component again. **`LabsNav` renders NOTHING since 2026-08-28** — it publishes its category rows to the SHELL rail via `src/railExtras.js`, so labs runs the same `NavRail` as every route. **Two levels (kol-shell 0.17.0, `RailTwoLevelSections` — filed from here):** L1 = the four method sections at 20/32, L2 = their groups at 12/20 indented right; nothing auto-expands. THE CATEGORY LAW still holds — sections and categories only, never presets.
- **Penrose = interactive living sims (2026-08-09):** all 55 under THE LIFE LAWS (`generative-life-laws` memory) — perpetual lifecycles, pointer-as-protagonist (host-smoothed `{x,y,down}` in sim space via `penrose/host.js`), events on press, `interaction` knob everywhere; masks generation-first (`'none'` default, Glyph/shapes/Custom-SVG opt-in).
- **Media is `@kolkrabbi/kol-media-client` (0.3.2, exact)** — `mediaLibrary.js` is a thin facade, NOT a fork; it hand-rolled the package's whole surface until 2026-08-28 and saw only R2. Three stores now (R2 433 · B2 website 3,443 · B2 vault 4,095 = **7,971 files**); the picker has a store selector. R2 is proxied through `/media/`, both B2 hosts load direct. **R2's CORS is live** (kol-r2b2, 2026-08-27) so the proxy is optional — but KEPT, because pre-policy cached responses still taint until `crossOrigin="anonymous"` is everywhere. **Read-only by ruling** (kol-r2b2 ARCHITECTURE §2/§4): writes go through the `bucket-r2` CLI, never a local upload endpoint.
- **The labs rail's control vocabulary (2026-09-02, user rulings):** ONE segmented control — the DS default `SegmentedToggle` (group radius, dividers), wearing ControlToneSunken's three lines in `kol-labs.css` because **`SegmentedToggle` alone has no `tone` prop** (owed to kol-ds-ui, NOT filed); ONE row — `SettingsRow` in `LabeledControlSection`s, named or not; ONE label voice — uppercase helper. `ViewToggle` and label-above stay the EDITOR's inspector. ⚠ The DS coarse-pointer 16px input floor is switched off inside the rail (it split the size group); `index.html`'s `maximum-scale=1` is what stops iOS focus-zoom instead.
- **VECTOR is a fourth METHOD (2026-09-01):** `distress` (SVG path distress, source via the picker's svg mode) + `modulator` (parametric ring instrument), both LABS-ONLY — registered in `src/loops/registry.js` but deliberately out of `GENERATIVE_TREE`/`PICKER_TREE`, resolving read-only in the editor inspector via `LEGACY_GROUP_LABELS`. **The labs catalog is `src/editor/labs/catalog.js` now** (`buildLabsCatalog(ctx)`): the desktop rail and the mobile sheet both render it, so a new section lands once. ⚠ `getTotalLength()` throws on a detached `circle`/`rect`/`ellipse`/`line` — the distress engine attaches its parsed SVG off-screen to sample; that host div is load-bearing.
- **Engine decision RESOLVED:** DOM/SVG base, no Konva (§4).

## What works (beyond the vector/canvas base)

- Vector base: pen/node editing, flip/rotate/crop, canvas sizing, infinite canvas + rulers/guides, zoom tools.
- **Booleans non-destructive:** wrap into `bool` layer, live recompute + bounds refit, panel child editing; Vector menu = Flatten shape / Release boolean; toolbar = one boolean dropdown.
- **Layers panel:** Figma container model (Canvas parent, 16px nests, hover chevrons, accent selection + children tint, drag-reorder/reparent everywhere).
- **Motion:** bind dot = **source picker** (time/mouse/layer/audio/MIDI/LFO/gamepad→"Joystick"/expr); transform shaped in the **Animation tab** (`ModulationEditor`); **direct input** — type a number or expression into a range value (`RangeField`). Timeline + transport; kinetic `morphBlend` bindable.
- **Type family:** text layer (real-vector SVG/PNG/webm export), kinetic type tool (Type/Kinetic picker, per-element editing, morph modes), misc layer (Para Type glyphs/styles, Classic/Skeleton).
- **Export:** aspect/@Nx/PNG/SVG + **offline webm loop bake** (WebCodecs VP9 via Mediabunny, deterministic, progress overlay) + live Record + batch zip.
- **Output window:** `?view=output` → chromeless full-screen `OutputView` (no chrome, autoplaying) — a clean OS/tab screen-record surface; opened via the footer's **Open output window** (snapshot-at-open, standalone-app only).

## What's pending (deferred pool, user-ordered)

- **Labs parity DONE (2026-07-08, waves A–F)** — kinetic tier-2, per-tool scoped randomize, filter chains, authoring editors, AND the Pixi GPU filter tier (35 fx, lazy) all shipped. Remaining parity gaps are the deferred/flagged items below only.
- Out-of-scope (user-accepted, app-sized/backend): Interfaces composer, Radar 3D Lens scene, server ffmpeg/poster pipelines (client-side batch export shipped).
- Pixi caveats: 6 parameterless effects construct with defaults (color-map may want a runtime texture); webcam→pixi→engine 3-way stack caches at first frame.
- Parity nice-to-haves deferred: distort cursor-path persistence (session-live now), gamepad button→action mapping (needs shell wiring), appSettings `clipToFrame` consumer, seed-field styling unify (EffectsPanel vs ParametersPanel).
- KOL bumps DONE (→0.6.0). Two open decisions: **`kol-helper-11` still absent** (0.6.0) — desktop inspector labels render 16px; sweep to `kol-helper-12` vs DS restore. And **stale `peerDependencies`** (`^0.1.2`) — bump the published-lib contract range.
- multi-canvas/frame-model proposal; Tools → Layouts + Assets manager; perf backlog (field family GPU port).

## Active known issues

- Mono-cut text EXPORTS fall back to foreignObject (woff2-only font; render is correct).
- `pnpm build` (app) and `pnpm build:lib` (package) both write `dist/` — last build wins locally (no conflict on Vercel; only `pnpm build` runs there).
- Embedding host must proxy `/media/*` and `/fonts/*` same-origin or filters/export taint and mono fonts fall back; lib bundle heavy (483 KB gz + 636 KB three chunk).
- Bare `mesh`/`ripple` preset-id collision (pattern vs gl catalog) — rename touches drafts, user's call.
- Pattern tool has no keyboard shortcut (`P` = pen).
- Marquee selects hidden/locked layers; nudge floods history; paths inside groups can't be node-edited. Nested absolute coords ignore ancestor ROTATION (shared with reparentLayer).
- @3x exports: engine/filtered-photo snapshots capped at ≤2× (live-canvas backing store; re-render at k× architecturally rejected).
- Main chunk ~9 MB (warning only); kol-loader eager icon glob (+1.37 MB) — code-split is a future cleanup.
- Penrose heavyweights (lenia/smoothlife/droste/apollonian/KS) are labs-cost; three untinted-pixel protos don't re-theme.
- Video-clip leak CLOSED (per-delete `deleteClip` in `removeLayer` + load-time `gcClips`, gated behind `indexedDB.databases()` so it never creates an empty DB — old Firefox excepted).
- Internal names `onSaveSettings`/`onLoadSettings`/`SettingsFileTab` still say "settings" (user labels fixed; internal rename deferred as cosmetic).
- **`kol-helper-11` still absent as of kol-theme 0.6.0** — desktop inspector meta labels render 16px default (decision owed). Mobile already on `kol-helper-12`.
- Mobile: **user-approved**; video insert unverified on device post-fix. 0.5.0 changed SegmentedToggle size semantics (sm 16→26, md 26→32) — desktop footer toggles unverified.
- **Stale `peerDependencies`** — `kol-component ^0.1.2` / `kol-theme ^0.1.1` exclude even 0.4.0; the published `@kolkrabbi/design-editor` lib contract is wrong. Range bump owed (publish-contract call).
- Webm loop export depends on **WebCodecs** (`mediabunny` dep) — Safari no-ops silently. Output window is **snapshot-at-open** (re-press after edits) and **standalone-app only** (embeds don't serve `?view=output`; gating it off in the lib build is a deferred nice-to-have).

---

## Key files and their roles

| file | role | hot edit points |
|---|---|---|
| `src/App.jsx` | `/output` (and legacy `?view=output`) → `OutputView`, everything else → kolbox's `<DesignEditor variant="kolbox">` (`MobileView` retired, plan 60 2.1) | — |
| `_local/retired/066-old-chrome/src/editor/mobile/` | retired with plan 60 2.1 (the phone is kolbox's Randomiser): the old mobile chrome, `MobileView`, `MobileOverlay`, `device.js` | — |
| `src/editor/OutputView.jsx` | chromeless full-screen output (recording surface); reuses `EditorProviders` + `Canvas`/`LayerRenderer`, hydrates from `OUTPUT_SNAPSHOT_KEY` | output/record |
| `src/index.jsx` | **library entry** — `<DesignEditor mediaProxyBase />` (npm build target) | lib public API |
| `vite.lib.config.js` | lib build (externals, single css) — `pnpm build:lib` | packaging |
| `src/editor/theme.js` | theme mode light/dark/system + `useThemeMode` (data-theme) | theme wiring |
| `src/editor/EditorProviders.jsx` | provider stack (library/tool/compose/palette/pattern/type) for the output window; kolbox screens mount `editor/app/Providers.jsx`. The old `Editor.jsx` + Compose retired to `_local/retired/066-old-chrome/` (plan 60 2.1) | new providers |
| `src/loops/taxonomy.js` | GENERATIVE_TREE / MISC_TREE / PICKER_TREE — the TYPE level as data | new families slot in here |
| `src/editor/compose/state.jsx` | layer state, LAYER_TYPES, booleans/reparent/flatten actions (context in `composeContext.js`) | layer ops |
| `src/editor/compose/CanvasArea.jsx` | pointer router — tool gestures, keymap | new tool gestures |
| `src/editor/compose/inspectors/` | LoopPicker / KineticPanel / TextPanel / EffectsPanel — the rail surfaces (PatternPanel retired, plan 60 2.1) | tab surfaces |
| `src/kinetic/` | KineticType engine + morph.js + presets (KINETIC_TREE) + knobs | type-tool depth |
| `src/typelab/` | the type lab's screen (`TypeScreen.jsx`, `RailSections.jsx`), engine (`engine/stroke.js`: the nib's sweep) and canvas; a project is a library file of kind `type` (`typeFiles.js`) | nibs, tools, the letter depth |
| `src/tune/` | the Tuner: the mode (`TuneMode.jsx`), the one board (`Board.jsx`), its screen, files, library picker, export frame, and the engine (`engine/`, fxr's source) | the board's marks, settings |
| `src/construction/index.jsx` | the six construction marks (Form, FrameLine, Guide, Anchor, Dimension, UnitBlock), roles in `kolbox.css` | any screen that draws a construction |
| `src/index.css` | Tailwind import + published DS imports | token/DS wiring |
| `pnpm-workspace.yaml` | `allowBuilds: esbuild: true` (pnpm 11 build-gate) | — |

---

## Roadmap (prioritized)

0. **Mobile chrome DONE + user-approved.** Follow-ups: bump stale `peerDependencies` (publish-contract call); glance at desktop footer SegmentedToggles after the 0.5.0 size shift; video-insert retest on device.
1. **USER REVIEW of the text family** (Misc layer, morph, kinetic Elements, vector text export) — nothing queued behind it.
2. Deferred pool (see "What's pending" above) + long-tail: pixi filter tier (opt-in), export motion-baking, deeper DS integration, npm publish.

---

## Known gotchas

### pnpm 11 build-script gate
`pnpm dev`/`build` run a deps-status pre-check that fails if a package's build script is "ignored". `esbuild` needs its build to run — approved via `allowBuilds: esbuild: true` in `pnpm-workspace.yaml` (NOT the old `pnpm.onlyBuiltDependencies` in `package.json`, which pnpm 11 no longer reads).

### kol-loader icons need `optimizeDeps.exclude`
`@kolkrabbi/kol-loader`'s `Icon` reads its SVG registry via `import.meta.glob`. Vite only expands globs in source-transformed files, so pre-bundling the dep (default for node_modules) yields an empty registry → every kol-loader icon warns "not found" **in dev only** (Rollup prod builds are fine). `vite.config.js` excludes it from `optimizeDeps` so Vite processes its source. Any future DS package that ships `import.meta.glob` in its source needs the same exclusion.

### zsh doesn't word-split unquoted variables
Shell here is zsh. `cmd $FILES` passes the whole string as one arg (bash would split). Use explicit args or a zsh array when scripting multi-file operations.

---

## Contracts the next agent should not quietly break

- **DS is consumed via published npm packages**, not workspace-linked (ARCHITECTURE §2).
- **Don't strip the brand color layer** (§3) or do destructive UI swaps (§4) — re-skin, don't bulldoze.
- **Brand editor look is the current target UI** — preserve its chrome unless told otherwise.
- **`docs/` must pass `pnpm docs:check`, and a doc is corrected in the same change as the code it describes** (the vault's front door is `docs/documentation/00-overview/INDEX.md`; the gate is `docs/operations/04-gates/INDEX.md`).

---

## Open architecture explorations

Engine decision settled (DOM/SVG, no Konva); both 2026-07-01 RFCs (render fork → hybrid, param graph) are **fully executed** — history lives in `../../docs/documentation/18-research/` and the session logs. The one open architecture question: the **multi-canvas / frame model** (canvas as optional container, layers outside canvases, Figma page model) — user-raised, proposal owed before any build.
