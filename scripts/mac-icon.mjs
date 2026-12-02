// mac-icon — the Mac app's icon on Apple's macOS grid (plan 77 W8): a 1024 canvas, the tile 824 square at 100 in with
// corners 185.4, transparent round it. The tile and the mark inside it are KOL's (kol-icons identity `fxr-app-icon.svg`,
// the mark in the middle 60 %); only its place on the grid is set here. A full-bleed square, as before, is shrunk by
// macOS to fit its grid and stands smaller than every other app. Then `tauri icon` makes every size from the SVG.
import { readFileSync, writeFileSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
const src = readFileSync('node_modules/@kolkrabbi/kol-icons/src/kol-icon-set-identity/fxr/fxr-app-icon.svg', 'utf8')
const inner = src.replace(/<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '')
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 1024 1024">
<defs><clipPath id="tile"><rect x="100" y="100" width="824" height="824" rx="185.4"/></clipPath></defs>
<g clip-path="url(#tile)"><svg x="100" y="100" width="824" height="824" viewBox="0 0 24 24">${inner}</svg></g>
</svg>`
const out = 'src-tauri/icons/app-icon.svg'
writeFileSync(out, svg)
execFileSync('npx', ['tauri', 'icon', out], { stdio: 'inherit' })
