# Plan — The website opens on Home, at the plain address, without tabs

**Raised:** 2026-12-03, the user, on the live `fxr.kolkrabbi.io/#/home/start` (the app carousel on a desk). Points verbatim: *"I thought we talked about this? didnt we decide this wasnt a good idea?"*, *"also why is this the home url? instead of just fxr.kolkrabbi.io?"*, *"wrap to /p"*, *"also tabs should ONLY be in the app NOT website"*, *"ok but if your not logged in then what happens on home?"*, *"no we should not auto load the app for unsigned in. we should have a landing page, saying, blablab this is fxr. and \"do you want a demo\" or something they can test a sandboxed version?"*.
**Status:** BUILT — 2026-12-03, in code on his word ("get everything done, code not figma"). Open: his pick of the landing's words, pictures and look (1.0, built as a proposal).
**Shape:** W › phase › list.
**Laws carried:** plan 79 0.1 (his word 2026-12-02): a phone opens on Recents, the carousel only on its first visit and from the main menu's Landing; this plan carries it to the desk for someone signed in, and gives someone signed out a landing page and a sandboxed demo instead of the app (his word 2026-12-03), replacing plan 63 8.1's "the bare address opens the landing on every device" (2026-11-28). The hash stays the app's router: every other screen keeps its `#/...` address. Nothing deleted; the carousel stays, reached from the main menu's Landing.
**How a phase closes:** measurable acceptance line first; `pnpm build`, `pnpm checks`, `pnpm docs:check` green; Playwright on `vite preview` at 1440 by 900 and 390 by 844.

## What there is, read 2026-12-03

| | |
|---|---|
| The bare address | `src/editor/KolboxView.jsx:114`: a desk goes to `/home/start` (the carousel) every load; a phone to `/home` after its first visit. Line 115 writes the chosen hash into the address with `history.replaceState`, so the plain domain never stays plain |
| The carousel | `#/home/start` on a desk is drawn by `src/editor/pages/Home.jsx:591`; the main menu's Landing row goes there (`src/editor/ui/MenuMain.jsx:22`) |

## W1 — Opening fxr

### 1.0 — Signed out, the bare address is a landing page, not the app — ✅ built 2026-12-03 (landing words, pictures and look: a proposal for his pick)
- Someone not signed in does not get the app on load. The plain address draws a landing page: what fxr is, a few pictures of it, Sign in, and a way to try it ("Try the demo" or similar). The words, pictures and look are his (TALK): drawn on the canvas for his pick before it is built.
- **Acceptance:** his word on the landing; then, signed out at 1440 and 390, a fresh load of `/` draws the landing with 0 app screens mounted (no rails, no canvas), Sign in opens the Sign in window, and the demo button opens the demo (1.0b); 0 console errors.

### 1.0b — The demo is a sandbox — ✅ built 2026-12-03
- The demo is the full app on a throwaway library: the 14 example files to start from, everything made kept only for that visit (nothing written to the browser's own library, nothing synced), with a bar saying it is the demo and offering Sign in. Leaving it returns to the landing. Signing in from the demo starts on the account's own library; the demo's work is not carried across (decided 2026-12-03: it is a sandbox).
- **Acceptance:** signed out, opening the demo draws Home with the 14 examples; a file made in it is gone after a reload (the landing again) and the browser's stored library reads unchanged before and after; the demo bar shows on every screen; Sign in from the bar opens the Sign in window; 0 console errors.

### 1.1 — Signed in, the bare address opens Home — ✅ built 2026-12-03
- Signed in, a load of the bare address (desk or phone) opens Home on Recents, not the carousel. The carousel stays at `#/home/start`, reached from the main menu's Landing; a phone keeps its plan 79 behaviour (carousel on the first visit only).
- **Acceptance:** signed in, at 1440 by 900, a fresh load of `/` draws Home's Recents with 0 carousel cards, on a first visit and on every later one; the main menu's Landing draws the carousel; at 390 by 844, plan 79 0.1's acceptance still passes; 0 console errors.

### 1.2 — Home's address is the plain domain — ✅ built 2026-12-03
- The bare address is not rewritten: the landing (signed out) and Home (signed in) leave `fxr.kolkrabbi.io` as it is. Any other screen writes its `#/...` as now, and going to Home clears it back to the plain domain. Typed or shared `#/home` and `#/home/start` still open their screens.
- **Acceptance:** at 1440 and at 390, a fresh load of `/` leaves `location.href` with no `#`; opening the Editor writes `#/editor`; going to Home from it leaves no `#`; back and forward move between the two; loading `/#/home` and `/#/home/start` draws Home and the carousel; 0 console errors.

## W2 — Tabs are the Mac app's

### 2.1 — The website draws no tab bar — ✅ built 2026-12-03
- The document tab bar (`src/editor/tabs/TabsDocument.jsx`) is drawn only in the Mac app (the Tauri build, `window.__TAURI_INTERNALS__`, already read there for the window buttons). On the website the screen starts at the canvas; one file is open at a time, opening another from Home replaces it, and the left rail's Home icon goes back. The Mac app's tabs stay as they are.
- **Acceptance:** on the website at 1440, 0 tab bars on Home, the Editor, Type, Write, Tuner and Monitor; opening a second file from Home shows it and no first-file tab exists anywhere on screen; the left rail's Home icon draws Home; with `__TAURI_INTERNALS__` stubbed, the tab bar draws as now with its tabs; 0 console errors.

## Order
1.0 (his) → 1.0b → 1.1 → 1.2 → 2.1. Docs: `docs/documentation/01-frame/01-app-strip-and-addresses.md` and `02-home-and-library/01-home.md` updated in the same change.

## Results — 2026-12-03

Measured with Playwright (Chrome) on `vite preview` of a build with `VITE_FXR_API` set to a stubbed account server, at 1440 by 900 and 390 by 844. Pictures: `_local/tmp/045-working-pictures/032` to `040`. Gates: `pnpm build`, `pnpm checks` and `pnpm docs:check` (131 docs) green.

- **1.0 (a proposal).** Signed out, a fresh load of `/` draws the landing (`src/landing/Landing.jsx`) with 0 app parts mounted (frame, screen, canvas, rails) at 1440 and 390; Sign in opens the Sign in window and Escape closes it; 0 console errors. Words, pictures (the apps' own stills: Home, Labs, Monitor, Type, Write, Tuner) and look (kolbox ground, Inter and JetBrains Mono, the accent button) are his to change. The door is `src/landing/boot.js`, called from `src/main.jsx`; the landing does not load the app's code.
- **1.0b.** Try the demo draws Home with 14 examples (1440 and 390). A file made in it (Duplicate) makes 15; after a reload the landing is back, the browser's localStorage reads the same as before the demo, and the IndexedDB list is unchanged; a second demo starts at 14 again. The demo bar shows and is not covered on all 12 desk addresses tried (Home, Editor, Labs, Morph, Randomiser, Library, Media, Monitor, Write, Type, Tuner, the carousel) and 5 phone ones. Sign in from the bar goes to `/?signin` with the Sign in window open. 0 console errors.
- **1.1.** Signed in at 1440, a fresh load of `/` draws Home's Recents with 0 carousel cards, on the first and the second load; the main menu's Landing draws the carousel (9 cards). At 390, the first load draws `#/home/start` (4 cards) and the second Recents with 0 cards (plan 79 0.1 holds; the address is now plain). 0 console errors.
- **1.2.** At 1440 and 390 a fresh load of `/` leaves `location.href` with no `#`. The strip's File writes `#/editor`; its Home leaves no `#`; Back goes to `#/editor`, Forward to the plain address. `/#/home` draws Home (written back as the plain address); `/#/home/start` draws the carousel. 0 console errors.
- **2.1.** On the website at 1440, 0 tab bars on Home, Editor, Type, Write, Tuner, Monitor and Labs; opening a second file from Home shows it with 0 tabs on screen; the strip's Home draws Home. With `__TAURI_INTERNALS__` stubbed, the tab bar draws with its tabs (1 bar, Home and the open file). 0 console errors.

Decided for review:
- A build with no account server named (a local `pnpm dev`) and the Mac app open the app as before: no one can be signed out there. Only the website with accounts gets the landing.
- Signed out, every app address (`#/editor` and the rest) draws the landing and the address goes plain; `/docs` and `/output` are not behind it. A signed-out visitor's own browser library is not shown; it comes back when they sign in.
- The demo's Sign in (the bar's, and the app's own Sign in rows inside the demo) leaves for the landing's Sign in window, so nothing in the sandbox can reach the account.
- The demo bar sits where the tab bar stood on a desk (32 high, the accent tint) and in the phone's empty top 47.
