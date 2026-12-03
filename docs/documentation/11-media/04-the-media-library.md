---
title: The media library and its proxy
type: reference
status: active
updated: 2026-12-03
verified: 2026-11-29
description: Where the media comes from: the buckets behind @kolkrabbi/kol-media-client, the list API, the facade in mediaLibrary.js, and the same-origin /media proxy that vercel.json and vite.config.js hold.
tags:
  - project/kol-fxr
  - editor/media
  - domain/cdn
  - provider/vercel
aliases:
  - media-library
  - media-proxy
  - the-media-proxy
related:
  - "[[INDEX|Media]]"
  - "[[01-the-media-screen|the Media screen]]"
  - "[[03-drop-and-the-picker|drop and the picker]]"
  - "[[02-media-on-a-shape|media on a shape]]"
  - "[[../../operations/06-the-mac-app/INDEX|the Mac app]]"
covers:
  - 4 buckets in the client table, 3 shown
  - the /media rewrite to r2.kolkrabbi.io
  - the editor's mediaProxyBase and mediaClient props
sources:
  - src/editor/library/mediaLibrary.js
  - src/App.jsx
  - src/index.jsx
  - src/editor/host.js
  - src/editor/KolboxView.jsx
  - vercel.json
  - vite.config.js
  - package.json
  - node_modules/@kolkrabbi/kol-media-client/src/index.js
---

# The media library and its proxy

The media is not in the app. It sits in buckets behind Kolkrabbi's CDN, and the app lists and reads it through one small client package.

## The buckets

`@kolkrabbi/kol-media-client` holds the table of buckets. fxr uses it as shipped and overrides nothing. The media path is `/media/` in a browser and `https://r2.kolkrabbi.io/` in the Mac app, which has no host to rewrite the same-origin path ([[../../operations/06-the-mac-app/INDEX|the Mac app]]).

| Id | Label (the app draws a dot between the two words) | Public host | Through the proxy | Shown |
|---|---|---|---|---|
| `r2` | R2 media | `r2.kolkrabbi.io` | Yes | Yes. The default bucket |
| `b2` | B2 website | `b2.kolkrabbi.io` | No | Yes |
| `b2vault` | B2 vault | `b2v.kolkrabbi.io` | No | Yes |
| `private` | R2 private | `private.kolkrabbi.io` | No | No: signed in only, and the app never asks |

Listing is one public call per bucket: `GET https://admin.kolkrabbi.io/api/list?bucket=<id>`, answering a flat list of `{ key, contentType, size, lastModified }`. The folder tree is made from the keys on the screen.
## The proxy

A canvas that draws a picture from another host is tainted unless that host sends CORS headers, and a tainted canvas makes `getImageData` throw. Every filter, the effect chain and every export read pixels, so a picture must be same-origin or CORS-clean. The app serves the R2 bucket from its own origin: the deployed site and the dev server both rewrite `/media/<key>` to `https://r2.kolkrabbi.io/<key>`. So a picture in the R2 bucket is stored on a layer as `/media/<key>`. The B2 buckets are served with CORS headers by their own proxy worker and are used directly. The `/media/` rewrite is kept even though R2 now has a CORS policy (`access-control-allow-origin: *`): a file cached from before the policy stays non-CORS until it is evicted, and the rewrite survives a host change.

### In the Mac app

The app serves the built page itself, so nothing rewrites `/media/`. The app passes the CDN as the base, so a picture picked in the app is stored as `https://r2.kolkrabbi.io/<key>`. A file saved on the web stores `/media/<key>`; when the base is a host, the app patches the page's loaders (an element's `src` or `href`, the image and media `src` setters, and `fetch`) to send a `/media/` path to that host, with `crossOrigin` set to anonymous so a canvas that draws it stays readable. The stored file is not changed. On the web the base is `/media/` and nothing is installed. Not walked in the app with a real synced file: the code is read, the web build is unchanged.
## Write

Write has its own picker for images in a document, over the same buckets: see [[../13-write/INDEX|Write]].

## Build notes

### mediaLibrary.js

`src/editor/library/mediaLibrary.js` is a facade over the client, so the rest of the app imports one file.

| Export | What it does |
|---|---|
| `listMedia(prefix, { signal, bucket })` | The list for a bucket |
| `mediaUrl(key, bucket)` | The public URL on the bucket's own host |
| `proxied(url)` | A public URL rewritten to the same-origin path, but only for a bucket that needs it; `data:`, `blob:` and an already proxied URL pass through |
| `mediaSrc(key, bucket)` | `proxied(mediaUrl(...))`: the URL to put on a layer |
| `bucketOptions()`, `BUCKET_OPTIONS`, `DEFAULT_BUCKET` | The dropdown's options, `r2` first |
| `getMediaClient()` | The live client, for the picker and the screen |
| `setMediaProxyBase(base)`, `setMediaClient(client)` | An embedder's own proxy path or whole client. When the base is a host (`https://`), it also installs the stored `/media/` rewrite below |
| `isImageType`, `isVideoType`, `formatSize` | Helpers, from the package |

### For an embedder

`<DesignEditor mediaProxyBase="/media/" mediaClient={client} />` (`src/index.jsx`; fxr itself passes `MEDIA_BASE`). `mediaProxyBase` is the path your host rewrites to the CDN, with its trailing slash. `mediaClient` is a client in the package's shape (`listMedia`, `mediaUrl`, `proxied`, `buckets`); it is also handed to every screen through `setKolboxHost` (`host.js`). Passing neither shows the sample library ([[01-the-media-screen|the Media screen]]).

- The client is pinned at 0.7.0 in `package.json`; its table is `KOL_BUCKETS`. `App.jsx` builds it with `createMediaClient({ buckets: true, proxyPath: MEDIA_BASE })`. `MEDIA_BASE` is `/media/` in a browser and `https://r2.kolkrabbi.io/` in the Mac app. `session()` gates the private bucket and is never called.
- The rewrite is in `vercel.json`: `{ "source": "/media/:path*", "destination": "https://r2.kolkrabbi.io/:path*" }`, before the catch-all to `/index.html`. In `vite.config.js`, `server.proxy` and `preview.proxy` send `/media` to `https://r2.kolkrabbi.io` with the prefix removed. A comment in `vite.config.js` still names `media.kolkrabbi.io`; the code points at `r2.kolkrabbi.io`.
- `setMediaProxyBase` patches an element's `src` or `href`, the image and media `src` setters, and `fetch`, when the base is a host.

### Code map

| File | What it holds |
|---|---|
| `src/editor/library/mediaLibrary.js` | The facade |
| `src/App.jsx` | Builds the client and passes `mediaProxyBase` and `mediaClient` |
| `src/index.jsx` | The props and their wiring |
| `src/editor/host.js` | `setKolboxHost`, `hostClient`: the host's client for every screen |
| `src/editor/KolboxView.jsx` | Uses `hostClient()` or the sample client |
| `vercel.json`, `vite.config.js` | The `/media` rewrites |
