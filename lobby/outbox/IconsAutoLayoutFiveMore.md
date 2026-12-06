# IconsAutoLayoutFiveMore

**Filed:** 2026-12-05 → **kol-ds-ui**
**Entry:** `~/dev/projects/kol-ds-ui/lobby/inbox/IconsAutoLayoutFiveMore.md`
**Ledger:** `~/dev/projects/kol-ds-ui/lobby/INDEX.md` — **the truth about this ticket**
**Last known:** 🟢 `closed`, synced 2026-12-05

## Why it went there
Plan 95 1.7 built every control of Figma's Auto layout section; five of them draw the nearest KOL icon, not Figma's (Resize to fit, the gap's, the two padding fields', Individual padding).

## What stays here
**Remainder here:** none until it returns. On return: swap the five names in `src/editor/shell/properties/AutoLayout.jsx`.

---

## ✅ RETURNED — 2026-12-05 · kol-icons 0.80.0

🟢 `closed` in **kol-ds-ui** — `resize-to-fit`, `gap-between`, `padding-horizontal`, `padding-vertical` and `padding-individual`, each measured against his picture 15 (sizes in the build note). `resize-to-fit` is no longer an alias of `contract-cross`. `padding-individual` is drawn as measured, four loose sides, which differs from the ticket's description. Confirmed on the registry and in the 0.80.0 changelog 2026-12-05.
**Remainder here:** none — adopted 2026-12-05 on kol-icons 0.80.0: the five names are in `src/editor/shell/properties/AutoLayout.jsx`; 18 of 18 controls still change the frame (`_local/tmp/048-plan-95/al2.mjs`).
