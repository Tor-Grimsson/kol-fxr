import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname } from 'node:path'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import svgr from 'vite-plugin-svgr'
import { THEME_BOOT_SCRIPT } from '@kolkrabbi/kol-framework/src/theme.js'
import { devFavicon, loaderApp, headApp } from '@kolkrabbi/kol-framework/vite'

/* The no-flash theme boot — kol-framework's own snippet (0.28.0), inlined
   before the app script so the stored choice stamps data-theme pre-paint. */
const themeBoot = {
  name: 'kol-theme-boot',
  transformIndexHtml(html) {
    return html.replace(/<!-- kol-theme-boot[^>]*-->/, `<script>${THEME_BOOT_SCRIPT}</script>`)
  },
}

/* THE BOOT INTRO IN DEV PLAYS ON A HARD REFRESH ONLY (user 2026-10-31) — a plain reload, a typed URL and Vite's own
   full reloads skip it. A hard refresh asks for the page with `Cache-Control: no-cache` (Chrome, Firefox, Safari);
   anything else gets `__fxrNoIntro` ahead of index.html's stamp. Production is untouched.
   ponytail: one module-level flag for the last page request — fine for one person on one dev server. */
let hardRefresh = false
const devIntroOnHardRefresh = {
  name: 'fxr-dev-intro-hard-refresh',
  apply: 'serve',
  configureServer(server) {
    server.middlewares.use((req, _res, next) => {
      if (req.headers.accept?.includes('text/html')) hardRefresh = /no-cache/.test(`${req.headers['cache-control']} ${req.headers.pragma}`)
      next()
    })
  },
  transformIndexHtml: () => (hardRefresh ? [] : [{ tag: 'script', children: 'window.__fxrNoIntro=1', injectTo: 'head-prepend' }]),
}

/* THE SWITCHES on #/dev/new (src/pages/DevNew.jsx): the pieces turned off, as one file in _local/, on the dev server only. */
const MARKS = '_local/tmp/194-crisp-sims/marks.json'
const pieceMarks = {
  name: 'fxr-piece-marks',
  apply: 'serve',
  configureServer(server) {
    server.middlewares.use('/__marks', (req, res) => {
      if (req.method !== 'POST') { res.setHeader('content-type', 'application/json'); res.end(existsSync(MARKS) ? readFileSync(MARKS) : '{}'); return }
      let body = ''
      req.on('data', (c) => { if (body.length < 1e5) body += c })
      req.on('end', () => {
        try {
          const marks = Object.fromEntries(Object.entries(JSON.parse(body)).filter(([k, v]) => /^[\w-]+$/.test(k) && (v === 'keep' || v === 'throw')))
          mkdirSync(dirname(MARKS), { recursive: true })
          writeFileSync(MARKS, JSON.stringify(marks, null, 2))
          res.end('{}')
        } catch { res.statusCode = 400; res.end() }
      })
    })
  },
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [headApp({ name: 'FXR', icon: '/touch-icons', viewport: 'maximum-scale=1', manifest: { description: 'A design compositor — frames, layers and vector tools, with generative, kinetic-type and effects layers on one engine.' } }), react(), svgr(), tailwindcss(), devFavicon({ label: 'X', ground: '#F2D24B' }), themeBoot, devIntroOnHardRefresh, pieceMarks, loaderApp({ graphic: 'src/assets/fxr-mark.svg', size: 128 })],
  // Single react / react-dom copy — the published DS packages peer-depend on
  // React, and a duplicated copy crashes at runtime with a null dispatcher.
  resolve: {
    dedupe: ['react', 'react-dom', '@kolkrabbi/kol-icons', '@kolkrabbi/kol-markdown', '@kolkrabbi/kol-search'],
  },
  // THE RAW-SOURCE KOL PACKAGES ARE NOT PRE-BUNDLED. They publish JSX, and two
  // things in them break under the dep optimizer: kol-icons builds its registry
  // via `import.meta.glob(...svg)`, which only expands when Vite source-transforms
  // the file (pre-bundled, every icon resolves to "not found"); and since
  // kol-component 0.240.0 `PdfPage.jsx` does `import('pdfjs-dist/…?url')`, which
  // the optimizer reads as a literal filename and fails the whole dev start
  // (found 2026-10-07 on this repo's bump: `vite --force` died in
  // "dependency optimization"). Excluded, they ride the plugin pipeline like
  // app source. Their CJS deps then skip the optimizer's interop, so those are
  // pre-bundled by name — the same shape kol-website runs on 0.240.0.
  // Stale-after-bump is handled by `vite --force` in the dev script
  // (2026-08-27 — the title face and the filter labels both rendered the OLD
  // package after a bump until the dep cache was rebuilt).
  optimizeDeps: {
    exclude: [
      '@kolkrabbi/kol-icons',
      '@kolkrabbi/kol-identity',
      '@kolkrabbi/kol-component',
      '@kolkrabbi/kol-framework',
      '@kolkrabbi/kol-brand',
      '@kolkrabbi/kol-theme',
      /* raw source like the rest (ticket SettingsWindowFromKol): pre-bundled it would carry its own kol-component */
      '@kolkrabbi/kol-shell',
      /* raw source too (plan-2026-12-09-fxr-forks-home 2.3): pre-bundled, its two entries (the package and its /writer)
         each carried their own copy of the writer's host, client and settings stores */
      '@kolkrabbi/kol-folio',
    ],
    include: [
      '@kolkrabbi/kol-component > react-syntax-highlighter',
      '@kolkrabbi/kol-component > embla-carousel-react',
      /* the writer's (plan 61): found only when its lazy chunk loads, they made the dev server re-optimize and reload
         the page on the first visit to #/write */
      '@codemirror/autocomplete', '@codemirror/commands', '@codemirror/lang-css', '@codemirror/lang-javascript',
      '@codemirror/lang-json', '@codemirror/lang-python', '@codemirror/lang-yaml', '@codemirror/language',
      '@codemirror/legacy-modes/mode/shell', '@codemirror/lint', '@codemirror/state', '@codemirror/theme-one-dark',
      '@codemirror/view', '@replit/codemirror-minimap', 'react-markdown', 'remark-gfm',
      'react-syntax-highlighter', 'react-syntax-highlighter/dist/esm/styles/prism',
    ],
  },
  // /media → the kol-media CDN, same-origin so photo filters can getImageData
  // without tainting the canvas (the CDN sends NO CORS headers; a cross-origin
  // load poisons every filtered/export path). Labs model (kol-labs-single).
  // Prod note: a static build needs an equivalent rewrite at the host, e.g.
  // vercel.json { "source": "/media/:path*", "destination": "https://r2.kolkrabbi.io/:path*" } (the one it carries).
  server: {
    host: true,
    port: 5165,
    proxy: {
      '/media': { target: 'https://r2.kolkrabbi.io', changeOrigin: true, rewrite: (p) => p.replace(/^\/media/, '') },
    },
  },
  preview: {
    proxy: {
      '/media': { target: 'https://r2.kolkrabbi.io', changeOrigin: true, rewrite: (p) => p.replace(/^\/media/, '') },
    },
  },
})
