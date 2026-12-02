/* THE MAC APP'S SELF-REPORT (plan 75 2.1), the gate for this and later phases. Injected by src/lib.rs only when the
   app is launched with FXR_SELFTEST=<file.json>; never in dist/. It runs before the page on every load: it records
   console errors and failed loads, then walks the strip's 11 screens on their hash, draws 5 presets in Labs (one page
   load each, the deep link seeds only on arrival) and reads whether the stage's canvas is blank, and writes the result
   as JSON through the app's `selftest_write` command. Progress lives in sessionStorage across the reloads. */
(() => {
  if (window.top !== window) return
  const KEY = 'fxr-selftest'
  const SCREENS = ['/home', '/editor', '/media', '/library', '/labs', '/morph', '/randomiser', '/monitor', '/write', '/type', '/tune']
  /* 2D shape, a field, a Penrose sim (free running), a flow, a GL engine: decided for review until 1.1 names its five */
  const PRESETS = ['circle-morph', 'stripes', 'pen-01-packing-lloyd', 'flow-obstacles', 'drift-air-storm']
  const SETTLE = 3000

  let errors = []
  const text = (x) => (x && (x.message ? `${x.message} ${x.stack ?? ''}` : x.stack)) || String(x)
  const push = (s) => errors.push(String(s).slice(0, 400))
  const ce = console.error.bind(console)
  console.error = (...a) => { push(a.map(text).join(' ')); ce(...a) }
  addEventListener('error', (e) => push(e.target && e.target !== window ? `load failed: ${e.target.src || e.target.href}` : text(e.error || e.message)), true)
  addEventListener('unhandledrejection', (e) => push(`unhandled: ${text(e.reason)}`))
  const take = () => { const e = errors; errors = []; return e }

  const read = () => { try { return JSON.parse(sessionStorage.getItem(KEY)) } catch { return null } }
  /* every step is also written to the file, so a run that stalls still says where */
  const save = (s) => {
    sessionStorage.setItem(KEY, JSON.stringify(s))
    return window.__TAURI_INTERNALS__.invoke('selftest_write', { json: JSON.stringify(s, null, 2) })
  }
  const wait = (ms) => new Promise((r) => setTimeout(r, ms))
  const frame = () => new Promise((r) => requestAnimationFrame(r))

  const mounted = (route) => document.querySelector(`[data-kolbox-screen^="${route}"]`)?.querySelectorAll('*').length ?? 0

  /* the largest canvas on the screen, read inside a frame callback so a GL canvas still holds its drawing */
  const canvasRead = async () => {
    /* a frame callback stops while the window is fully covered: say so instead of hanging */
    const stalled = await Promise.race([frame().then(() => false), wait(2000).then(() => true)])
    const all = [...document.querySelectorAll('[data-kolbox-screen] canvas')].filter((c) => c.width * c.height > 10000)
    const c = all.sort((a, b) => b.width * b.height - a.width * a.height)[0]
    if (!c) return { canvas: false, nonBlank: false }
    const probe = document.createElement('canvas'); probe.width = probe.height = 64
    const g = probe.getContext('2d', { willReadFrequently: true })
    try {
      g.drawImage(c, 0, 0, 64, 64)
      const d = g.getImageData(0, 0, 64, 64).data
      let lo = 255, hi = 0, alpha = 0
      for (let i = 0; i < d.length; i += 4) { const l = (d[i] * 3 + d[i + 1] * 6 + d[i + 2]) / 10; lo = Math.min(lo, l); hi = Math.max(hi, l); alpha = Math.max(alpha, d[i + 3]) }
      return { stalled, canvas: true, size: `${c.width}x${c.height}`, range: Math.round(hi - lo), alpha, nonBlank: alpha > 0 && hi - lo > 8 }
    } catch (e) { return { canvas: true, nonBlank: false, error: text(e) } }
  }

  const finish = async (s) => {
    const res = await fetch('/output').then((r) => r.text()).catch((e) => `error ${e}`)
    s.outputPath = { servesApp: res.includes('id="root"') }
    s.ua = navigator.userAgent
    s.apis = Object.fromEntries(['VideoEncoder', 'VideoDecoder', 'AudioEncoder', 'ImageDecoder', 'OffscreenCanvas', 'showSaveFilePicker', 'showOpenFilePicker', 'showDirectoryPicker', 'MediaRecorder', 'EyeDropper', 'CompressionStream', 'queryLocalFonts', 'requestVideoFrameCallback']
      .map((k) => [k, k === 'requestVideoFrameCallback' ? 'requestVideoFrameCallback' in HTMLVideoElement.prototype : k in window]))
    s.recorder = window.MediaRecorder ? Object.fromEntries(['video/webm;codecs=vp9', 'video/webm', 'video/mp4', 'video/mp4;codecs=avc1'].map((t) => [t, MediaRecorder.isTypeSupported(t)])) : null
    if (window.VideoEncoder) {
      s.encoder = {}
      for (const codec of ['vp09.00.10.08', 'avc1.640028', 'hvc1.1.6.L120.90', 'av01.0.08M.08']) {
        s.encoder[codec] = await VideoEncoder.isConfigSupported({ codec, width: 1920, height: 1080, bitrate: 8e6, framerate: 30 }).then((r) => r.supported).catch(() => false)
      }
    }
    s.done = true
    await save(s)
  }

  const run = async () => {
    let s = read()
    if (s?.done) return
    if (s) { s.loads = [...(s.loads ?? []), `${location.href} ${document.visibilityState}`]; await save(s) }
    await wait(SETTLE + 1000)
    if (!s) {
      s = { started: new Date().toISOString(), boot: { hash: location.hash, errors: take() }, screens: [], presets: [] }
      await save(s)
      for (const route of SCREENS) {
        location.hash = `#${route}`
        /* a lazy page (Monitor, Write, Type, the Tuner) gets up to 3 times the settle to arrive */
        for (let t = 0; t < 3 && mounted(route) <= 5; t++) await wait(SETTLE)
        /* the tabs (plan 77 10.2): the strip's top against the window's, its height, where the Home tab starts */
        const strip = document.querySelector('[data-tabs-strip]')?.getBoundingClientRect()
        const home = document.querySelector('[data-tab="home"]')?.getBoundingClientRect()
        const tabs = strip && { top: strip.top, height: strip.height, homeLeft: home?.left, innerHeight, outerHeight }
        s.screens.push({ route, mounted: mounted(route) > 5, nodes: mounted(route), tabs, errors: take() })
      }
      s.next = 0
      await save(s)
    } else {
      const id = PRESETS[s.next]
      s.presets.push({ id, url: location.href, ...(await canvasRead()), errors: take() })
      s.next++
      await save(s)
    }
    if (s.next < PRESETS.length) location.assign(`/?preset=${PRESETS[s.next]}#/labs`)
    else await finish(s)
  }
  /* THE SINK TEST (plan 75 2.2 and 2.3), instead of the walk when launched with FXR_SELFTEST_SINK=<json>:
     { dir, bench: true?, runs: [{ name, format, width, height, frames, fps, wait: 'raf'|'timeout'|'race'|'none', minimize, abortAt }] }.
     Each run draws synthetic frames (a moving disc and the frame number, transparent outside it) through the page's
     own nativeSink.js, as a render would, and records frames per second and the per frame read and send cost. */
  const sinkTest = async (cfg) => {
    const KEY2 = 'fxr-selftest-sink'
    if (sessionStorage.getItem(KEY2)) return
    sessionStorage.setItem(KEY2, '1')
    const invoke = window.__TAURI_INTERNALS__.invoke
    const url = URL.createObjectURL(new Blob([window.__FXR_NATIVE_SINK_SRC], { type: 'text/javascript' }))
    const { nativeSink, hasFfmpeg, dockProgress } = await import(url)
    const s = { started: new Date().toISOString(), ffmpeg: await hasFfmpeg(), bench: [], runs: [] }
    const out = () => invoke('selftest_write', { json: JSON.stringify(s, null, 2) })
    const canvasOf = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c }
    const median = (a) => a.slice().sort((x, y) => x - y)[a.length >> 1]
    const draw = (g, w, h, i, n) => {
      g.clearRect(0, 0, w, h)
      const a = (i / n) * Math.PI * 2, r = w * 0.2
      const x = w / 2 + Math.cos(a) * w * 0.25, y = h / 2 + Math.sin(a * 2) * h * 0.25
      g.fillStyle = `hsl(${(i * 3) % 360} 80% 50%)`
      g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill()
      g.fillStyle = '#fff'; g.font = `${Math.round(r * 0.6)}px sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'
      g.fillText(String(i), x, y)
    }
    try {
      if (cfg.bench) {
        for (const [w, h] of [[2160, 2700], [8640, 10800]]) {
          const c = canvasOf(w, h), g = c.getContext('2d', { willReadFrequently: true })
          draw(g, w, h, 1, 2)
          const probe = canvasOf(w, h).getContext('2d', { willReadFrequently: true })
          const read = [], bitmap = [], send = []
          for (let k = 0; k < 10; k++) {
            let t = performance.now(); const d = g.getImageData(0, 0, w, h).data; read.push(performance.now() - t)
            t = performance.now(); const b = await createImageBitmap(c); probe.clearRect(0, 0, w, h); probe.drawImage(b, 0, 0); probe.getImageData(0, 0, w, h); b.close(); bitmap.push(performance.now() - t)
            t = performance.now(); const n = await invoke('sink_null', d); send.push(performance.now() - t)
            if (n !== w * h * 4) throw new Error(`sink_null read ${n} bytes`)
          }
          s.bench.push({ size: `${w}x${h}`, mb: +(w * h * 4 / 1048576).toFixed(1), getImageDataMs: +median(read).toFixed(1), bitmapReadMs: +median(bitmap).toFixed(1), ipcSendMs: +median(send).toFixed(1) })
          await out()
        }
      }
      for (const run of cfg.runs) {
        const { name, format, width: w, height: h, frames: n, fps = 60, wait = 'none' } = run
        const r = { name, format, size: `${w}x${h}`, frames: n, wait, minimized: null, visibility: [] }
        s.runs.push(r); await out()
        if (run.minimize) { r.minimized = await invoke('selftest_window', { minimized: true }); await new Promise((ok) => setTimeout(ok, 1500)) }
        const c = canvasOf(w, h), g = c.getContext('2d', { willReadFrequently: true })
        const sink = nativeSink({ dir: `${cfg.dir}/${name}`, format })
        const t0 = performance.now()
        await sink.open({ width: w, height: h, fps, frames: n, name, alpha: true })
        r.dock = await dockProgress(0).then(() => 'ok', text)
        for (let i = 0; i < n; i++) {
          if (run.abortAt === i) { r.aborted = await sink.abort(); break }
          draw(g, w, h, i, 120)
          await sink.write(c, i)
          /* the render's own waits between frames: 'raf' is a frame callback (wallFrame today), 'timeout' a zero timer,
             'race' whichever of the two comes first with the timer at 50 ms */
          if (wait === 'raf') await new Promise((ok) => requestAnimationFrame(ok))
          if (wait === 'timeout') await new Promise((ok) => setTimeout(ok, 0))
          if (wait === 'race') await new Promise((ok) => { requestAnimationFrame(ok); setTimeout(ok, 50) })
          if (i % 60 === 0) { r.visibility.push(document.visibilityState); r.at = i; dockProgress((i + 1) / n) }
          if (i % 300 === 0) { r.elapsed = +((performance.now() - t0) / 1000).toFixed(1); await out() }
        }
        if (!r.aborted) r.done = await sink.close()
        r.seconds = +((performance.now() - t0) / 1000).toFixed(2)
        r.fps = +(n / r.seconds).toFixed(1)
        r.readMs = +(sink.stats.readMs / n).toFixed(1); r.sendMs = +(sink.stats.sendMs / n).toFixed(1)
        r.visibility = [...new Set(r.visibility)]
        if (run.minimize) await invoke('selftest_window', { minimized: false })
        await dockProgress(null)
        await out()
      }
    } catch (e) { s.failed = text(e) }
    s.done = true
    await out()
  }

  /* THE RENDER TEST (plan 75 2.2, 2.3), instead of the walk when launched with FXR_SELFTEST_RENDER=<a JSON file>:
     { draft, folder, runs: [{ label, codec: 'PNG sequence' | 'ProRes 4444' | 'H.264', length, rate, scale, fill,
     names: [one name per press of Export], minimize, cancel: { line, at } }] }. The file goes in as the Editor's own
     draft (the page restores it), then every run is the real window: Export on the top rail, Video, the codec, the
     fields typed, Export pressed; the Renders lines are read until they end. Times are the page's own. */
  const RENDER = window.__FXR_SELFTEST_RENDER
  if (RENDER && !sessionStorage.getItem('fxr-selftest-render')) {
    localStorage.setItem('kol.editor.draft', JSON.stringify(RENDER.draft))
    localStorage.setItem('kolbox.export.folder.v1', RENDER.folder)
    if (!location.hash.startsWith('#/editor')) location.hash = '#/editor'
  }
  const renderTest = async (cfg) => {
    if (sessionStorage.getItem('fxr-selftest-render')) return
    sessionStorage.setItem('fxr-selftest-render', '1')
    const invoke = window.__TAURI_INTERNALS__.invoke
    const s = { started: new Date().toISOString(), runs: [] }
    const out = () => invoke('selftest_write', { json: JSON.stringify(s, null, 2) })
    const $ = (q, root = document) => root.querySelector(q)
    const until = async (fn, ms = 30000, step = 100) => { const t = Date.now(); for (;;) { const v = fn(); if (v) return v; if (Date.now() - t > ms) throw new Error(`timed out: ${fn}`); await wait(step) } }
    const byText = (q, t, root = document) => [...root.querySelectorAll(q)].find((e) => e.textContent.trim() === t)
    const type = (el, v) => { Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(el, String(v)); el.dispatchEvent(new Event('input', { bubbles: true })) }
    try {
      /* `hidden`: the window minimised before the file opens, so the page never shows (a diagnosis of a render that
         began hidden) */
      if (cfg.hidden) s.hiddenAtBoot = await invoke('selftest_window', { minimized: true })
      const ok = await until(() => $('[data-modal-ok]'), 30000).catch(() => null)
      if (ok) ok.click()
      s.restored = !!ok
      await wait(5000)
      s.boot = take()
      for (const run of cfg.runs) {
        const r = { label: run.label, codec: run.codec, lines: [], visibility: [] }
        s.runs.push(r); await out()
        if (!$('[data-window="export"]')) byText('[data-rail-top] button', 'Export').click()
        const win = await until(() => $('[data-window="export"]'))
        byText('[role="tab"]', 'Video', win).click(); await wait(300)
        byText('[role="tab"]', run.codec, win).click(); await wait(300)
        type($('[data-control="Length"]', win), run.length)
        byText('[role="tab"]', String(run.rate), win).click()
        $('[data-control="Scale"]').click(); await wait(300)
        const opt = await until(() => [...document.querySelectorAll('[data-menu-row]')].find((e) => e.textContent.includes(`@${run.scale}x /`)), 3000)
          .catch(() => { throw new Error(`no scale @${run.scale}x among: ${[...document.querySelectorAll('[data-menu-row]')].map((e) => e.textContent).join(', ')}; trigger ${$('[data-control="Scale"]')?.outerHTML.slice(0, 200)}`) })
        opt.click(); await wait(300)
        const sw = $('[aria-label="Frame fill"]')
        if (sw && (sw.getAttribute('aria-checked') === 'true' || sw.checked === true) !== run.fill) sw.click()
        await wait(300)
        r.size = $('[data-export-size]')?.textContent
        r.help = [...win.querySelectorAll('p')].map((e) => e.textContent)
        const before = document.querySelectorAll('[data-render-line]').length
        const dialog = win.closest('[role="dialog"]') ?? document
        for (const name of run.names) {
          type($('[data-control="Name"]', win), name); await wait(200)
          const exp = [...dialog.querySelectorAll('button')].find((b) => b.textContent.trim() === 'Export')
          r.exportEnabled = !exp.disabled
          exp.click(); await wait(300)
        }
        const t0 = performance.now()
        if (run.minimize) { await wait(1000); r.minimized = await invoke('selftest_window', { minimized: true }) }
        const mine = () => [...document.querySelectorAll('[data-render-line]')].slice(before)
        let cancelled = false, last = 0
        for (;;) {
          const ls = mine()
          if (run.cancel && !cancelled) {
            const l = ls[run.cancel.line]
            if (l?.dataset.state === 'running' && +l.dataset.done >= run.cancel.at) { [...l.querySelectorAll('button')].find((b) => b.textContent.trim() === 'Cancel').click(); cancelled = true; r.cancelledAt = +l.dataset.done }
          }
          if (ls.length === run.names.length && ls.every((l) => ['done', 'cancelled', 'failed'].includes(l.dataset.state))) break
          if (performance.now() - last > 2000) { last = performance.now(); r.visibility.push(document.visibilityState); r.at = ls.map((l) => `${l.dataset.state} ${l.dataset.done}/${l.dataset.total}`); r.footer = $('[data-export-progress]')?.textContent; r.rendering = !!$('[data-rendering]'); r.videos = cfg.probe === 'listen' ? [...document.querySelectorAll('video')].map((v) => { if (!v.__probe) { v.__probe = 1; v.addEventListener('seeking', () => {}); v.addEventListener('seeked', () => {}) } return 'listening' }) : [...document.querySelectorAll('video')].map((v) => (!cfg.probe || v.__probe || (v.__probe = 1, v.__n = { seeking: 0, seeked: 0 }, v.addEventListener('seeking', () => v.__n.seeking++), v.addEventListener('seeked', () => v.__n.seeked++)), { n: { ...v.__n }, ready: v.readyState, net: v.networkState, seeking: v.seeking, t: v.currentTime, paused: v.paused, w: v.videoWidth, err: v.error?.code ?? null })); await out() }
          await wait(run.cancel ? 20 : 250)
        }
        r.seconds = +((performance.now() - t0) / 1000).toFixed(2)
        r.lines = mine().map((l) => ({ name: l.querySelector('span')?.textContent, state: l.dataset.state, done: +l.dataset.done, total: +l.dataset.total, path: l.dataset.path, sinkSeconds: +l.dataset.seconds }))
        r.fps = +(r.lines.reduce((a, l) => a + l.done, 0) / r.seconds).toFixed(1)
        r.visibility = [...new Set(r.visibility)]
        if (run.minimize) await invoke('selftest_window', { minimized: false })
        r.finder = !![...dialog.querySelectorAll('button')].find((b) => b.textContent.trim() === 'Show in Finder')
        r.errors = take()
        await out()
      }
    } catch (e) { s.failed = text(e) }
    s.done = true
    await out()
  }

  const go = () => (RENDER ? renderTest(RENDER) : window.__FXR_SELFTEST_SINK ? sinkTest(window.__FXR_SELFTEST_SINK) : run()).catch((e) => { const s = read() || {}; s.failed = text(e); save(s) })
  if (document.readyState === 'complete') go()
  else addEventListener('load', go, { once: true })
})()
