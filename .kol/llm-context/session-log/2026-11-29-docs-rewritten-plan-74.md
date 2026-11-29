# Session: The docs rewritten against the app as it stands (plan 74)

**Date:** 2026-11-29
**Agent:** Grim (Claude Fable 5.2), lead, with kol-docs-agent writers
**Summary:** `docs/` was read against the code, found to describe an app that is gone, and rewritten whole: 129 docs, a check that guards them, and a list of what the writers found wrong in the app.

## Changes Made

### Files Modified
- `docs/documentation/00-overview` to `18-research` and `docs/operations/01-services` to `05-sources`: rebuilt on the plan's structure. 129 docs, about 144,000 words, 40 pictures. New from nothing: the frame, Home and Library, Monitor, Write, Type, the Tuner, the construction style, most of the Editor.
- `scripts/docs.check.mjs`, `package.json`: `pnpm docs:check` (dead paths, links, frontmatter, structure, coverage of routes, strip tiles and storage keys, retired words) and `pnpm checks` (every `*.check.mjs`).
- `.kol/llm-plan/74-the-docs-describe-an-app-that-is-gone.md`: WRITTEN, results at the foot.
- `.kol/llm-context/audit/2026-11-29-docs.md`: the read of the 54 old docs (4 keep, 35 revise, 11 rewrite, 4 moved).
- `.kol/llm-context/audit/2026-11-29-app-findings.md`: 119 things in the app found broken, dead or misleading while writing. None fixed.
- 24 old docs retired to `_tmp/2026-11-29-docs-retired/`.

### Features Added/Removed
- No app code touched.

## Current State

### Working
- `pnpm docs:check` exits 0 on 129 docs; `pnpm build` green; `pnpm checks` green on 31 files.
- Tables that mirror code were compared by script, 0 apart.

### Known Issues
- The 119 app findings stand unfixed (a Labs file from Home opens in the Editor; a downloaded Library card cannot be reopened; folders, Trash and stars never sync, among them).
- The docs have not had a voice review, and the lead read only a sample.
- Touch use of Monitor, Write, Type and the Tuner on a phone was not tested; the phone doc says so.

## Next Steps
1. His read of the docs, front door `docs/documentation/00-overview/INDEX.md`.
2. A plan for the app findings, on his word.
