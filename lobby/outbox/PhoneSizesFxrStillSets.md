# The phone sizes and places fxr still sets on KOL's parts

**Filed:** 2026-12-31 → **kol-ds-ui**
**Entry:** `~/dev/projects/kol-ds-ui/lobby/inbox/PhoneSizesFxrStillSets.md`
**Ledger:** `~/dev/projects/kol-ds-ui/lobby/INDEX.md`, **the truth about this ticket**
**Last known:** 🟢 `closed` 2026-12-31

## Why it went there
KOL owns every UI part fxr draws, and fxr still has 28 phone rules that size or place KOL's parts. The ticket lists each one; how to fix it is KOL's call (plan 122, 3.1).

## What stays here
Nothing until it returns. fxr builds nothing for it.

**Remainder here:** when it returns, bump and retire fxr's phone rules (`src/editor/kolbox.css`, `src/editor/phone/phone.css`) to `_local/retired/`.

## ✅ RETURNED: 2026-12-31

🟢 `closed` in kol-ds-ui, kol-component 0.485.0, kol-theme 0.319.0, kol-shell 0.195.0. The 28 answers are in the ticket under Answers. KOL now draws 2, 5, 6, 7, 8, 17, 20, 23, 24, 25, 26, 27 and 28; 1, 4, 9 to 16, 18, 19 and 22 were not needed; 3 and 21 stay fxr's. BREAKING: every field is 16 on 20 on mobile, the fields between arrows too.

**Owed here now:** Bump the three packages. Take out the rules KOL now draws (rule 26 with them), write `data-phone-bars-hidden` in place of `data-phone-look` in `Stage.jsx` and `WorkRandomiser.jsx`, and pass `transport={false}` in Morph's phone timeline. Rules 3 and 21 stay.

The ticket: `~/dev/projects/kol-ds-ui/.kol/llm-context/lobby-history/done/PhoneSizesFxrStillSets.md`.

## Done here: 2026-12-31

Plan 124: the rules are out but for 3 and 21. Nothing is owed.
