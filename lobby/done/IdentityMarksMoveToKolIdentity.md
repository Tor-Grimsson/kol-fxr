# IdentityMarksMoveToKolIdentity — fxr's mark and its identity files read from `@kolkrabbi/kol-identity`, before 2027-01-04

**Staged:** 2026-12-05, from a kol-ds-ui session (plan-2026-12-05-brand-side-leaves-foundry-retires W5)
**Change:** five lines in four files, two imports, plus one dependency and one `optimizeDeps` line

---

## The problem, in one case

The identity marks (99 SVGs, 77 PNGs, 11 ICOs and their tags; the folders `apps`, `brand`, `foundry`, `fxr`, `kol-ds`, `kolkrabbi`, `metric`, `mirror`, `monitor`, `r2b2`, `record`, `studio`, `workshop`) leave `@kolkrabbi/kol-icons` for `@kolkrabbi/kol-identity` 0.1.0, already published on npm from the kol-branding repo. Same files, same folders, byte for byte.

kol-icons keeps every identity name and its `./identity/*` export working as an alias until **2027-01-04**, then drops them, and there is no console warning meanwhile. After that date `<Icon name="fxr">` draws nothing and the folder `node_modules/@kolkrabbi/kol-icons/src/kol-icon-set-identity/` is gone, so fxr's home mark disappears from three places and `pnpm icons` and `pnpm mac:icon` fail on a missing file.

fxr's `Icon` (`src/editor/ui/Icon.jsx`) is kol-component's IconGlyph: kol-icons' `IconLoader` with `kol-icon-hairline shrink-0`. The replacements below pass that class, so the mark draws exactly as it does now.

## The fix

**Dependency** (`package.json`, beside `"@kolkrabbi/kol-icons": "0.79.0"` at line 76):

```json
"@kolkrabbi/kol-identity": "0.1.0",
```

**`vite.config.js:57`**, in `optimizeDeps.exclude`, below `'@kolkrabbi/kol-icons',` (the package reads its set with `import.meta.glob`, as kol-icons does):

```js
      '@kolkrabbi/kol-identity',
```

**By name.** Add to the imports of `src/editor/ui/HomeRail.jsx` and of `src/editor/pages/Home.jsx`:

```js
import { IconIdentity } from '@kolkrabbi/kol-identity'
```

| File:line | Now | Replace with |
|---|---|---|
| `src/editor/ui/HomeRail.jsx:140` | `head={<MenuHead className="mt-2 mb-2" avatar={<Avatar size="md" ring className="mb-1" initial={<Icon name="fxr" size={24} />} />} label="Home" />}` | `head={<MenuHead className="mt-2 mb-2" avatar={<Avatar size="md" ring className="mb-1" initial={<IconIdentity name="fxr" size={24} className="kol-icon-hairline shrink-0" />} />} label="Home" />}` |
| `src/editor/ui/HomeRail.jsx:144` | `<MenuTrigger open={open} size="lg" chevron leading={<Avatar size="24" ring initial={<Icon name="fxr" size={16} />} />} {...props} data-home-menu` | `<MenuTrigger open={open} size="lg" chevron leading={<Avatar size="24" ring initial={<IconIdentity name="fxr" size={16} className="kol-icon-hairline shrink-0" />} />} {...props} data-home-menu` |
| `src/editor/pages/Home.jsx:619` | `glyph={allFolders ? <span className="flex size-10 shrink-0 items-center justify-center rounded-control border border-border bg-field text-text" data-home-mark><Icon name="fxr" size={24} /></span> : folder && (` | `glyph={allFolders ? <span className="flex size-10 shrink-0 items-center justify-center rounded-control border border-border bg-field text-text" data-home-mark><IconIdentity name="fxr" size={24} className="kol-icon-hairline shrink-0" /></span> : folder && (` |

**By path.** The two scripts read the files from disk, so they take the new package's folder (its exported path is `@kolkrabbi/kol-identity/svg/<folder>/<file>`, which maps to `src/kol-icon-set-identity/<folder>/<file>`):

| File:line | Now | Replace with |
|---|---|---|
| `scripts/icons.mjs:5` | ``const SET = `node_modules/@kolkrabbi/kol-icons/src/kol-icon-set-identity/${ID}` `` | ``const SET = `node_modules/@kolkrabbi/kol-identity/src/kol-icon-set-identity/${ID}` `` |
| `scripts/mac-icon.mjs:7` | `const src = readFileSync('node_modules/@kolkrabbi/kol-icons/src/kol-icon-set-identity/fxr/fxr-app-icon.svg', 'utf8')` | `const src = readFileSync('node_modules/@kolkrabbi/kol-identity/src/kol-icon-set-identity/fxr/fxr-app-icon.svg', 'utf8')` |

**The bases' slots** (information; fxr passes no mark name to a base today, `grep markIcon` returns 0): the next publish has the bases take a mark as a node instead of looking one up, with the by-name forms as aliases until 2027-01-04. kol-component 0.408.0: `RailSwitcher mark` (a node, in place of `markIcon` with an identity name), ContentCard and ContentRow `variant="app"` `mark.icon` takes a node (a string identity name is the alias). kol-workshop 0.50.0: `ShellLayout siteMark` (the first wordmark, Kolkrabbi's) and `mark` (the second, the space's own), in place of the built-in wordmarks it drew from kol-brand. kol-framework 0.77.0: `PortalFooter mark`, in place of the zero-prop footer's `/identity/kolkrabbi/kolkrabbi-favicon.svg`. If fxr starts passing a mark to any of these, pass `<IconIdentity name="fxr" />`, not a name.

## Rejected alternative

Leaving it on the kol-icons alias: it works until 2027-01-04 and then fails with no warning. Copying the files into fxr: they are kol-branding's to draw, and a bump should carry a changed mark.

## Definition of done

- [x] `grep -rn 'name="fxr"' src` returns only `IconIdentity` lines (3).
- [x] `grep -rn "kol-icon-set-identity\|kol-icons/identity" scripts src` returns only `@kolkrabbi/kol-identity` paths.
- [x] `pnpm icons` and `pnpm mac:icon` run clean; the home rail's two marks and the Home page's mark draw as before.


## Note — 2026-12-05, from kol-ds-ui: the window is closed

The alias window above is gone: **`@kolkrabbi/kol-icons` 0.81.0 (published 2026-12-05) has no identity set.** The 13 names, `KOL_ICON_SET_IDENTITY*`, the `./identity/*` export and `src/kol-icon-set-identity/` are out (his word: "ok do it then? whats the blocker"). fxr pins kol-icons 0.80.0, so nothing breaks until its next bump; on that bump, with this ticket's fix not landed, the three marks below draw nothing and the two scripts fail on a missing folder:

- `src/editor/ui/HomeRail.jsx:140` and `:144`, `src/editor/pages/Home.jsx:619`: `<Icon name="fxr" ... />` becomes `<IconIdentity name="fxr" ... />` from `@kolkrabbi/kol-identity` (the table above, `className="kol-icon-hairline shrink-0"` kept).
- `scripts/icons.mjs:5` and `scripts/mac-icon.mjs:7`: read `node_modules/@kolkrabbi/kol-identity/src/kol-icon-set-identity/`.

Land the fix in the same pass as the kol-icons bump (or before it). The bases shipped with it: kol-component 0.410.0, kol-framework 0.78.0 (`PortalFooter` draws no mark unless `mark` is passed), kol-workshop 0.52.0 (`ShellLayout` draws no wordmark unless `siteMark` and `mark` are passed); fxr passes none of them a mark today.

## 🟢 Closed — 2026-12-06, kol-fxr

Landed with the KOL bump: kol-identity 0.1.0, kol-icons 0.81.0, kol-component 0.411.0, kol-theme 0.257.0, kol-framework 0.78.0, kol-brand 0.2.3 (`package.json`), `vite.config.js` excludes kol-identity. The three marks are `IconIdentity` (`src/editor/ui/HomeRail.jsx:141`, `:145`, `src/editor/pages/Home.jsx:620`); `scripts/icons.mjs:5` and `scripts/mac-icon.mjs:7` read kol-identity; `src/ownership.check.mjs` lists kol-identity as a base package. `pnpm icons` and `pnpm mac:icon` ran clean, every output byte-identical but `icon.icns`, which `tauri icon` rewrites from the same SVG. Build, checks, controls (gap 0) and docs:check green. Walked `vite preview`: the menu head's mark 24, the trigger's 16, All folders' 24, each 4 shapes in `kol-icon-hairline shrink-0`, 0 console messages.
