---
title: Overview
type: index
status: active
updated: 2026-12-31
verified: 2026-11-29
description: What kol-fxr is today, its 12 screens and their addresses, the stack, how it ships, where things are in the repo, and the map of this vault.
tags:
  - project/kol-fxr
  - domain/architecture
  - editor/screen
aliases:
  - overview
  - kol-fxr
  - readme
  - 00-overview
sources:
  - src/App.jsx
  - src/editor/KolboxView.jsx
  - src/main.jsx
  - package.json
  - vite.config.js
  - vercel.json
  - api/wrangler.toml
  - scripts/docs.check.mjs
related:
  - "[[01-repo-map|repo map]]"
  - "[[02-names-and-icons|names and icons]]"
  - "[[03-ui-fxr-still-draws|UI fxr still draws]]"
  - "[[../01-frame/INDEX|frame]]"
  - "[[../02-home-and-library/INDEX|home and library]]"
  - "[[../03-files-and-accounts/INDEX|files and accounts]]"
  - "[[../16-construction/INDEX|construction]]"
  - "[[../17-phone/INDEX|phone]]"
  - "[[../../operations/INDEX|operations]]"
  - "[[../../operations/04-gates/INDEX|gates]]"
  - "[[../18-research/INDEX|research]]"
---

# Overview

fxr is Kolkrabbi's own tool for making images, motion, type and documents in the browser, at `fxr.kolkrabbi.io`. It is one web page with 12 screens, each a place for one kind of work, all drawn on one frame: the same switcher at the left, rails, dock and menus.

Everything you make is a file in one library, kept in the browser and, signed in, on an account. A file has one of 8 kinds, and each kind belongs to one screen. The editor that draws a file as layers is one screen of the 11, the Editor tile.

On mobile, a phone or a tablet held upright, the app swaps to screens made for a finger. It is one build on Vercel, with a small Cloudflare Worker beside it for accounts and sync.

![[overview-the-app-strip-on-the-editor.png]]
*The Editor on a desk: the switcher at the far left (the wave mark, File, Home and Settings), then the left rail, the canvas with its dock, and the right rail.*

## The 11 screens

One row each, in the order of the app's list of screens. Only Home and the Editor have a tile on the switcher; the others open from the wave mark's main menu (its Screens row) and from Home. The address is what follows the `#` in the browser's address bar.

| Tile | Address | What it is | Section |
|---|---|---|---|
| Home | `#/home` | Your own files: places, folders, Create, Open file | [[../02-home-and-library/INDEX\|Home and Library]] |
| Editor | `#/editor` | The design editor: pages, frames, layers, paints, tools | [[../04-editor/INDEX\|Editor]] |
| Media | `#/media` | The media buckets as a page | [[../11-media/INDEX\|Media]] |
| Library | `#/library` | The examples the app ships, on seven tabs | [[../02-home-and-library/INDEX\|Home and Library]] |
| Labs | `#/labs` | The bench for one generator or effect | [[../05-generative/INDEX\|Generative]] |
| Morph | `#/morph` | Steps between looks | [[../05-generative/INDEX\|Generative]] |
| Randomiser | `#/randomiser` | A short flow that rolls a generator or an effect | [[../05-generative/INDEX\|Generative]] |
| Write | `#/write` | Documents: Text, and Code with Markdown | [[../13-write/INDEX\|Write]] |
| Type | `#/type` | The type lab: letters built from a centre line and a nib | [[../14-type/INDEX\|Type]] |
| Generate and Tune (tools in the Editor; `#/tune` converts an old file) | `#/tune` | Builds a form from measures or rules, or rebuilds one from circles and straight lines | [[../15-tuner/INDEX\|Generate and Tune]] |
| Deck | `#/deck` | Slides: a deck of 1920 by 1080 slides | [[../19-decks/INDEX\|Decks]] |

The switcher holds the wave mark at its head, the Editor and Home tiles, and Settings at its foot. [[../01-frame/01-app-strip-and-addresses|Switcher and addresses]] lists every address and sub-address.

## What every screen shares

| Shared | What it is | Where it is written |
|---|---|---|
| The frame | The switcher, the two rails, the dock, the menus under the wave mark, Cmd+K, the shortcuts, windows, Dark, Light and System | [[../01-frame/INDEX\|Frame]] |
| One library | Every file of every screen, with folders, Trash, stars and versions; Home lists yours, the Library the shipped examples | [[../02-home-and-library/INDEX\|Home and Library]], [[../03-files-and-accounts/INDEX\|Files and accounts]] |
| One account | Optional. Signed in, the library syncs through the Worker; signed out, it stays in this browser | [[../03-files-and-accounts/04-the-account\|The account]] |
| One construction style | The six marks Type, Generate and Tune draw every guide, joint and measure with | [[../16-construction/INDEX\|Construction]] |
| Mobile's own screens | Home, Files, Media, Settings, signing in and a design file | [[../17-phone/INDEX\|Mobile]] |

## The map of this vault

The subject is these documentation pages, 21 sections in the order the app is met. The machinery is the operations pages, 5 entries: [[../../operations/INDEX|operations]]. Counts include INDEX files.

| # | Section | What it holds | Docs |
|---|---|---|---|
| 00 | This page, [[01-repo-map\|the repo map]], [[02-names-and-icons\|names and icons]] and [[03-ui-fxr-still-draws\|UI fxr still draws]] | What fxr is, where its code is, each feature's name, icon and words, and the parts not yet from KOL | 4 |
| 01 | [[../01-frame/INDEX\|Frame]] | What every screen shares | 8 |
| 02 | [[../02-home-and-library/INDEX\|Home and Library]] | Your files, and the shipped examples | 5 |
| 03 | [[../03-files-and-accounts/INDEX\|Files and accounts]] | A file, saving, versions, the account, every storage key | 7 |
| 04 | [[../04-editor/INDEX\|Editor]] | The Editor | 10 |
| 05 | [[../05-generative/INDEX\|Generative]] | Loops, generate styles, Labs, the Randomiser, Morph | 10 |
| 06 | [[../06-effects/INDEX\|Effects]] | The filter chain, the three tiers, Layer Effects | 10 |
| 07 | [[../07-parameters-and-binding/INDEX\|Parameters and binding]] | Schema, bind dots, sources, expressions | 4 |
| 08 | [[../08-motion/INDEX\|Motion]] | Camera, transport, timeline, keyframes | 4 |
| 09 | [[../09-type-layers/INDEX\|Type layers]] | Text, kinetic type and Para Type as layers | 4 |
| 10 | [[../10-export/INDEX\|Export]] | Sizing, formats, batch, record, clocks | 8 |
| 11 | [[../11-media/INDEX\|Media]] | Pictures, clips and the camera; the Media screen | 5 |
| 12 | [[../12-patches/INDEX\|Patches]] | Monitor patches as files, and how one goes to Monitor | 2 |
| 13 | [[../13-write/INDEX\|Write]] | Text and Code, the page, a document as a file | 6 |
| 14 | [[../14-type/INDEX\|Type]] | The type lab | 10 |
| 15 | [[../15-tuner/INDEX\|Generate and Tune]] | System, rules from criteria, Tune, the Tune effect, LYR files | 11 |
| 16 | [[../16-construction/INDEX\|Construction]] | The six marks | 1 |
| 17 | [[../17-phone/INDEX\|Phone]] | The phone's screens | 4 |
| 18 | [[../18-research/INDEX\|Research]] | Three records from 2026-07 and the 22 generative motion notes, kept as written | 27 |
| 19 | [[../19-decks/INDEX\|Decks]] | Slides as a file kind | 2 |
| 20 | [[../20-navigation/INDEX\|Navigation]] | The app walked as a user on a phone | 5 |

[[../INDEX|The documentation index]] has the same map with each section's status.

## How it ships

fxr is one build on Vercel, with a small Cloudflare Worker beside it that holds accounts and the synced library. Without the Worker the library stays in the browser and Sign in says accounts are not set up. Pictures and clips from the media buckets come through the app's own address, so filters and export can read them.

[[../../operations/01-services/INDEX|Services]] has the Worker's routes and tables.

## How these docs are kept true

A doc is corrected in the same change as the code it describes. A check reads the whole vault against the code and fails on a broken link, a missing key or a path that does not exist. It is one of the gates that closes a piece of work: [[../../operations/04-gates/INDEX|gates]].

## Build notes

### The stack

Read from `package.json`. The scripts run with pnpm.

| Part | Choice | Version |
|---|---|---|
| Framework | React | ^19.2.8 |
| Router | react-router-dom, only to split `/output` from the app | ^7.18.2 |
| Bundler | Vite with `@vitejs/plugin-react` and `vite-plugin-svgr` | ^8.2.1 |
| Styling | Tailwind with `@tailwindcss/vite`, over the KOL theme and `src/editor/kolbox.css` | ^4.3.3 |
| Package manager | pnpm | |
| Worker | Cloudflare Worker and D1, with wrangler | ^4.148.0 |
| Design system | The `@kolkrabbi/kol-*` packages, from npm, pinned exact | 10 packages |

The 10 KOL packages with their pins, and the notable dependencies, are in [[01-repo-map|the repo map]].

### Hosts and build

One build, two services. `package.json` has one `build` script (`vite build`) and no library build.

| | App | Worker |
|---|---|---|
| Where | Vercel, `fxr.kolkrabbi.io` | Cloudflare, `kol-fxr-api` at `fxr-api.kolkrabbi.io` |
| Source | `src/main.jsx`, then `src/App.jsx` | `api/src/index.js` over D1 `kol-fxr` |
| Build or deploy | `pnpm build` makes `dist/`; Vercel builds on a push to `main` | `pnpm api:deploy` |
| Holds | The editor and every screen | Accounts, the synced library, versions |

The Worker is reached only when `VITE_FXR_API` names it; without it the library stays in the browser and Sign in says accounts are not set up. The `/output` route is part of the same build. Media comes through a same-origin `/media` rewrite (`vercel.json`; `vite.config.js` in dev), because the bucket sends no cross-origin headers and a picture loaded from it directly would taint every filter and export.

[[../../operations/01-services/INDEX|Services]] has the Worker's routes and tables.

#### Decisions that hold

| Decision | What it means |
|---|---|
| One editor repo | New editor work lands here; older prototypes are sources, not codebases |
| The editor is this repo's source | Copied in on 2026-11-27 from the design system's editor package (0.49.1) and changed here. Nothing is published from here |
| The design system is consumed, not linked | KOL packages arrive by version bump, pinned |
| A neutral editor, the user's own colours | fxr ships no brand colours and reads no colour from CSS: palettes, the pattern's swatches and the generator work from the hex the user sets, and a new file starts neutral. A file saved with the old brand colour names opens in their hex (`src/editor/color/legacyColors.js`). His ruling 2026-12-16, ticket ColourOwnSwatches-fxr |
| Re-skin an engine, never swap the interface | Taking a feature from a prototype means porting its engine and restyling it |
| Shape editing before effects | Effects and image fills are additive, never baked into the core |

### Where things are in the repo, and the proof page

[[01-repo-map|The repo map]] counts every folder of `src/` (16 folders, 901 files with the 8 loose ones), tables what is outside it, and names the proof page at `#/dev/construction`.

### The docs check

`pnpm docs:check` reads the whole vault against the code. It finds a backticked path that does not exist, a link that does not resolve, a missing frontmatter key, a route, switcher tile or storage key named nowhere, and the retired words. It exits 1 on any finding. It is one of the gates that closes a piece of work: [[../../operations/04-gates/INDEX|gates]].

A doc is corrected in the same change as the code it describes. Every doc names the code it was read from in `sources:` and the day it was checked in `verified:`.

### Code map

| File | What it holds |
|---|---|
| `src/main.jsx` | The entry that mounts the app |
| `src/App.jsx` | The router, the old paths, the host's pages, the account |
| `src/editor/KolboxView.jsx` | The list of screens (`SPACES`, whose `switcher` entries the switcher draws), the hash routing, the Option and digit keys |
| `package.json` | Scripts and pinned dependencies |
| `vite.config.js`, `vercel.json` | Plugins and the `/media` proxy; the rewrites on the live host |
| `scripts/docs.check.mjs` | The docs gate |
