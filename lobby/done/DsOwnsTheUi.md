# DsOwnsTheUi — fxr's ARCHITECTURE says the DS owns what fxr draws

**Staged:** 2026-12-09, from kol-ds-ui (plan-2026-12-08-ds-owns-the-ui 1.2)
**Change:** one law in fxr's `.kol/llm-context/ARCHITECTURE.md` §2, the same as kol-ds-ui's new §10.

## The problem

His words, 2026-12-08: "I thought DS owned the chrome fxr ownedd the engine?", then "that is fucked up, yes it needs to be documented!". Neither repo wrote it down. fxr's §2 says the editor consumes the published DS and nothing about who owns a window, so fxr built its settings window (`WindowSettings`, a `ModalDialog` with Settings, Shortcuts and About) and its shortcuts search (`WindowShortcuts`) itself, and no other app has them.

## The fix

- §2 gains, verbatim in substance: every part fxr draws (a window, rail, menu, control, its frame) is the DS's; fxr owns the editor's engines (state, stores, render loops, its data) and the wiring that hands them to DS parts. A part fxr needs and the DS lacks is a ticket to kol-ds-ui, built there, then consumed; fxr's own copy of a DS part, or its own window built from DS atoms, is a defect.
- What fxr draws itself today is listed in kol-ds-ui (plan-2026-12-08-ds-owns-the-ui 1.3); tickets follow on his ruling, the settings window and the shortcuts sheet first (`ShortcutsSheetFromKol`, and the settings ticket when the DS window is built).

## Definition of done

- [x] fxr's ARCHITECTURE §2 carries the law (grep "owns the editor's engines" or the same sentence).

## 🟢 Closed — 2026-12-09, kol-fxr

fxr's `.kol/llm-context/ARCHITECTURE.md` §2 carries the law with his 2026-12-08 words; `grep "owns the editor's engines"` finds 1. §2's "no round-trip tickets" and AGENT-CONTEXT's two "no DS tickets for editor work" lines now say it is superseded; the text before is in `_local/retired/094-architecture-before-ds-owns-the-ui/`.
