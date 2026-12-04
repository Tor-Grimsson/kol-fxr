# Handoff — 2026-12-04 02:05

## Goal of the current arc
He opened the running app for the first time after plan 91 and found it does not match Figma where he looked. Every point he raised is written into plan 93 (`.kol/llm-plan/93-home-head-by-the-numbers.md`), DRAFT, nothing built. The arc is to build plan 93 by laying his pictures over the built screens and measuring, not by reading them by eye.

## Last actions taken (causal trail, newest first)
- Plan 93 W5 written (TALK): a "util" library file whose cover component every file instances and sets as its thumbnail from Cmd+P; my reading of his words is in the plan, his to correct.
- Plan 93 W4 written: the hand cursor on the canvas comes from `cursor: 'pointer'` in `BackgroundLayer`, `src/editor/compose/LayerRenderer.jsx:822`.
- Plan 93 W3 written: the play triangle (KOL's `play` icon, drawn at 32 in `src/editor/ui/RightRail.jsx:110`) wants corners rounded 1.
- Plan 93 W2 written: the rail row of the place on screen is not lit (`src/editor/ui/NavRow.jsx` marks, never fills); Recents is drawn with a folder's top where Figma gives it its own; every place is to be opened and compared.
- Plan 93 W1 written: Home's title button hugs its word where Figma's fills the row with a gap (`src/editor/ui/HomeRail.jsx:127` to `144`); the Home menu was never laid over Figma's.
- His pictures saved as `_local/tmp/037-plan-93-references/01` to `13`.
- Dev port moved to 5165: `port: 5165` in `vite.config.js`, and the local invite link in `scripts/invite.mjs`.
- Session opened with `/ag-init`.

## Current state / open decision points
- Plan 93 is DRAFT. He said "log it" for every point and has not said build.
- Plan 93 2.2 needs his ruling before it is built: what fxr's create buttons and tabs are on Recents (Figma's are its own file kinds and shared lists).
- Plan 93 W5 is TALK: 5.1 (what fxr has of components, instances, variables, styles, library publishing, sync, Cmd+P, thumbnail) can be read without a ruling; 5.2 waits on him.
- Still standing from the earlier handoff (01:21): no ticket filed to kol-ds-ui for plan 91's inline fixes; plan 92 3.1 waits on those tickets; the unruled decisions listed there.
- Three KOL packages are behind: kol-framework 0.74.1 to 0.75.0, kol-icons 0.76.0 to 0.77.0, kol-theme 0.248.0 to 0.251.0. Not bumped.
- Docs not touched for the port change; no doc names the old port.

## Next intended action
- On his word to build: plan 93 in order, W1 first. Each phase starts with the overlay of his picture on a capture from `vite preview`, the table of differences, then the fix.

## Working memory not yet in AGENT-CONTEXT
- He is angry and worn out. Replies: a line or two, plain words, no explanations he did not ask for, no caveats. "log it to /p" means write it into the plan and say where; nothing else.
- His standing complaint about plan 91: it was closed on captures and read numbers, and nobody clicked around. Plan 93's law is the overlay, and 2.3 is the click-through.
- The lobby watch was started in the background for this session (`~/.dotfiles/bin/lobby --watch --once`); a new session starts its own.
- Why 5173 looked busy: the dev server listens on all addresses, so it took 5173 while another app held `localhost:5173`. Browser storage under `localhost:5173` (drafts, local library, sign-in) does not follow to 5165.
- A background search of kol-theme's CSS hung past two minutes this session (a `**` glob over `node_modules`); search a named file there instead.
