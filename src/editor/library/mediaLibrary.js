import { createMediaClient, KOL_BUCKETS, isImageType, isVideoType, formatSize } from '@kolkrabbi/kol-media-client'

/**
 * mediaLibrary — the Kolkrabbi CDN, as a thin facade over
 * `@kolkrabbi/kol-media-client` (0.2.0, pinned exact — 0.x carries no semver
 * contract).
 *
 * This file used to hand-roll the client: its own `listMedia`, `mediaUrl`,
 * `proxied`, type guards and `formatSize`, ported from kol-labs-single. All
 * six were the package's surface function-for-function, including the
 * `r2.kolkrabbi.io` host we patched by hand on 2026-08-27 — a fork of
 * something already published, and one that could only ever see ONE bucket.
 * Adopted 2026-08-28 (kol-mirror was already on it; kol-r2b2 too).
 *
 * THREE STORES, ONE LISTING API. `admin.kolkrabbi.io/api/list?bucket=<id>` is
 * public, CORS `*`, and one shape across both providers:
 *
 *   r2      r2.kolkrabbi.io    R2, kol-media     ~430 files
 *   b2      b2.kolkrabbi.io    B2, website      ~3400 files
 *   b2vault b2v.kolkrabbi.io   B2, vault        ~4100 files
 *
 * The hand-rolled version knew only `r2`, so ~7,500 files were unreachable
 * from this app. The table is duplicated in kol-mirror
 * (`src/hooks/useMediaLibrary.js`) and belongs in the package — filed as
 * `MediaClientBucketTable`, and it comes out of here on the return.
 *
 * ALL THREE ARE CANVAS-SAFE TODAY. Every filter, the effect chain and every
 * export path call `getImageData`, which throws on a canvas tainted by a
 * cross-origin load that carried no CORS header. B2 gets its headers from
 * kol-r2b2's `workers/cdn-proxy/`; R2 got a real bucket policy on 2026-08-27
 * (`allowed_origins: *`, `Range` allowed so video seeking and byte-range reads
 * preflight cleanly). Verified from here: `access-control-allow-origin: *` on
 * `r2.kolkrabbi.io`.
 *
 * THE `/media/` PROXY STAYS, for now. It is no longer load-bearing, but the
 * header is on the RESPONSE, not the object: anything already in a user's
 * cache from a pre-policy load stays non-CORS until evicted, and
 * `getImageData` still throws on it. `crossOrigin="anonymous"` is the fix and
 * has to ship BEFORE the proxy comes off (it partitions the cache, forcing a
 * refetch instead of reusing the tainted entry). Sequence agreed with
 * kol-r2b2: attribute first behind the proxy, then one surface direct, then
 * the rest, then delete the rewrites in `vite.config.js` + `vercel.json`.
 * Keeping the proxy is also defensible — it survives a host change.
 *
 * WRITES DO NOT BELONG HERE (kol-r2b2 ARCHITECTURE §2/§4). The package ships
 * `uploadToLibrary`, but it POSTs to a consumer-side proxy holding the shared
 * `ADMIN_PASSWORD`, which a browser app cannot hold. Per-app tokens or signed
 * upload URLs are kol-r2b2's call and are not built. Until then this app is
 * READ-ONLY and writes go through the `bucket-r2` CLI or a human.
 */

/* The table is the PACKAGE's now (kol-media-client 0.3.0, `MediaClientBucketTable`
 * — filed from here, co-signed by kol-mirror). `buckets: true` takes
 * `KOL_BUCKETS` as shipped; fxr overrides nothing, so adoption was a deletion.
 * Which store needs the same-origin hop is an infrastructure fact owned by
 * kol-r2b2, and it now lives in one place with the CORS reasoning beside it. */
export const BUCKET_OPTIONS = Object.values(KOL_BUCKETS).map((b) => ({ value: b.id, label: b.label }))
export const DEFAULT_BUCKET = 'r2'

/* The store options, read from whichever client is live — a host that hands
 * in its own client (`<DesignEditor mediaClient>`) brings its own buckets. */
export const bucketOptions = () =>
  custom && client.buckets ? client.buckets().map((b) => ({ value: b.id, label: b.label })) : BUCKET_OPTIONS

/* The client is rebuilt rather than mutated, because `proxyPath` is fixed at
 * construction. `<DesignEditor mediaProxyBase>` sets it once at mount (see
 * ../../index.jsx), so "rebuild on set" IS per-mount for the single-editor
 * case and behaves exactly as the old module-global for any other.
 *
 * `proxied` is a prefix SWAP, not a URL join — the base must keep its trailing
 * slash or the href is silently malformed. */
let PROXY_BASE = '/media/'
let client = createMediaClient({ buckets: true, proxyPath: PROXY_BASE })
let custom = false

export const setMediaProxyBase = (base) => {
  PROXY_BASE = base
  if (!custom) client = createMediaClient({ buckets: true, proxyPath: PROXY_BASE })
  storedMediaTo(base)
}

/* A STORED `/media/…` WHERE NO HOST SERVES IT (plan 75 2.2, the Mac app): a file saved on the web keeps its pictures as
 * `/media/<key>`, the web's same-origin proxy path, and the app has nothing behind that path. When the base is a host
 * (App.jsx's MEDIA_BASE in the app), every load of such a path goes to that host instead, with crossOrigin so a canvas
 * that draws it stays readable. The rewrite sits at the page's loaders (an element's src or href, and fetch), the one
 * place drawing, filters and export inlining all pass, so no layer and no stored file is changed. On the web the base
 * is `/media/` and nothing is installed. */
let rewired = false
function storedMediaTo(base) {
  if (rewired || typeof window === 'undefined' || !/^https?:\/\//.test(base)) return
  rewired = true
  const to = (u) => (typeof u === 'string' && u.startsWith('/media/') ? base + u.slice(7) : u)
  const cors = (el) => { if ((el instanceof HTMLImageElement || el instanceof HTMLMediaElement) && el.crossOrigin == null) el.crossOrigin = 'anonymous' }
  const fetch0 = window.fetch
  window.fetch = (input, init) => fetch0.call(window, to(input), init)
  const set0 = Element.prototype.setAttribute
  Element.prototype.setAttribute = function setAttribute(name, value) {
    const n = String(name).toLowerCase()
    const v = n === 'src' || n === 'href' ? to(value) : value
    if (v !== value) cors(this)
    return set0.call(this, name, v)
  }
  const setNS0 = Element.prototype.setAttributeNS
  Element.prototype.setAttributeNS = function setAttributeNS(ns, name, value) {
    const v = /(^|:)href$/i.test(String(name)) ? to(value) : value
    return setNS0.call(this, ns, name, v)
  }
  for (const proto of [HTMLImageElement.prototype, HTMLMediaElement.prototype]) {
    const d = Object.getOwnPropertyDescriptor(proto, 'src')
    if (!d?.set) continue
    Object.defineProperty(proto, 'src', { ...d, set(value) { const v = to(value); if (v !== value) cors(this); d.set.call(this, v) } })
  }
}

/* A host's own client in kol-media-client's shape (`listMedia` · `mediaUrl` ·
 * `proxied` · `buckets`) — the apps tier hands in its fixture this way (2026-09-27).
 * `null` goes back to the Kolkrabbi CDN. */
export const setMediaClient = (c) => {
  custom = !!c
  client = c ?? createMediaClient({ buckets: true, proxyPath: PROXY_BASE })
}

export { isImageType, isVideoType, formatSize }

/** The live client, for the DS modal library (`MediaLibrary variant="modal"` takes a client;
 *  since 2026-10-07 it is the editor's picker — its own `library/MediaPicker.jsx` is retired). */
export const getMediaClient = () => client

/** Public URL for a key on its bucket's own host. */
export const mediaUrl = (key, bucket = DEFAULT_BUCKET) => client.mediaUrl(key, bucket)

/** Rewrite a public CDN URL to the same-origin proxy path. */
export const proxied = (url) => client.proxied(url)

/** A canvas-safe URL for a key. `proxied` reads the bucket's own `proxy` flag
 *  since 0.3.0 — a CORS-clean host passes straight through — so this no longer
 *  branches on the table itself. */
export const mediaSrc = (key, bucket = DEFAULT_BUCKET) => client.proxied(client.mediaUrl(key, bucket))

/** Does this bucket still need the same-origin hop? */
export const bucketNeedsProxy = (bucket = DEFAULT_BUCKET) => KOL_BUCKETS[bucket]?.proxy !== false

/* List objects, optionally under a folder prefix. Throws on a non-OK response
 * so callers can show an error. */
export const listMedia = (prefix = '', { signal, bucket = DEFAULT_BUCKET } = {}) =>
  client.listMedia(prefix, { signal, bucket })
