# SettingsWindowFromKol — WindowSettings becomes kol-shell's settings window

**From:** kol-ds-ui, 2026-12-09 (plan-2026-12-08-ds-owns-the-ui 2.4)
**Law:** the DS owns the UI, fxr owns its engines (KOL ARCHITECTURE §10; ticket DsOwnsTheUi).

## What changed in KOL
`HubSettingsRail` (kol-shell) takes `frame="window"`: fxr's settings window, lifted. A centred `ModalDialog` titled
Settings, the tabs a full-width track under the title, one height for every tab (656, `--kol-settings-window-h`), the
reset a refresh key with a "Reset to defaults" tooltip in the foot, and a `foot` slot for an app's own keys before it.
Title, tabs and sections line up 16px in from the edge in both skins.

It carries its own **Display** section: **Mode** (Dark, Light, System, through kol-framework's theme) and **Style**
(Default or Kolbox; stamps `data-theme-variant` on `<html>`, saved as `kol-style`, survives a reload). An app's own
Display section gets the two rows at its top. `display={{ style: false }}` leaves Style out; `{ mode, onMode, modes }` and
`{ style, onStyle }` hand them to an app that keeps them itself. `useStyle(fallback)` from kol-shell is the app's root
reader: the app names its default skin there and stamps it; the window follows.

Media and folio open it now (media's own rail retired; folio's popover replaced).

## Ask
`src/editor/shell/windows/WindowSettings.jsx` becomes:

    <HubSettingsRail frame="window" open onClose title="Display settings" sections={…} shortcuts={…} app={{ about, links }} />

- Its Mode and Style rows go: the window draws them. Keep fxr's Profile and Defaults as `sections`.
- Its Shortcuts and About tabs come from `shortcuts` and `app`.
- Drop the local `h-modal-generator-height`, the hand-built `TabsRow` wrapper and the footer Tooltip: the window owns them.

## Done when
WindowSettings imports no `ModalDialog`, `TabsRow` or `LabeledControl`; Style flips the skin and survives a reload.

## 🟢 Closed — 2026-12-09, kol-fxr

`src/editor/shell/windows/WindowSettings.jsx` draws kol-shell's `<HubSettingsRail frame="window">` (kol-shell 0.144.0, newly a dependency and excluded from Vite's pre-bundling as the other raw-source KOL packages, `vite.config.js`). fxr's rows go in as data: Profile (signed in only) and Defaults, Canvas, Transport, Write; the Shortcuts tab gets the keymap with the drawn caps as `combo`, and About gets `app`. The window draws Mode and Style. `grep` finds 0 `ModalDialog`, `TabsRow` and `LabeledControl` in the file; the old one is in `_local/retired/096-window-settings-own-frame/`. The skin: `src/main.jsx` stamps `readStyle('kolbox')` before the sheet and `src/App.jsx` runs `useStyle('kolbox')`. In the browser, Style → Default removes `data-theme-variant` and saves `kol-style`; it stays Default after a reload, and Kolbox brings it back. The Editor and Home windows were walked, with 0 console errors (`_local/tmp/053-ds-tickets/settings-*.png`). The editor's two Canvas sections are one now, Show grid last, because KOL keys a section by its label (two drew a duplicate-key error). Docs: `03-files-and-accounts/05-settings-and-theme.md`, `06-storage-map.md` (`kol-style`), `01-frame/07-themes-and-roles.md`.

Not checked: Profile signed in (no session here). It rides as one stacked row and draws its own sections inside it.
