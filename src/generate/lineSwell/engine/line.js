/* LINE SWELL, THE LINE FAMILY — warp, radial, moire, pinch, flow, rotor and vortex (plan 76 W4.2). From the reorganized
 * canvas's `line-swell.js`, verbatim; the first canvas's are the same but for vortex, which gained dots, rays, depth
 * and a ball there. Left behind: `lineRef` (a tile number resolved inside the drawing against `LINE_SCHEMA`, the copy of
 * each board's saved settings) and `alias` (the canvas's renames). A tile's values are loaded by the caller
 * (`../tiles.js`), with `lineVariant` moving the effect's own settings. */
/* eslint-disable */
import { N, C, numOf, hash, getField, buildPath, keepPoints, ext, PALETTES, TAU, r2, rnd2 } from './core.js'
import { roll } from './roll.js'

  function setup(props, img, dflt) {
    var p = props || {};
    var num = numOf(p);
    var clamp = function (v, a, b) { return v < a ? a : v > b ? b : v; };
    var s = {
      shape: p.source === 'image' ? 'image' : (p.shape || dflt.shape), letter: p.letter ? String(p.letter) : 'R',
      size: clamp(num('size', dflt.size), 0.1, 1.6), breakUp: 0, pattern: 1, depth: clamp(num('depth', dflt.depth || 0), 0, 1),
      levels: !p.levels || p.levels === 'smooth' ? 0 : Math.max(0, Math.round(+p.levels) || 0), contrast: num('contrast', 1.4)
    };
    var pal = PALETTES[p.palette] || PALETTES[dflt.palette], custom = p.palette === 'custom';
    var inv = p.invert === true || p.invert === 'true', f = getField(s, img), field = f.field;
    return {
      p: p, s: s, num: num, clamp: clamp, f: f, inv: inv, img: img,
      ink: custom ? (p.ink || pal[0]) : pal[0], ground: custom ? (p.ground || pal[1]) : pal[1],
      e: clamp(num('effect', 1), 0, 1), original: p.view === 'original',
      at: function (x, y) { x = Math.round(x); y = Math.round(y); var v = x >= 0 && y >= 0 && x < N && y < N ? field[y * N + x] : 0; return inv ? 1 - v : v; }
    };
  }
  function finish(c, d) {
    var src = '';
    return { d: d, rot: 'translate(600 400)', ink: c.ink, ground: c.ground, src: src, showOriginal: c.original };
  }
  function ribbon(r0, r1, T, B, pos, gap) {
    var kp = keepPoints(r0, r1, T, B, gap);
    return 'M' + kp.map(function (q) { return pos(q, T[q]); }).join('L') + 'L' + kp.reverse().map(function (q) { return pos(q, B[q]); }).join('L') + 'Z';
  }
  function smooth(f, M, n, wrap, swell) { // box filter along a line or around a ring
    var g = new Float32Array(M), h = n >> 1, k, j;
    for (k = 0; k < M; k++) {
      var t = f[k];
      if (n > 1) { t = 0; for (j = -h; j <= h; j++) { var q = k + j; q = wrap ? ((q % M) + M) % M : q < 0 ? 0 : q > M - 1 ? M - 1 : q; t += f[q]; } t /= 2 * h + 1; }
      g[k] = swell ? t * t * (3 - 2 * t) : t;
    }
    return g;
  }
  function softField(c, soft) {
    var key = 'soft' + soft; if (c.f[key]) return c.f[key];
    var G = 100, cell = N / G, a = new Float32Array(G * G), b = new Float32Array(G * G), x, y, i, j, pass, field = c.f.field;
    for (y = 0; y < G; y++) for (x = 0; x < G; x++) { var t = 0; for (j = 1; j < cell; j += 2) for (i = 1; i < cell; i += 2) t += field[(y * cell + j) * N + x * cell + i]; a[y * G + x] = t / 16; }
    for (pass = 0; pass < 3; pass++) {
      for (y = 0; y < G; y++) for (x = 0; x < G; x++) { t = 0; for (i = -soft; i <= soft; i++) { var q = x + i; t += a[y * G + (q < 0 ? 0 : q > G - 1 ? G - 1 : q)]; } b[y * G + x] = t / (2 * soft + 1); }
      for (y = 0; y < G; y++) for (x = 0; x < G; x++) { t = 0; for (i = -soft; i <= soft; i++) { q = y + i; t += b[(q < 0 ? 0 : q > G - 1 ? G - 1 : q) * G + x]; } a[y * G + x] = t / (2 * soft + 1); }
    }
    return c.f[key] = a;
  }
  function softAt(a, x, y) {
    var G = 100, gx = x / 8 - 0.5, gy = y / 8 - 0.5;
    gx = gx < 0 ? 0 : gx > G - 1.001 ? G - 1.001 : gx; gy = gy < 0 ? 0 : gy > G - 1.001 ? G - 1.001 : gy;
    var ix = Math.floor(gx), iy = Math.floor(gy), fx = gx - ix, fy = gy - iy, o = iy * G + ix;
    return (a[o] * (1 - fx) + a[o + 1] * fx) * (1 - fy) + (a[o + G] * (1 - fx) + a[o + G + 1] * fx) * fy;
  }
  function warp(props, img) {
    props = roll('warp', props);
    var c = setup(props, img, { shape: 'circle', size: 0.8, palette: 'ink on paper' });
    if (c.original) return finish(c, '');
    var num = c.num, count = c.clamp(Math.round(num('count', 26)), 2, 120), th = num('angle', 0) * Math.PI / 180, cos = Math.cos(th), sin = Math.sin(th);
    var BOX = 560, M = BOX + 1, pitch = BOX / count, weight = c.clamp(num('weight', 0.3), 0.02, 1), swell = num('swell', 0) * c.e;
    var bend = num('bend', 2.5) * c.e, soft = c.clamp(Math.round(num('softness', 4)), 1, 10), wave = num('wave', 0), wl = c.clamp(num('wavelength', 400), 40, 2000);
    var sm = softField(c, soft), reach = 24 + soft * 6, sign = c.inv ? -1 : 1, wphase = num('phase', 0);
    var T = new Float32Array(M), B = new Float32Array(M), Cn = new Float32Array(M), Wd = new Float32Array(M), d = '', i, k;
    var pos = function (q, off) { var u = q - BOX / 2; return r2(u * cos - off * sin) + ' ' + r2(u * sin + off * cos); };
    for (i = 0; i < count; i++) {
      var v = -BOX / 2 + (i + 0.5) * pitch;
      for (k = 0; k < M; k++) {
        var u = -BOX / 2 + k, px = C + u * cos - v * sin, py = C + u * sin + v * cos;
        var f1 = softAt(sm, px - sin * reach, py + cos * reach), f0 = softAt(sm, px + sin * reach, py - cos * reach), fc = softAt(sm, px, py);
        Cn[k] = v - bend * pitch * (f1 - f0) * sign + wave * pitch * Math.sin(TAU * (u / wl + wphase) + i * 0.35);
        Wd[k] = (weight + swell * (c.inv ? 1 - fc : fc)) * pitch;
      }
      for (k = 0; k < M; k++) { // keep the weight true across the slope
        var slope = (Cn[k < M - 1 ? k + 1 : k] - Cn[k > 0 ? k - 1 : k]) / (k > 0 && k < M - 1 ? 2 : 1);
        var half = Wd[k] / 2 * Math.min(3, Math.sqrt(1 + slope * slope));
        T[k] = Cn[k] - half; B[k] = Cn[k] + half;
      }
      d += ribbon(0, M - 1, T, B, pos);
    }
    return finish(c, d);
  }
  function radial(props, img) {
    props = roll('radial', props);
    var c = setup(props, img, { shape: 'split', size: 1, palette: 'paper on ink' });
    if (c.original) return finish(c, '');
    var num = c.num, spokes = c.p.mode === 'spokes', count = c.clamp(Math.round(num('count', spokes ? 48 : 14)), 2, 160);
    var thin = c.clamp(num('thin', 0.08), 0, 1), thick = c.clamp(num('thick', 0.7), 0, 1), n = Math.round(c.clamp(num('transition', 40), 0, 240));
    var swell = c.p.curve !== 'bevel', rot = num('angle', 0) * Math.PI / 180, RMAX = 280, hole = c.clamp(num('hole', 0.1), 0, 0.9), d = '', dh = '', j, k, M, f, g, T, B, W;
    var weights = function (unit) {
      W = new Float32Array(M); T = new Float32Array(M); B = new Float32Array(M);
      for (k = 0; k < M; k++) W[k] = (thin + (thick - thin) * (0.5 + (g[k] - 0.5) * c.e)) * unit;
    };
    if (!spokes) {
      var pitch = RMAX * (1 - hole) / count;
      for (j = 0; j < count; j++) {
        var rad = RMAX * hole + (j + 0.5) * pitch; M = Math.max(48, Math.ceil(TAU * rad)); f = new Float32Array(M);
        for (k = 0; k < M; k++) { var a = rot + TAU * k / M; f[k] = c.at(C + rad * Math.cos(a), C + rad * Math.sin(a)); }
        g = smooth(f, M, n, true, swell); weights(pitch);
        var whole = true; for (k = 0; k < M; k++) { T[k] = rad - W[k] / 2; B[k] = rad + W[k] / 2; if (W[k] < 0.05) whole = false; }
        var pos = (function (M2) { return function (q, off) { var a2 = rot + TAU * q / M2; return r2(off * Math.cos(a2)) + ' ' + r2(off * Math.sin(a2)); }; })(M);
        var gap = Math.max(1, Math.floor(M / 120));
        if (whole) { // a closed ring: outer edge one way, inner edge the other, so the middle stays open
          var kp = keepPoints(0, M - 1, T, B, gap);
          dh += 'M' + kp.map(function (q) { return pos(q, B[q]); }).join('L') + 'Z' + 'M' + kp.reverse().map(function (q) { return pos(q, T[q]); }).join('L') + 'Z';
        } else for (k = 0; k < M; k++) { if (W[k] < 0.05) continue; var r0 = k; while (k < M - 1 && W[k + 1] >= 0.05) k++; d += ribbon(r0, k, T, B, pos, gap); }
      }
    } else {
      var rIn = RMAX * hole, unit = TAU * RMAX * 0.6 / count; M = Math.round(RMAX - rIn) + 1;
      for (j = 0; j < count; j++) {
        var an = rot + TAU * j / count, ca = Math.cos(an), sa = Math.sin(an); f = new Float32Array(M);
        for (k = 0; k < M; k++) f[k] = c.at(C + (rIn + k) * ca, C + (rIn + k) * sa);
        g = smooth(f, M, n, false, swell); weights(unit);
        for (k = 0; k < M; k++) { T[k] = -W[k] / 2; B[k] = W[k] / 2; }
        var posS = (function (ca2, sa2) { return function (q, off) { var rr = rIn + q; return r2(rr * ca2 - off * sa2) + ' ' + r2(rr * sa2 + off * ca2); }; })(ca, sa);
        for (k = 0; k < M; k++) { if (W[k] < 0.05) continue; var s0 = k; while (k < M - 1 && W[k + 1] >= 0.05) k++; d += ribbon(s0, k, T, B, posS); }
      }
    }
    // port: a whole ring (outer edge and its hole) comes back on its own, so the engine keeps it one shape with a hole
    var out = finish(c, d); out.dh = c.original ? '' : dh; return out;
  }
  function moire(props, img) {
    props = roll('moire', props);
    var c = setup(props, img, { shape: 'circle', size: 0.8, palette: 'white on blue' });
    if (c.original) return finish(c, '');
    var num = c.num, count = c.clamp(Math.round(num('count', 48)), 2, 120), w = c.clamp(num('weight', 0.3), 0.02, 1), ang = num('angle', 0);
    var base = ext(c.s, { world: true, thickPart: c.inv ? 'outside' : 'inside', thin: w, thick: w, length: 'frame', overhang: 0, ends: 'square',
      transition: c.clamp(num('transition', 60), 0, 240), curve: c.p.curve === 'bevel' ? 'bevel' : 'swell', growFrom: 'center', effect: 1 });
    var d = '';
    try {
      d = buildPath(ext(base, { count: count, angle: ang, shift: 0 }), img) +
          buildPath(ext(base, { count: c.clamp(Math.round(count * num('ratio', 1.06)), 2, 160), angle: ang + num('spread', 0), shift: num('push', 0.6) * c.e }), img);
    } catch (e) { d = ''; }
    return finish(c, d);
  }
  function pinch(props) {
    props = roll('pinch', props);
    var p = props || {};
    var num = numOf(p);
    var clamp = function (v, a, b) { return v < a ? a : v > b ? b : v; };
    var count = clamp(Math.round(num('count', 17)), 2, 120), th = num('angle', 0) * Math.PI / 180, cos = Math.cos(th), sin = Math.sin(th);
    var BOX = 560, H = BOX / 2, M = BOX + 1, pitch = BOX / count, w = clamp(num('weight', 0.3), 0.02, 1) * pitch;
    var poles = clamp(Math.round(num('poles', 2)), 1, 4), px = clamp(p.positionAbs !== undefined && p.positionAbs !== null ? +p.positionAbs : num('position', -0.3), -1, 1) * H;
    var st = clamp(num('strength', 1), 0, 1) * clamp(num('effect', 1), 0, 1);
    var gl = clamp(num('gather', 0.3), 0.02, 2) * BOX, gr = clamp(num('release', 0.9), 0.02, 2) * BOX, fan = clamp(num('fan', 1.8), 0, 4);
    var pal = PALETTES[p.palette] || PALETTES['paper on ink'], custom = p.palette === 'custom';
    var T = new Float32Array(M), B = new Float32Array(M), Cn = new Float32Array(M), d = '', i, k;
    var pos = function (q, off) { var u = q - H; return r2(u * cos - off * sin) + ' ' + r2(u * sin + off * cos); };
    for (i = 0; i < count; i++) {
      var v0 = -H + (i + 0.5) * pitch, j = Math.min(poles - 1, Math.floor((v0 + H) / (BOX / poles))), py = -H + (j + 0.5) * BOX / poles;
      // only lines on the outer side of their pole fan, so neighbouring groups never cross; the fan fades with strength
      var outer = Math.abs(py) < 1 || (v0 - py) * py > 0, fanI = outer ? 1 + (fan - 1) * st : 1;
      for (k = 0; k < M; k++) {
        var dx = -H + k - px, base = v0, t;
        if (dx <= 0) t = clamp(1 + dx / gl, 0, 1);
        else { t = clamp(1 - dx / gr, 0, 1); var pr = clamp(dx / Math.max(1, H - px), 0, 1); pr = pr * pr * (3 - 2 * pr); base = v0 + (v0 - py) * (fanI - 1) * pr; }
        Cn[k] = base + (py - base) * st * t * t * (3 - 2 * t);
      }
      for (k = 0; k < M; k++) { // true weight across the slope, cut flat at the edge of the square
        var slope = (Cn[k < M - 1 ? k + 1 : k] - Cn[k > 0 ? k - 1 : k]) / (k > 0 && k < M - 1 ? 2 : 1);
        var half = w / 2 * Math.min(3, Math.sqrt(1 + slope * slope));
        T[k] = Math.max(-H, Cn[k] - half); B[k] = Math.min(H, Cn[k] + half);
      }
      for (k = 0; k < M; k++) { if (B[k] - T[k] < 0.05) continue; var r0 = k; while (k < M - 1 && B[k + 1] - T[k + 1] >= 0.05) k++; d += ribbon(r0, k, T, B, pos); }
    }
    var py0 = -H + 0.5 * BOX / poles; // the first pole, for the drag handle
    return { d: d, rot: 'translate(600 400)', ink: custom ? (p.ink || pal[0]) : pal[0], ground: custom ? (p.ground || pal[1]) : pal[1], src: '', showOriginal: false,
      pole: { hx: 600 + px * cos - py0 * sin, hy: 400 + px * sin + py0 * cos, cos: cos, sin: sin, H: H, position: px / H } };
  }
  function flow(props) {
    props = roll('flow', props);
    var p = props || {};
    var num = numOf(p);
    var clamp = function (v, a, b) { return v < a ? a : v > b ? b : v; };
    var n = clamp(Math.round(num('bands', 3)), 1, 8), path = p.path || 'wave', th = num('angle', 0) * Math.PI / 180, cos = Math.cos(th), sin = Math.sin(th);
    var BOX = 480, H = BOX / 2, M = BOX + 1, pitch = BOX / n, w = clamp(num('weight', 0.6), 0.05, 1) * pitch, mid = (n - 1) / 2;
    var amp = num('amplitude', 0.35) * pitch * clamp(num('effect', 1), 0, 1), st = clamp(num('stretch', 480), 40, 2000);
    var stag = clamp(num('stagger', 0), 0, 1), ends = p.ends || 'square', seed = Math.round(num('seed', 0)), drift = num('drift', 0), fphase = num('phase', 0);
    var pal = PALETTES[p.palette] || PALETTES['light on grey'], custom = p.palette === 'custom';
    var T = new Float32Array(M), B = new Float32Array(M), Cn = new Float32Array(M), d = '', i, k;
    var pos = function (q, off) { var u = q - H; return r2(u * cos - off * sin) + ' ' + r2(u * sin + off * cos); };
    for (i = 0; i < n; i++) {
      var v0 = -H + (i + 0.5) * pitch, ka = 0, kb = M - 1;
      if (stag > 0) { // stagger: with no seed, alternate bands are cut short at opposite ends; a seed cuts each band by its own amount
        if (seed > 0) { ka = Math.round(stag * BOX * 0.6 * hash(i, 1, seed)); kb = M - 1 - Math.round(stag * BOX * 0.6 * hash(i, 2, seed)); }
        else if (i % 2) ka = Math.round(stag * BOX * 0.5); else kb = M - 1 - Math.round(stag * BOX * 0.5);
      }
      for (k = 0; k < M; k++) {
        var u = -H + k, t, c;
        if (path === 'step') { t = clamp((u - drift * (i - mid) * st * 0.3) / st + 0.5, 0, 1); t = t * t * (3 - 2 * t); c = v0 + amp * (1 - 2 * t); }
        else if (path === 'bulge') c = v0 + amp * Math.exp(-u * u / (2 * Math.pow(st / 2.5, 2))) * (mid ? (i - mid) / mid : 0);
        else if (path === 'cross') { t = clamp((u - drift * (i - mid) * st * 0.3) / st + 0.5, 0, 1); t = t * t * (3 - 2 * t); c = v0 - 2 * v0 * t; }
        else c = v0 + amp * Math.sin(TAU * (u / st + fphase) + drift * i * 0.8);
        Cn[k] = c;
      }
      for (k = 0; k < M; k++) {
        var slope = (Cn[k < M - 1 ? k + 1 : k] - Cn[k > 0 ? k - 1 : k]) / (k > 0 && k < M - 1 ? 2 : 1);
        var half = w / 2 * Math.min(1.6, Math.sqrt(1 + slope * slope));
        T[k] = Cn[k] - half; B[k] = Cn[k] + half;
      }
      for (k = ka; k <= kb; k++) { // band ends: a slant closes one edge onto the other, a round end is a half circle
        var da = k - ka + 0.5, db = kb - k + 0.5, full = B[k] - T[k], cut = w * 0.9, rad = w / 2;
        if (ends === 'slant') { if (da < cut) T[k] = B[k] - full * da / cut; if (db < cut) B[k] = T[k] + (B[k] - T[k]) * db / cut; }
        else if (ends === 'round') { var dd = Math.min(da, db); if (dd < rad) { var sc = Math.sqrt(1 - Math.pow(1 - dd / rad, 2)), cc = (T[k] + B[k]) / 2; T[k] = cc - full / 2 * sc; B[k] = cc + full / 2 * sc; } }
      }
      d += ribbon(ka, kb, T, B, pos);
    }
    return { d: d, rot: 'translate(600 400)', ink: custom ? (p.ink || pal[0]) : pal[0], ground: custom ? (p.ground || pal[1]) : pal[1], src: '', showOriginal: false };
  }
  var flowCache = null;
  function flowVariants() {
    if (flowCache) return flowCache;
    flowCache = [];
    for (var n = 1; n <= 24; n++) {
      var h = (function (n2) { return function (j) { return hash(n2, j, 17); }; })(n);
      var path = ['wave', 'step', 'bulge', 'cross'][Math.floor(h(1) * 4)], bands = path === 'cross' ? 2 : 2 + Math.floor(h(2) * 3);
      var q = { path: path, bands: bands, weight: Math.round((path === 'cross' ? 0.3 + 0.2 * h(3) : 0.4 + 0.25 * h(3)) * 20) / 20,
        amplitude: Math.round((path === 'step' ? 0.3 + 0.4 * h(4) : path === 'bulge' ? 0.3 + 0.3 * h(4) : 0.15 + 0.25 * h(4)) * 20) / 20,
        stretch: (path === 'wave' ? 320 : 240) + Math.round(h(5) * 24) * 10, stagger: h(6) < 0.4 ? 0 : Math.round((0.2 + 0.5 * h(7)) * 20) / 20,
        ends: ['square', 'slant', 'round'][Math.floor(h(8) * 3)], drift: h(9) < 0.5 ? 0 : Math.round(h(10) * 10) / 10,
        angle: h(11) < 0.65 ? 0 : [30, 60, 90, 120, 150][Math.floor(h(12) * 5)] };
      q.seed = q.stagger && h(13) > 0.5 ? n : 0;
      var v = flow(q), id = 'flow-' + (n < 10 ? '0' : '') + n;
      flowCache.push({ label: id + ': ' + q.path + ', ' + q.bands + ' bands, weight ' + q.weight + ', amplitude ' + q.amplitude + ', stretch ' + q.stretch +
        ', stagger ' + q.stagger + ', ' + q.ends + ' ends, drift ' + q.drift + ', seed ' + q.seed + ', angle ' + q.angle,
        d: v.d, rot: v.rot.replace('translate(600 400)', 'translate(240 160) scale(0.4)'), ink: v.ink, ground: v.ground, q: q });
    }
    return flowCache;
  }
  function rotor(props) {
    props = roll('rotor', props);
    var p = props || {};
    var num = numOf(p);
    var clamp = function (v, a, b) { return v < a ? a : v > b ? b : v; };
    var unit = p.unit || 'sector', count = clamp(Math.round(num('count', 8)), 1, 96), rings = clamp(Math.round(num('rings', 1)), 1, 6);
    var RM = 280, rin = clamp(num('inner', 0.25), 0, 0.98) * RM, rout = Math.max(rin + 4, clamp(num('outer', 1), 0.05, 1) * RM);
    var width = clamp(num('width', 0.6), 0.02, 1), taper = clamp(num('taper', 0), -1, 1), twist = num('twist', 40) * Math.PI / 180 * clamp(num('effect', 1), 0, 1);
    var gap = clamp(num('gap', 0.15), 0, 0.9), shift = num('shift', 0), rot = num('angle', 0) * Math.PI / 180, band = (rout - rin) / rings, S = 20, d = '', q, j, i;
    var pal = PALETTES[p.palette] || PALETTES['light on grey'], custom = p.palette === 'custom';
    var pt = function (rr, a) { return r2(rr * Math.cos(a)) + ' ' + r2(rr * Math.sin(a)); };
    var tw = function (rr) { return twist * (rr - rin) / (rout - rin); };
    var fT = function (t) { return taper >= 0 ? 1 - taper * (1 - t) : 1 + taper * t; };
    for (q = 0; q < rings; q++) {
      var ra = rin + q * band, rb = ra + band * (rings > 1 ? 1 - gap : 1), rmid = (ra + rb) / 2;
      for (j = 0; j < count; j++) {
        var a0 = rot - Math.PI / 2 + TAU * (j + q * shift) / count, pts = [];
        if (unit === 'dot') {
          var rad = Math.min((rb - ra) / 2, width * Math.PI * rmid / count), cx = rmid * Math.cos(a0 + tw(rmid)), cy = rmid * Math.sin(a0 + tw(rmid));
          for (i = 0; i < 28; i++) pts.push(r2(cx + rad * Math.cos(TAU * i / 28)) + ' ' + r2(cy + rad * Math.sin(TAU * i / 28)));
          d += 'M' + pts.join('L') + 'Z'; continue;
        }
        var ha = function (t, rr) {
          if (unit === 'petal') return width * Math.PI / count * Math.pow(Math.sin(Math.PI * t), 0.75);
          if (unit === 'bar') return Math.min(Math.PI / count, width * Math.PI * rmid / count * fT(t) / Math.max(rr, 1));
          return width * Math.PI / count * fT(t);
        };
        var right = [], hOut = ha(1, rb), hIn = ha(0, ra), steps;
        for (i = 0; i <= S; i++) { var t = i / S, rr = ra + (rb - ra) * t, h = ha(t, rr), ac = a0 + tw(rr); pts.push(pt(rr, ac - h)); right.push(pt(rr, ac + h)); }
        steps = Math.ceil(2 * hOut / 0.05); for (i = 1; i < steps; i++) pts.push(pt(rb, a0 + tw(rb) - hOut + 2 * hOut * i / steps));
        pts = pts.concat(right.reverse());
        steps = Math.ceil(2 * hIn / 0.05); for (i = 1; i < steps; i++) pts.push(pt(ra, a0 + tw(ra) + hIn - 2 * hIn * i / steps));
        d += 'M' + pts.join('L') + 'Z';
      }
    }
    var ink = custom ? (p.ink || pal[0]) : pal[0], ground = custom ? (p.ground || pal[1]) : pal[1], d2 = '', d3 = '', c2 = Math.round(num('count2', 0)), ringKind = p.ring || 'off';
    if (c2 > 0) d2 = rotor(ext(p, { random: 0, motion: 'off', unit: p.unit2 || unit, count: c2, width: num('width2', 0.5), taper: 0, twist: num('twist2', 0), inner: num('inner2', 0.05), outer: num('outer2', 0.35),
      angle: num('angle', 0) + num('angle2', 0), rings: 1, count2: 0, ring: 'off' })).d;
    if (ringKind !== 'off') {
      var R0 = clamp(num('ringRadius', 0.25), 0.02, 1.4) * RM, rw = clamp(num('ringWeight', 1), 0.01, 1), rc = clamp(Math.round(num('ringCount', 12)), 2, 96), rd = clamp(num('ringDepth', 0.15), 0, 0.6);
      var SG = Math.max(96, rc * 16), o1 = [], o2 = [];
      for (i = 0; i < SG; i++) {
        var ph = i * rc / SG, fr = ph - Math.floor(ph), kk = 1 + rd * (ringKind === 'wave' ? Math.sin(TAU * ph) : ringKind === 'zigzag' ? 4 * Math.abs(fr - 0.5) - 1 : 0), an = TAU * i / SG + rot;
        o1.push(pt(R0 * kk, an)); o2.push(pt(R0 * (1 - rw) * kk, an));
      }
      d3 = 'M' + o1.join('L') + 'Z' + (rw < 0.995 ? 'M' + o2.reverse().join('L') + 'Z' : '');
    }
    return { d: d, d2: d2, d3: d3, ringInk: p.ringColor === 'ground' ? ground : ink, rot: 'translate(600 400)', ink: ink, ground: ground, src: '', showOriginal: false };
  }
  function vortex(props) {
    props = roll('vortex', props);
    var p = props || {};
    var num = numOf(p);
    var clamp = function (v, a, b) { return v < a ? a : v > b ? b : v; };
    var count = clamp(Math.round(num('count', 21)), 2, 160), BOX = 560, H = BOX / 2, pitch = BOX / count, w = clamp(num('weight', 0.25), 0.02, 1) * pitch, e = clamp(num('effect', 1), 0, 1);
    var D = num('depth', 1) * H * e, rad = clamp(num('radius', 0.35), 0.03, 2) * H, hole = clamp(num('hole', 0.06), 0, 0.9) * H, twist = num('twist', 120) * Math.PI / 180 * e;
    var tilt = clamp(num('tilt', 55), 0, 85) * Math.PI / 180 * e, turn = num('turn', 0) * Math.PI / 180, cx = clamp(num('x', 0), -1, 1) * H, cy = clamp(num('y', 0), -1, 1) * H;
    var fade = clamp(num('fade', 0.6), 0, 1), funnel = p.well === 'funnel', round = p.frame === 'circle', ct = Math.cos(tilt), st = Math.sin(tilt), co = Math.cos(turn), si = Math.sin(turn);
    var pal = PALETTES[p.palette] || PALETTES['paper on ink'], custom = p.palette === 'custom', d = '', run = [], x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9, i, a, j;
    var flush = function () {
      if (run.length > 1) {
        var left = [], right = [];
        for (j = 0; j < run.length; j++) {
          var q0 = run[Math.max(0, j - 1)], q1 = run[Math.min(run.length - 1, j + 1)], tx = q1[0] - q0[0], ty = q1[1] - q0[1], ln = Math.sqrt(tx * tx + ty * ty) || 1, hw = run[j][2];
          left.push(r2(run[j][0] - ty / ln * hw) + ' ' + r2(run[j][1] + tx / ln * hw)); right.push(r2(run[j][0] + ty / ln * hw) + ' ' + r2(run[j][1] - tx / ln * hw));
        }
        d += 'M' + left.join('L') + 'L' + right.reverse().join('L') + 'Z';
      }
      run = [];
    };
    // drawn as dots, each line is a row of round dots a set distance apart on the sheet, so they crowd together where the sheet sinks
    var dots = p.draw === 'dots', rays = p.lines === 'rays', step = dots ? Math.max(1.5, clamp(num('dotGap', 0.7), 0.2, 4) * pitch) : 4, zoom = clamp(num('zoom', 1), 1, 6);
    var well = function (r) { return funnel ? rad / (r + rad) : 1 / (1 + (r / rad) * (r / rad)); };
    var pts = [];
    // The three that make it read as space: perspective (near dots bigger and wider apart), a steep fall of the twist (straight far out, wound tight at the well), and dots that gather toward the well.
    var persp = clamp(num('perspective', 0), 0, 1), steep = p.twistFall === 'steep', gather = clamp(num('gather', 0), 0, 1), fh = well(hole), Yw = cy * ct + D * fh * st, F = persp > 0 ? 2.4 * H / persp : 0;
    var put = function (dx, dy, r) { // one point of the flat sheet, measured from the well: sunk, turned, then seen at the tilt
      var f = well(r), ph = twist * (steep ? f * f / fh : f), c = Math.cos(ph), s = Math.sin(ph);
      var X = cx + dx * c - dy * s, Yp = cy + dx * s + dy * c, Y = Yp * ct + D * f * st, sc = 1;
      if (persp > 0) { // how near this point is to the eye, measured from the well's rim; nearer is drawn larger
        var near = (Yp - cy) * st - D * (f - fh) * ct;
        if (near > F * 0.85) return;
        sc = F / (F - near); X = cx + (X - cx) * sc; Y = Yw + (Y - Yw) * sc;
      }
      if (X < x0) x0 = X; if (X > x1) x1 = X; if (Y < y0) y0 = Y; if (Y > y1) y1 = Y;
      var hw = Math.max(0.4, w / 2 * (1 - fade * f)) * sc;
      if (dots) pts.push(X, Y, hw);
      else run.push([X, Y, hw]);
    };
    for (i = 0; i < count; i++) {
      if (rays) { // lines that all run out of the well, like spokes; the twist winds them into arms
        var th = Math.PI * 2 * i / count, ux = Math.cos(th), uy = Math.sin(th), rr;
        for (rr = Math.max(hole, 2) * (dots && i % 2 ? 1 + 0.5 * step / Math.max(hole, 8) * (1 - gather * 0.5) : 1); rr <= H * 3; rr += step * (1 - gather + gather * 3 * rr / H)) { // every other arm starts half a step out, so the dots never line up into rings
          var px = cx + rr * ux, py = cy + rr * uy;
          if (round ? px * px + py * py > 4 * H * H : Math.abs(px) > (persp > 0 ? 3 : 2) * H || Math.abs(py) > (persp > 0 ? 3 : 2) * H) break; // spokes run on to twice the sheet, so a zoomed board has no bare corner
          put(rr * ux, rr * uy, rr);
        }
        flush(); continue;
      }
      var b = -H + (i + 0.5) * pitch, span = round ? Math.sqrt(Math.max(0, H * H - b * b)) : H;
      for (a = -span + (dots ? (span % step) : 0); a <= span + 0.01; a += step) {
        var dx = a * co - b * si - cx, dy = a * si + b * co - cy, r = Math.sqrt(dx * dx + dy * dy);
        if (r < hole) { flush(); continue; }
        put(dx, dy, r);
      }
      flush();
    }
    var k = (persp > 0 ? 1 : Math.min(2.5, 640 / Math.max(1, y1 - y0), 1000 / Math.max(1, x1 - x0))) * zoom; if (persp > 0) { x0 = x1 = cx; y0 = y1 = Yw; } // in perspective the sheet has no edge to fit, so zoom is the scale itself and the well is the anchor
    var k0 = k; // the sheet always fills the board, however it is tilted; zoom goes in past its edges
    var mx = (x0 + x1) / 2, my = (y0 + y1) / 2;
    if (zoom > 1 && !(persp > 0)) { var zt = Math.min(1, zoom - 1); mx += (cx - mx) * zt; my += (Yw - my) * zt; }
    mx -= clamp(num('viewX', 0), -1, 1) * 600 / k; my -= clamp(num('viewY', 0), -1, 1) * 400 / k; // where on the board the well sits // zoomed in, the well comes to the middle of the board
    for (j = 0; j < pts.length; j += 3) { // only the dots that land on the board are drawn
      var X2 = pts[j], Y2 = pts[j + 1], h2 = pts[j + 2];
      if (Math.abs((X2 - mx) * k) > 600 + h2 * k || Math.abs((Y2 - my) * k) > 400 + h2 * k) continue;
      d += 'M' + r2(X2 - h2) + ' ' + r2(Y2) + 'a' + r2(h2) + ' ' + r2(h2) + ' 0 1 0 ' + r2(2 * h2) + ' 0a' + r2(h2) + ' ' + r2(h2) + ' 0 1 0 ' + r2(-2 * h2) + ' 0Z';
    }
    // a ball resting in the hole: its top stands clear, its underside is hidden by the near rim of the well
    var ball = '', Rb = hole * 1.05;
    if ((p.ball === true || p.ball === 'true') && hole > 1) ball = 'M' + r2(cx - hole) + ' ' + r2(Yw) + 'A' + r2(Rb) + ' ' + r2(Rb) + ' 0 1 1 ' + r2(cx + hole) + ' ' + r2(Yw) + 'A' + r2(hole) + ' ' + r2(hole * ct) + ' 0 0 1 ' + r2(cx - hole) + ' ' + r2(Yw) + 'Z';
    return { ball: ball, d: d, rot: 'translate(600 400) scale(' + r2(k) + ') translate(' + r2(-mx) + ' ' + r2(-my) + ')', ink: custom ? (p.ink || pal[0]) : pal[0], ground: custom ? (p.ground || pal[1]) : pal[1], src: '', showOriginal: false };
  }
  var LINE_REFS = { warp: [['ref-12, Warp, wave with swell', { shape: 'split', count: 4, weight: 0.5, bend: 0, wave: 0.7, wavelength: 620, swell: 0.5, softness: 6, palette: 'paper on ink' }], ['ref-18, Warp, wave', { count: 3, weight: 0.5, bend: 0, wave: 0.3, wavelength: 560, palette: 'ink on paper' }]], pinch: [['ref-13, Pinch', {}]] };
  // which of a line effect's controls a sheet tile may move (under fxr's names: the canvas renamed moire's ratio and
  // vortex's depth, frame, x and y on its boards; the engine reads the first names), and how far: e (one of a list), n (min, max, step)
  var LINE_VARY = {"warp": {"shape": ["e", ["circle", "hexagon", "ring", "peak", "split"]], "size": ["n", 0.3, 1.5, 0.01], "depth": ["n", 0, 1, 0.01], "levels": ["e", ["smooth", "1", "2", "3", "4", "5", "6", "8"]], "count": ["n", 2, 120, 1], "angle": ["n", 0, 175, 5], "weight": ["n", 0.02, 1, 0.01], "bend": ["n", -4, 4, 0.05], "softness": ["n", 1, 10, 1], "swell": ["n", 0, 1, 0.01], "wave": ["n", 0, 3, 0.05], "wavelength": ["n", 40, 1200, 10], "phase": ["n", 0, 1, 0.01]}, "radial": {"shape": ["e", ["circle", "hexagon", "ring", "peak", "split"]], "size": ["n", 0.3, 1.5, 0.01], "depth": ["n", 0, 1, 0.01], "levels": ["e", ["smooth", "1", "2", "3", "4", "5", "6", "8"]], "mode": ["e", ["rings", "spokes"]], "count": ["n", 2, 160, 1], "angle": ["n", 0, 360, 5], "hole": ["n", 0, 0.9, 0.01], "thin": ["n", 0, 1, 0.01], "thick": ["n", 0, 1, 0.01], "transition": ["n", 0, 240, 1], "curve": ["e", ["bevel", "swell"]]}, "moire": {"shape": ["e", ["circle", "hexagon", "ring", "peak", "split"]], "size": ["n", 0.3, 1.5, 0.01], "depth": ["n", 0, 1, 0.01], "levels": ["e", ["smooth", "1", "2", "3", "4", "5", "6", "8"]], "count": ["n", 2, 120, 1], "angle": ["n", 0, 175, 5], "weight": ["n", 0.02, 1, 0.01], "spread": ["n", -45, 45, 0.5], "ratio": ["n", 0.7, 1.4, 0.01], "push": ["n", -1.5, 1.5, 0.05], "transition": ["n", 0, 240, 1], "curve": ["e", ["bevel", "swell"]]}, "pinch": {"count": ["n", 2, 120, 1], "angle": ["n", 0, 355, 5], "weight": ["n", 0.02, 1, 0.01], "poles": ["n", 1, 4, 1], "position": ["n", -1, 1, 0.01], "strength": ["n", 0, 1, 0.01], "gather": ["n", 0.02, 2, 0.01], "release": ["n", 0.02, 2, 0.01], "fan": ["n", 0, 4, 0.05]}, "vortex": {"count": ["n", 2, 80, 1], "weight": ["n", 0.02, 1, 0.01], "well": ["e", ["bowl", "funnel"]], "depth": ["n", -3, 3, 0.05], "radius": ["n", 0.03, 2, 0.01], "hole": ["n", 0, 0.9, 0.01], "twist": ["n", -720, 720, 5], "fade": ["n", 0, 1, 0.01], "frame": ["e", ["square", "circle"]], "tilt": ["n", 0, 85, 1], "turn": ["n", 0, 355, 5], "x": ["n", -1, 1, 0.01], "y": ["n", -1, 1, 0.01]}};
  function lineVariant(kind, n, saved) { // `saved`: the effect's settings as they stand (on the canvas, a copy of what its board had saved)
    var sc = LINE_VARY[kind] ? { vary: LINE_VARY[kind], saved: saved } : null, q = {};
    if (!sc || n <= 1) return q;
    var seed = kind.charCodeAt(0) + kind.length * 7, keys = Object.keys(sc.vary), j, pass;
    if (keys.length <= 3) { // a board with only a few controls: walk its choices in turn, and step its sliders down a notch each time round
      var turns = 1; keys.forEach(function (k0) { if (sc.vary[k0][0] === 'e') turns = Math.max(turns, sc.vary[k0][1].length); });
      keys.forEach(function (k0) {
        var d0 = sc.vary[k0], c0 = sc.saved[k0];
        if (d0[0] === 'e') { var o0 = d0[1][(d0[1].indexOf(c0) + n - 1) % d0[1].length]; if (o0 !== c0) q[k0] = o0; }
        else { var v0 = Math.round((d0[1] + (d0[2] - d0[1]) * [1, 0.66, 0.33][Math.floor((n - 1) / turns) % 3]) / d0[3]) * d0[3]; v0 = Math.round(v0 * 1000) / 1000; if (v0 !== +c0) q[k0] = v0; }
      });
      return q;
    }
    for (pass = 0; pass < 2 && !Object.keys(q).length; pass++) for (j = 0; j < keys.length; j++) {
      var k = keys[j], d = sc.vary[k], h1 = hash(n, j * 2 + 1 + pass * 97, seed), h2 = hash(n, j * 2 + 2 + pass * 97, seed), cur = sc.saved[k];
      if (pass && j !== n % keys.length) continue; // nothing moved the first time round: move one control for certain
      if (d[0] === 'e') { if (pass || h1 < 0.3) { var o = d[1][Math.floor(h2 * d[1].length) % d[1].length]; if (o === cur) o = d[1][(d[1].indexOf(o) + 1) % d[1].length]; if (o !== cur) q[k] = o; } }
      else if (pass || h1 < 0.5) {
        var range = d[2] - d[1], span = Math.min(range * 0.5, Math.max(Math.abs(+cur) * 0.6, range * 0.12)), v = Math.min(d[2], Math.max(d[1], +cur + (h2 * 2 - 1) * span));
        v = Math.round(Math.round(v / d[3]) * d[3] * 1000) / 1000;
        if (v !== +cur) q[k] = v;
      }
    }
    return q;
  }
  // rotor's sheet: 24 settings, each a different build of the rotor (the first canvas's, unchanged)
  var rotorCache = null;
  function rotorTiles() {
    if (rotorCache) return rotorCache;
    rotorCache = [];
    for (var n = 1; n <= 24; n++) {
      var h = (function (n2) { return function (j) { return hash(n2, j, 53); }; })(n), pick = function (list, j) { return list[Math.floor(h(j) * list.length) % list.length]; };
      var q = { unit: pick(['sector', 'petal', 'bar', 'dot', 'sector', 'petal'], 1) };
      q.count = q.unit === 'dot' ? pick([5, 6, 8, 12, 16], 2) : pick([3, 4, 5, 6, 8, 12, 16, 24, 36], 2);
      q.rings = h(3) < 0.6 ? 1 : 2 + Math.floor(h(4) * 2); q.inner = rnd2(0.1 + 0.4 * h(5)); q.outer = 1; q.width = rnd2(0.3 + 0.6 * h(6));
      q.taper = pick([0, 0, 0.6, 1, -0.6], 7); q.twist = h(8) < 0.4 ? 0 : Math.round((h(9) * 2 - 1) * 24) * 5; q.gap = rnd2(0.1 + 0.2 * h(10)); q.shift = pick([0, 0.5, 0.25], 11);
      rotorCache.push({ label: 'rotor-' + (n < 10 ? '0' : '') + n, q: q });
    }
    return rotorCache;
  }

export { warp, radial, moire, pinch, flow, flowVariants, rotor, rotorTiles, vortex, LINE_REFS, LINE_VARY, lineVariant }
