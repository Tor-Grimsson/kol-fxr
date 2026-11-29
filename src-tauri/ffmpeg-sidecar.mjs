/* pnpm mac:ffmpeg <path to ffmpeg> (plan 75 2.2): places a static ffmpeg as the Mac app's sidecar.
   Copies it to src-tauri/binaries/ffmpeg-aarch64-apple-darwin and writes src-tauri/tauri.macos.conf.json, which Tauri
   merges into tauri.conf.json on a Mac and which declares it as `externalBin`. The next `pnpm mac:build` puts it in
   FXR.app/Contents/MacOS/ffmpeg, where the render finds it first. Until this has run the app uses Homebrew's ffmpeg if
   there is one. A copy that links to libraries outside macOS (Homebrew's does) would not run on another Mac: refused. */
import { execFileSync } from 'node:child_process'
import { chmodSync, copyFileSync, mkdirSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const src = process.argv[2]
if (!src) { console.error('Usage: pnpm mac:ffmpeg <path to a static ffmpeg>'); process.exit(1) }
const from = resolve(process.env.INIT_CWD || process.cwd(), src)
const here = dirname(fileURLToPath(import.meta.url))

const version = execFileSync(from, ['-hide_banner', '-version'], { encoding: 'utf8' }).split('\n')[0]
const arch = execFileSync('/usr/bin/lipo', ['-archs', from], { encoding: 'utf8' }).trim()
if (!arch.split(' ').includes('arm64')) { console.error(`${from} is ${arch}, not arm64`); process.exit(1) }
const links = execFileSync('/usr/bin/otool', ['-L', from], { encoding: 'utf8' }).split('\n').slice(1).map((l) => l.trim().split(' ')[0]).filter(Boolean)
const outside = links.filter((l) => !l.startsWith('/usr/lib/') && !l.startsWith('/System/'))
if (outside.length) { console.error(`${from} links to libraries another Mac will not have:\n  ${outside.join('\n  ')}\nDownload a static build instead.`); process.exit(1) }
const encoders = execFileSync(from, ['-hide_banner', '-encoders'], { encoding: 'utf8' })
for (const e of ['prores_ks', 'libx264']) if (!encoders.includes(e)) console.warn(`warning: this ffmpeg has no ${e} encoder`)

const to = join(here, 'binaries', 'ffmpeg-aarch64-apple-darwin')
mkdirSync(dirname(to), { recursive: true })
copyFileSync(from, to)
chmodSync(to, 0o755)
writeFileSync(join(here, 'tauri.macos.conf.json'), JSON.stringify({ bundle: { externalBin: ['binaries/ffmpeg'] } }, null, 2) + '\n')
console.log(`${version}\nplaced at ${to}\nnext: pnpm mac:build`)
