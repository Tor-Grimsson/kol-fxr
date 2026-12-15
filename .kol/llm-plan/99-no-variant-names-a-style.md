# Plan — No variant names a Style

**Raised:** 2026-12-13, the user, in kol-ds-ui: *"ok then lets do that? and you just work both repos and make a session log at fxr when ur done then we run the checks and see whats left?"* The work is KOL's ticket `lobby/inbox/NoVariantKolbox.md` and KOL's plan-2026-12-13-tracker-to-green W3.
**Status:** built 2026-12-13, NoVariantKolbox closed after the app ran clean in both Styles. Open: kol-component 0.442.0 and kol-shell 0.163.0 unpublished, and KOL's checks, on his word.
**Shape:** W › phase › list.
**Laws carried:** A variant is a job, never a look; no `variant="<theme>"` (KOL ARCHITECTURE §8, `docs/documentation/00-overview/06-one-system.md`). Every swap draws exactly what `variant="kolbox"` drew. Nothing is deleted: the alias branches leave KOL for `_local/retired/`. Gates and checks run last, only on his yes (KOL ARCHITECTURE §11). No middot.
**How a phase closes:** the acceptance line first, then the gates and the KOL tracker on his yes at the end.

## The cause

KOL dropped every `variant="kolbox"` inside its own tree and kept the word as an alias so fxr would not break. fxr still writes it 310 times, so the alias cannot leave KOL, and 40 of KOL's 48 failing components fail only for accepting it.

## W1 — fxr names the job

### 1.1 — fxr takes the current KOL packages — ✅ built 2026-12-13
- Bump fxr's `@kolkrabbi/*` to latest (kol-component past 0.440.0, which has `joined`, `docked`, `rail` and `fused`).
- **Acceptance:** `pnpm outdated "@kolkrabbi/*"` lists nothing.

### 1.2 — Every use swapped for its job name — ✅ built 2026-12-13
- Each `variant="kolbox"` replaced per the ticket's table, by the component it sits on; the two comments reworded.
- **Acceptance:** `grep -rn 'kolbox' src` finds no `variant` prop set to `kolbox`.

## W2 — KOL drops the alias

### 2.1 — The alias leaves every component (BREAKING) — ✅ built 2026-12-13, unpublished
- Each component's check for `kolbox` or `folio` goes (37 files, the old copies in kol-ds-ui `_local/retired/208-theme-word-alias/`); the 48 ledger rows leave; kol-component 0.442.0 and kol-shell 0.163.0 bump; publish waits on the checks. kol-website's foundry page (12 uses) swapped too (NoVariantWordsWebsite, closed).
- **Acceptance:** `grep -rn "'kolbox'" packages/*/src` in kol-ds-ui finds no variant alias; fxr runs on the published versions.

### 2.2 — The ticket closes — ✅ 2026-12-13
- NoVariantKolbox moves to `done/` in fxr's lobby with KOL's receipt updated.
- **Acceptance:** the fxr ledger row reads 🟢.
