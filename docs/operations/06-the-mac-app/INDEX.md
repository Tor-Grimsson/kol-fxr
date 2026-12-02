---
title: The Mac app
type: playbook
status: active
updated: 2026-11-29
verified: 2026-11-29
audience: internal
description: Running and building fxr as a Mac app (Tauri), placing ffmpeg, rendering video to a folder as a PNG sequence, ProRes 4444 or H.264 at scale up to 8 with a queue, what differs from the browser, and the numbers measured on 2026-11-29.
tags:
  - project/kol-fxr
  - domain/operations
  - domain/build
  - editor/export
aliases:
  - mac-app
  - the-mac-app
  - tauri
  - 06-the-mac-app
  - operations/06-the-mac-app
related:
  - "[[../INDEX|operations]]"
  - "[[../04-gates/INDEX|gates]]"
  - "[[../../documentation/10-export/INDEX|Export]]"
  - "[[../../documentation/10-export/01-the-export-window|the Export window]]"
  - "[[../../documentation/10-export/04-formats|formats]]"
  - "[[../../documentation/10-export/06-clocks|the clocks]]"
  - "[[../../documentation/11-media/04-the-media-library|the media library and its proxy]]"
  - "[[../../documentation/01-frame/08-tabs|tabs]]"
sources:
  - package.json
  - src-tauri/tauri.conf.json
  - src-tauri/Cargo.toml
  - src-tauri/src/lib.rs
  - src-tauri/capabilities/default.json
  - src/editor/tabs/TabsDocument.jsx
  - src-tauri/src/sink.rs
  - src-tauri/ffmpeg-sidecar.mjs
  - scripts/mac-icon.mjs
  - src-tauri/selftest.js
  - src/App.jsx
  - src/editor/shell/export/WindowExport.jsx
  - src/editor/shell/export/nativeSink.js
  - src/editor/shell/export/renderQueue.jsx
  - src/editor/params/clock.js
  - src/editor/compose/clipFrame.js
  - src/editor/library/mediaLibrary.js
---

# The Mac app

fxr in a window of its own, so a render writes its frames to a folder instead of being screen recorded. It is the same code as the web app, run inside Tauri on the Mac's WebKit. Nothing in the browser build changes: `dist/` holds no Tauri package and no `tauri://` address (0 files, counted after `pnpm mac:build`).

| | |
|---|---|
| Run it | `pnpm mac` |
| Build it | `pnpm mac:build`, lands in `src-tauri/target/release/bundle/macos/FXR.app` |
| Install it | Drag `FXR.app` from that folder into Applications |
| Add ffmpeg for .mov and .mp4 | `pnpm mac:ffmpeg <path to a static arm64 ffmpeg>`, then `pnpm mac:build` |
| Remake the icon | `pnpm mac:icon`, then `pnpm mac:build`: KOL's `fxr-app-icon.svg` (kol-icons identity) on Apple's grid (the tile 824 in 1024, corners 185.4, transparent round it) into every size in `src-tauri/icons/`. A full-bleed square stands smaller than other apps, because macOS shrinks it onto the grid |
| Window | FXR, 1440 by 900, at least 1024 by 700, identifier `io.kolkrabbi.fxr`, bundle target `app` only |
| Title bar | An overlay title bar, the title hidden, the traffic lights at 14, 20: the tabs' strip is the title bar, its empty parts move the window ([[../../documentation/01-frame/08-tabs\|tabs]]) |

## What it is and is not

| It is | It is not |
|---|---|
| The Editor and every other screen, unchanged | A second app with its own screens |
| Safari's engine (WebKit), not Chromium | Chromium: edges of a vector file differ, see section 6 |
| Its own storage: its `localStorage` and IndexedDB are not the browser's, so the library starts empty | Your browser's library. Sign in to bring the account's copy; the build has Sign in only when `VITE_FXR_API` is set while it builds |
| A way to write a render to a folder, with a queue | Signed or notarised: the bundle is `app` only, there is no .dmg |
| Rendering on while the window is hidden | A different renderer: a render is the same `render()` as the browser's, with another sink |

## 0. Prerequisites

- Rust and the Xcode command line tools. Full Xcode is not needed: the command line tools built and bundled the app.
- `pnpm install` done. `@tauri-apps/cli` is a dependency of the repo, so no global install.
- For the .mov and .mp4: a static arm64 ffmpeg that has `prores_ks` and `libx264` (section 3). PNG sequences need none.

## 1. Run it

| Step | Command | Result |
|---|---|---|
| 1 | `pnpm mac` | `tauri dev`: starts the web app on port 5179 (`beforeDevCommand` in `tauri.conf.json`) and opens a window on it. Devtools are on in this build. Closing the window stops the server |

The port is the app's own (5179, strict), so it does not collide with `pnpm dev`.

## 2. Build the app

`pnpm mac:build` runs `pnpm build` first (`beforeBuildCommand`), then bundles `dist/` into `src-tauri/target/release/bundle/macos/FXR.app`. Open it from Finder or `open <path>`. Devtools are off in this build. For the account's Sign in, set the Worker's address for the build: `VITE_FXR_API=https://fxr-api.kolkrabbi.io pnpm mac:build`.

### Install it

Drag `FXR.app` from `src-tauri/target/release/bundle/macos/` into Applications. From then on it opens like any app, from Spotlight, Launchpad or the Dock, and the repo folder is not needed to run it. It runs on this Mac as it is.

### When to build again

Only to pick up changes to the code. The installed app is a copy made at build time and does not follow the repo. Run `pnpm mac:build`, then drag the new `FXR.app` over the one in Applications. Its library and its remembered folder are kept, because they are stored by the app's identifier, not inside the app.

### What the build leaves on disk

Measured 2026-11-29 on this machine.

| On disk | Size | What it is | Safe to remove |
|---|---|---|---|
| `src-tauri/target/release/bundle/macos/FXR.app` | 27 MB | The app. This is all of it | Yes, once it is in Applications |
| `src-tauri/target/` | 4.0 GB | What Rust leaves from compiling: every crate's build output, kept so the next build is quick | Yes, at any time. The next `pnpm mac:build` compiles everything again and takes longer |

Both sit in a folder that is ignored by the repo, so neither is ever committed.

### Giving it to someone else

`FXR.app` is the same thing a developer puts inside a .dmg for people to drag to Applications. Two things are not set up here:

| Missing | Why it matters |
|---|---|
| Signing and notarising | Another Mac refuses to open an app that is not signed and notarised by Apple. Both need a paid Apple developer account |
| A .dmg | The bundle target is `app` only (`bundle.targets` in `src-tauri/tauri.conf.json`) |

## 3. Place ffmpeg

The .mov and .mp4 are written by an ffmpeg process the app starts. The app looks for it in this order: beside its own executable (`FXR.app/Contents/MacOS/ffmpeg`, where the sidecar lands), `/opt/homebrew/bin/ffmpeg`, `/usr/local/bin/ffmpeg`.

| Situation | What the Export window does |
|---|---|
| A sidecar was placed and the app rebuilt | Uses it first. The app carries its own ffmpeg |
| No sidecar, Homebrew's ffmpeg is installed | Uses Homebrew's. It works on this Mac only |
| No ffmpeg anywhere | ProRes 4444 and H.264 are disabled, with the line `Needs ffmpeg. See the Mac app's doc.` PNG sequence and WebM still work |

To carry one in the app, download a static arm64 ffmpeg (one from ffmpeg.martin-riedl.de was used), unzip it and run:

```
pnpm mac:ffmpeg ~/Downloads/ffmpeg
pnpm mac:build
```

The script (`src-tauri/ffmpeg-sidecar.mjs`) checks the file runs, is arm64 and links only to macOS's own libraries, warns if it lacks `prores_ks` or `libx264`, copies it to `src-tauri/binaries/ffmpeg-aarch64-apple-darwin` and writes `src-tauri/tauri.macos.conf.json` declaring it. It refuses Homebrew's own build, which links 18 Homebrew libraries and would not run on another Mac. Without the sidecar `pnpm mac:build` still builds, a 26.91 MiB bundle.

## 4. Render a video

In the Export window (the blue Export button at the top of the right rail, in the Editor, Labs and Morph) pick Format, Video. In the app the window adds a Codec row and a Folder row; Length, Rate and Warm up are the browser's ([[../../documentation/10-export/01-the-export-window|the Export window]]).

![[mac-export-window-prores-folder.png]]
*The Export window with the Mac app's Codec and Folder rows shown. A picture of the web build with the app's controls drawn in, not of the app's own window.*

| Codec | Writes | Alpha | Needs ffmpeg |
|---|---|---|---|
| PNG sequence | `<name>-00001.png`, `-00002.png` and on, in the folder. RGBA, or RGB when Frame fill is on | Yes, when Frame fill is off | No |
| ProRes 4444 | `<name>.mov`, 10 bit, Rec. 709 tagged | Yes, when Frame fill is off | Yes |
| H.264 | `<name>.mp4`, High profile, CRF 16, yuv420p, Rec. 709 tagged | No: clear areas come out black | Yes |
| WebM | `<name>.webm`, downloaded as in the browser | No: the fill is always painted | No |

| Setting | In the app |
|---|---|
| Folder | `Choose…` opens the Mac's folder picker. The path is kept in `localStorage` under `kolbox.export.folder.v1`, shown cut in the middle, and Export stays off until one is set (tooltip `Choose a folder first.`). It is not asked again |
| Scale | `@1x` to `@8x` for the three file codecs (WebM stays 1 to 3) |
| Frame fill | Offered for PNG sequence, ProRes and H.264 |
| H.264 sides | H.264 needs an even width and height. An odd side is cropped by one pixel, not scaled, and the window says `H.264 needs an even width and height, so it is written at W × H.` |
| Names | One file or sequence per region, no `.zip`. A name a line of this session already used in the same folder gets ` 2`, ` 3` so two presses do not write over each other |

### The queue

Export does not start a render in the window. It adds a line to **Renders**, under the preview, one line per file (Content `Every frame` adds one per frame). Lines render one after another.

![[mac-export-window-render-queue.png]]
*The Renders list under the preview, one line done, one running with its time left and one waiting, and Show in Finder in the foot. The web build with the app's controls drawn in, not the app's own window.*

| Part | What it does |
|---|---|
| Line | Name, `done / total` frames, and `Waiting`, the time left (`7 s left`, `1 min 20 s left`), `Done`, `Cancelled` or `Failed` |
| Cancel | On a waiting or running line. A running one stops within a frame; what is already on disk stays, so a cancelled .mov is partial and will not play |
| Foot | `Rendering done / total, N s left` for the running line. The time left is measured from frame 30 on |
| Show in Finder | In the foot once a line is done: opens Finder with that file selected |
| Stage | Says `Rendering…` while a line runs. A render reads the layers on the stage, not a copy, so an edit made now lands in the frames still to come. Nothing is locked |
| Dock | The Dock icon's progress bar follows the running line and goes when the queue ends. Set through Tauri; not seen on screen by the builders |

### While the window is hidden

A render goes on when the window is minimised, covered or on another Space, slower. The app turns off the page's background throttling, holds a user initiated activity so macOS does not nap it while a job is open, and the render waits on a zero timer instead of a frame callback, which a hidden WebKit never fires. A clip is decoded from its file rather than read off the video element, which a hidden WebKit left seeking for minutes ([[../../documentation/10-export/06-clocks|the clocks]]).

## 5. What differs from the browser

| What | In the app | What it costs |
|---|---|---|
| Video encoder, VP9 WebM | Present (VP9, AVC and HEVC; not AV1) | Nothing: WebM works as in Chromium |
| Record (`MediaRecorder` with `captureStream`) | Present for `video/webm;codecs=vp9` and mp4 | Nothing measured; a real recording was not run |
| Screen eyedropper (`EyeDropper`) | Absent: the button does nothing | The canvas eyedropper still works |
| Saving a still, an SVG or a PDF | A blob download through an anchor. Not measured in the app | If WebKit in Tauri drops it, those exports do nothing; check by hand. Renders do not use it |
| `window.open` | The Output window and the SVG previews open through it. Not measured | A second window may not open |
| Frame callbacks while hidden | Stop. Live sims freeze behind another window | Renders are not affected, see above |
| `/media/` same-origin proxy | None: the base is `https://r2.kolkrabbi.io/` and a stored `/media/` path is rewritten to it when the page loads | A file synced from the web shows its pictures; not walked with a real synced file ([[../../documentation/11-media/04-the-media-library|the media library]]) |
| Clip colours in a render | Decoded from the file, not drawn by the element | On one untagged SD clip a flat area read 239, 238, 127 from the element and 241, 232, 122 from the decoder |
| Vector edges | WebKit rasterises, Chromium does not | The same file through both: 0 of 30 frames equal by hash; the largest channel difference was 64, on anti-aliased edges, and alpha was equal |

## 6. Measured

All of it on 2026-11-29 on the machine the app was built on, in the release app unless it says Chromium. Disk was short, so several long runs were shortened; each says so.

| What | Result |
|---|---|
| Opens | To `#/home` with 0 console errors and 0 failed loads. 11 of 11 screens mount; 5 of 5 sampled presets draw |
| The tabs' strip (plan 77 10.2, self-report) | On 11 of 11 screens: top 0, 40 high, the page 900 high in a 900 high window (content under the title bar), the Home tab at 80 |
| Same file, same frames | In Chromium, 727 of 727 frame 30s equal across two renders (564 generative presets, 163 filters and kinetic presets). The app's PNG frames: 600 of 600 equal by SHA-256 between a run shown then hidden and a run minimised |
| 2160 by 2700, 60 fps, a plain shape, window hidden | PNG 3,600 files at 18.4 fps, ProRes 14.1 fps, H.264 26.1 fps. Visible, PNG paced at 55 to 61 fps |
| 2160 by 2700, 60 fps, the real file (reaction diffusion, a mesh engine, a clip, kinetic type) | 1.3 fps hidden for most of the run; 3.5 to 4 fps shown. The cost is the page, which rasterises each frame's SVG, not the native side |
| Minimised against shown, the real file | 0.9 fps against 1.3 |
| Memory at 2160 by 2700 | Peak 1,209 MB for PNG, 772 MB ProRes, 761 MB H.264 on the plain shape; 1,341 to 1,728 MB on the real file. Read as the app plus its WebKit processes' resident size, which overcounts: Activity Monitor's footprint of the web process read 528 MB when its resident size read 1,139 MB |
| Scale 8, 8640 by 10800 | 24 frames of the real file written in 0.81 s a frame, peak 4,350 MB. A plain shape for 30 frames: PNG 4.0 fps, ProRes 0.7, H.264 1.3, peak 5.7 GB. About 5 copies of a 356 MB frame are in flight. H.264 at that size is level 6.2, above its limit, so a player may refuse it |
| Per frame at 2160 by 2700 | Read the canvas 3 ms, send 11 ms |
| ProRes file | `ffprobe`: prores 4444, 2160 by 2700, 60 fps, 600 frames, 10.000000 s, `yuva444p12le`. QuickTime's decoder reports support, 0 errors |
| H.264 file | h264 High, yuv420p, 2160 by 2700, 60 fps, 600 frames, 10.000000 s, 37 MB. The clear area is black |
| ProRes against the PNG of the same frame | Largest difference 2 levels, 604 of 23,328,000 values off by more than 1, 581 of them on edges. ProRes is lossy; the colour conversion itself round trips exactly. The aim was 1 level and is not met |
| Queue | Three H.264 lines of 60 frames, the second cancelled at frame 20: the first and third finished, 60 frames each, 2.000000 s, in order |
| Cancel | A PNG cancelled at frame 50 leaves 50 files; a ProRes cancelled at 50 leaves a partial .mov |

Not run: the 3,600 frame ProRes and H.264 files (about 12 GB for ProRes), a render with the screen awake and the window never hidden, the Dock bar and Show in Finder on screen.

## 7. Verification

Two ways to check an app you built.

| Check | How | You should see |
|---|---|---|
| Opens clean | Launch it; open Export, Video | The Codec and Folder rows, and ProRes and H.264 enabled if ffmpeg is placed |
| A render | Choose a folder, 2 s at 30, PNG sequence, Export | A Renders line reaching `60 / 60` and `Done`; 60 PNG files in the folder |
| Self-report | `open -n --env FXR_SELFTEST=$PWD/_local/tmp/selftest.json src-tauri/target/release/bundle/macos/FXR.app` | The app walks the 11 screens and 5 presets and writes JSON to that path. Keep its window uncovered: a hidden window stops frame callbacks |

`FXR_SELFTEST` carries the output path; without it nothing extra is injected. `FXR_SELFTEST_RENDER=<json file>` and `FXR_SELFTEST_SINK=<json>` run the render and the file sink tests on top of it. After a change to `selftest.js` or the Rust side alone, `cargo build --release --features tauri/custom-protocol` in `src-tauri/` and running `target/release/fxr` is 30 s instead of a full bundle.

## Code map

| File | What it holds |
|---|---|
| `src-tauri/tauri.conf.json` | The window, the identifier, the dev address, `backgroundThrottling: "disabled"`, the overlay title bar (`titleBarStyle`, `hiddenTitle`, `trafficLightPosition`), bundle target `app` |
| `src-tauri/capabilities/default.json` | `core:default` and `core:window:allow-start-dragging`, which the strip's drag region needs |
| `src-tauri/src/lib.rs` | Window creation, the commands (`show_in_finder`, the self-report ones), the sink commands registered |
| `src-tauri/src/sink.rs` | The file sink: `sink_pick_folder`, `sink_ffmpeg`, `sink_open`, `sink_write`, `sink_close`, `sink_abort`, `dock_progress`; PNG workers, the ffmpeg pipe, the activity held while a job is open |
| `src-tauri/ffmpeg-sidecar.mjs` | `pnpm mac:ffmpeg` |
| `src-tauri/selftest.js` | The self-report, injected only with `FXR_SELFTEST` |
| `src/editor/shell/export/nativeSink.js` | `isMacApp`, `pickFolder`, `hasFfmpeg`, `dockProgress`, `showInFinder`, `nativeSink`; calls Tauri through `window.__TAURI_INTERNALS__`, no package |
| `src/editor/shell/export/renderQueue.jsx` | The queue and the `Rendering…` line over the stage |
| `src/editor/shell/export/WindowExport.jsx` | The Codec, Folder and Renders parts, drawn only in the app |
| `src/editor/params/clock.js` | `wallFrame`, a zero timer while hidden |
| `src/editor/compose/clipFrame.js` | A clip's frame decoded from the file |
| `src/App.jsx`, `src/editor/library/mediaLibrary.js` | `MEDIA_BASE` and the stored `/media/` rewrite |
| `package.json` | `mac`, `mac:build`, `mac:ffmpeg` |

## History

- 2026-11-29: the overlay title bar for the tabs; the self-report records the strip on each screen.
- 2026-11-29: the app and its three file codecs, the queue and the hidden render were built and measured in one day.
