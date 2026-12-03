# Modal confirm: the cancel button has no ground

**Filed:** 2026-12-02 → **kol-ds-ui**
**Entry:** `~/dev/projects/kol-ds-ui/lobby/inbox/ConfirmCancelHasNoGround.md`
**Ledger:** `~/dev/projects/kol-ds-ui/lobby/INDEX.md` — **the truth about this ticket**
**Last known:** 🟢 `closed` · 2026-12-02 — kol-component 0.395.0: the confirm's cancel is tone secondary (Modal.jsx:221)

## Why it went there
The confirm's buttons are drawn in the DS's `Modal.jsx`; no local shims.

## What stays here
**Remainder here:** when it returns: bump kol-component, check "New file" on the desk's restore prompt has a ground (plan 79 3.2).

## ✅ RETURNED — 2026-12-02 · 0.395.0

Confirm/prompt/form cancel now tone=secondary (Modal.jsx:221) — a grounded second action in every theme; kol-component 0.395.0 live.

**Remainder here:** none — closed 2026-12-03: an old ticket, every bump it names is long past and the code it pointed at was rebuilt since. Was: bump 0.395.0

## ✅ ADOPTED — 2026-12-02

kol-component pinned 0.395.0 (kol-theme 0.240.0 with it).

**Remainder here:** none.
