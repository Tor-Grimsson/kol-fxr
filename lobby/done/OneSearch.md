# OneSearch — one search for the rail, the results and ⌘K; the control fixes his Figma comparison found

**Staged:** 2026-12-15, from kol-ds-ui (plan-2026-12-15-one-search 4.2)
**Change:** bump kol-theme 0.288.0, kol-search 0.5.0, kol-component 0.450.0, kol-shell 0.168.0; move Home's search to `useSearch`

## The problem

KOL has one search now: a model the app describes once (`createSearch`), and one wiring (`useSearch`) under the field, its panel, the results and ⌘K. fxr's Home has its own filters and kept searches for the panel, and no results view.

## The fix

- Pass a model: types (files, folders), filters (by, folder, date), orders. Spread `s.field` on `HomeRail`, draw `<CatalogSearch {...s.results}>` from kol-shell while `s.open`, and give `CommandOverlay` `s.top(words)` and `s.allRow(words)`.
- Remove fxr's own panel filters and kept searches once `useSearch` holds them.
- The bump alone changes the look: the search field is 32 high with an 18 glyph, a Dropdown's chevron is MenuTrigger's, menu icons stand on the rows' line, a joined pick-one is the sunken track, and the fused list's check is at 7 and its label at 24. Look at Home, the writer's menus and the right rail.

What to pass, the address and the limits: kol-ds-ui `docs/documentation/04-compositions/30-search-system.md`. The worked examples are `packages/folio/src/search.js` and `apps/chess/src/lib/search.js` there.

## Definition of done

- [ ] Typing on Home lists matches, Enter opens the results, the address holds the search and Back returns.
- [ ] ⌘K lists the same matches for the same words.

## ✅ RESOLUTION — 2026-12-15 · kol-component@0.450.0

Bumped to kol-theme 0.288.0, kol-search 0.5.0, kol-component 0.450.0 and kol-shell 0.168.0. Home's model is createSearch over the live files and the account's folders, with By, In, Kind and Date filters plus Created and Name orders. useSearch drives the rail's field and panel, CatalogSearch shows results while s.open, and ⌘K's Files rows use s.top plus s.allRow. Home's own panel filters and kept-search wiring are gone; the old copies are in _local/retired/125-home-own-search/. Measured on vite preview: typing study lists 5 matches, Enter opens Files (5) at /?q=study, Back returns to the 14-file listing, and ⌘K lists the same 5 plus All results (plan 100 W4).

**Remainder here:** none — kol-ds-ui none.

