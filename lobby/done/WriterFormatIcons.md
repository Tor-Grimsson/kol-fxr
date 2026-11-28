# The Writer's format row uses the text-format icons

**Staged:** 2026-11-28 · from a kol-ds-ui session
**Change:** the five format buttons in the Writer draw icons from `@kolkrabbi/kol-icons` instead of typed letters. Needs `@kolkrabbi/kol-icons` 0.74.0 or later.

---

## The problem, in one case

`src/writer/Rich.jsx`, lines 409 to 417: Bold, Italic, Underline and Strikethrough are the letters `B`, `I`, `U`, `S` styled with `font-bold`, `italic`, `underline`, `line-through`, and the text color is a letter `A` over a colored bar. The user, 2026-11-28, looking at that row: "in Writer in FXR we use super bad [B I U S A typed as letters] we need to account for this."

The letters take the UI font's shapes and weights, so the row does not match the rest of the editor's glyphs and the four letters do not share a size or a line weight.

## The fix

kol-icons 0.74.0 ships the row as one family, drawn to one cap height (12), one baseline and one 1.5 stroke, in the Editor set's `typography` group:

| button | icon | note |
|---|---|---|
| Bold | `bold` | outline B; `bold-solid` is the filled B, for the pressed state if the Writer lights buttons that way |
| Italic | `italic` | slanted capital I with flat serifs |
| Underline | `underline` | U over a line |
| Strikethrough | `strikethrough` | new in 0.74.0: S with a line through it |
| Text color | `text-color` | new in 0.74.0: A over a bar. The Writer's live color swatch can stay as its own bar under the icon, or replace the icon's bar |

Each is `<IconLoader name="…" />` inside the existing `Nav` button; the `aria-label`, `aria-pressed` and click handlers stay as they are. Icons take `oq-*` ink, never `fg-*`.

## Bar for closing

The five buttons render the five icons, pressed state still reads, and no letter is typed for a format button in `Rich.jsx`.

---

## ✅ RESOLUTION — 2026-11-28
`@kolkrabbi/kol-icons` bumped 0.72.0 → 0.74.0 (pinned exact). In `src/writer/Rich.jsx` the five format buttons draw `bold`, `italic`, `underline`, `strikethrough` and `text-color` through the same icon button the align buttons use; no letter is typed for a format button (0 of 5, read in the browser). Bold pressed still reads as pressed. The text colour button keeps its live colour: the icon's own bar takes the picked colour (E5484D read back as rgb(229, 72, 77)); one rule in `src/writer/writer.css` does it, since a path takes no utility. Plan 66 11.1.

One number for the icon set, not a fault here: drawn at the tool row's size the five are not one height (B 8, I 8, S 8; U 10 and A 10 with their bars; the align icons beside them 9.25).
