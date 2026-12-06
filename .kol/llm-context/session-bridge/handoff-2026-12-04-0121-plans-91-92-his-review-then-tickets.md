# Handoff — 2026-12-04 01:21

## Goal of the current arc
fxr follows his references (Figma for the frame, Figma Slides for decks, Glyphs for Type), measured from his screenshots, built locally first; tickets to kol-ds-ui only after he has seen it looking right. Plans 91 (code) and 92 (Figma file `fxr--kol`) are both CLOSED.

## Last actions taken (causal trail, newest first)
- Closing Figma fixes in `fxr--kol`: Present's tagline position, Preview's head glyphs, the deck's lit Background segment. Pictures 067, 068, 070, 071 retaken.
- Three audit errors marked settled in plan 92, because the code follows plan 91's measured references: Type's left bar rows touch (Glyphs), the selected slide's backing is `oq/40` (Figma Slides).
- Plan 92 phases 1.1, 1.2, 2.1, 2.2 built by the Figma builder: Home, File, Type redrawn; new screens for Type's Font tab, Deck, New slide, play menu, Preview, Present.
- Session log written: `session-log/2026-12-04-follow-the-reference-plans-91-92.md`.
- Plan 91 built, double checked by two independent readers, fix round done, closed.

## Current state / open decision points
- He has NOT looked at the running app. His last question was whether the app now looks like Figma; the answer given: mostly, with the misses listed under "The double check" in plan 91.
- No ticket filed. Every inline fix to a KOL control is in the table at the foot of plan 91 and in `scripts/controls.allow.json`.
- Plan 92 3.1 (KOL library masters in Figma) waits on those tickets shipping.
- Still open in Figma: SelectionBox X and Y stay text labels (KOL's LabeledControl is at least 24 high, the row is 16); two `raw-label` audit errors stand with that reason.
- Decisions I made without his word, not yet ruled: Shift+I opens Inserts (hint toggle moved to Shift+Alt+I); "Draft saved" wording; Shift+Space opens Preview; dock names Pen and Ellipse kept.

## Next intended action
- Wait for him to look at the app (or `_local/tmp/045-working-pictures/055` to `071`). On his approval, file the tickets to kol-ds-ui from plan 91's foot table, one per control, each with its measurements. Nothing else before that.

## Working memory not yet in AGENT-CONTEXT
- He is worn out by long replies and by being handed decisions in builder shorthand. Answer in plain words, short, and decide what is mine to decide. When a plan is done: close it and say one word.
- Figma's call limit on his seat stopped the builder twice in one night; it answered again within minutes. Keep Figma briefs batched.
- The built side of pictures 067 to 071 reuses earlier captures; the app had not changed.
- Port 5297 holds kol-website's server (not ours); 5291 to 5293 hold old servers from late November (not ours).
- Preview checks run against `vite preview` with playwright-core from the session scratchpad of the session that built plan 91; a new session must set that up again.
