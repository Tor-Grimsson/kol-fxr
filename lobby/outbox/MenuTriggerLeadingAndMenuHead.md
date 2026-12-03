# MenuTriggerLeadingAndMenuHead

**Filed:** 2026-12-03 → **kol-ds-ui**
**Entry:** `~/dev/projects/kol-ds-ui/lobby/inbox/MenuTriggerLeadingAndMenuHead.md`
**Ledger:** `~/dev/projects/kol-ds-ui/lobby/INDEX.md` — **the truth about this ticket**
**Last known:** 🔵 `filed`, synced 2026-12-03

## Why it went there
Plan 90 § 1.3, controls review gaps 2: Figma's rail head (logo, name, chevron, a menu headed by the logo at 40) needs a leading slot on MenuTrigger and a head on Menu. His ruling: every control comes from KOL; nothing is built locally meanwhile.

## What stays here
**Remainder here:** when it returns: plan 90 3.1 builds Home's header and menu on it, and RightRail's title menu drops its overrides.

## ✅ RETURNED — 2026-12-03 · kol-component@0.396.0

MenuTrigger takes leading, chevron and size; Menu takes head; new export MenuHead. Decided for review: the label keeps the UI text 11/16/500. Details in the Built block above.

**Remainder here:** bump kol-component 0.396.0 and kol-theme 0.241.0

## Adopted — 2026-12-03 (plan 90 W4, kol-component 0.399.0, kol-theme 0.243.0)

Adopted: Home's header is `MenuTrigger size="lg" leading chevron` with `Menu head` (`MenuHead`); RightRail's title menu and the effect type trigger dropped their overrides. Measured at 1440: button 32 tall, logo 24, menu 232 wide and 0 under, head logo 40.

**Remainder here:** none
