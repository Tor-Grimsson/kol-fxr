/* LINE SWELL, CORE — the shape field and the line builder every swell effect draws through (plan 76 W4.2).
 *
 * From kol-branding's reorganized canvas (`05-logo-shapes/_files/canvas-organized/project/line-swell.js`, "Line Swell
 * organized", 2026-11-21), carried verbatim. What changed, and only this: the board drew its source on an 800 px
 * canvas and read the pixels back; the engine is pure, so `getField` scans the same picture without one (the first
 * port's, unchanged: `cover`, 4 sub-rows a pixel, held to 8 bits as getImageData was), the lit sphere the image
 * effects show before a source is picked is drawn the same way (`sampleAt`), a letter or a layer comes in as outline
 * rings (`img.rings`) and a photo or a library mark as `img.image(x, y)`, brightness 0 to 1 at a field pixel (the
 * caller fits it to the line box). The board's "view original" is not here. */
/* eslint-disable */

  var N = 800, C = 400, TOL = 0.12, cache = { key: '' };

  var PRESETS = {
    Sun:    { shape: 'circle', letter: 'R', size: 0.92, breakUp: 0.5, pattern: 5, thickPart: 'inside', count: 17, angle: 0, thin: 0.07, thick: 0.66, length: 'shape', overhang: 28, ends: 'square', transition: 90, curve: 'swell', shift: 0, growFrom: 'center', ink: '#111111', ground: '#f4f4f4' },
    Blinds: { shape: 'circle', letter: 'R', size: 0.9, breakUp: 0, pattern: 1, thickPart: 'inside', count: 14, angle: 0, thin: 0, thick: 0.58, length: 'shape', overhang: 0, ends: 'square', transition: 0, curve: 'bevel', shift: 0, growFrom: 'center', ink: '#ffffff', ground: '#000000' },
    Steps:  { shape: 'split', letter: 'R', size: 1, breakUp: 0, pattern: 1, thickPart: 'inside', count: 4, angle: 0, thin: 0.5, thick: 0.5, length: 'frame', overhang: 0, ends: 'square', transition: 130, curve: 'swell', shift: -1, growFrom: 'center', ink: '#111111', ground: '#f4f4f4' },
    Keys:   { shape: 'peak', letter: 'R', size: 0.9, breakUp: 0, pattern: 1, thickPart: 'outside', count: 26, angle: 90, thin: 0.12, thick: 0.55, length: 'frame', overhang: 0, ends: 'square', transition: 0, curve: 'bevel', shift: 0, growFrom: 'center', ink: '#111111', ground: '#f4f4f4' },
    Hex:    { shape: 'hexagon', letter: 'R', size: 0.95, breakUp: 0, pattern: 1, thickPart: 'inside', count: 20, angle: 140, thin: 0, thick: 0.62, length: 'shape', overhang: 0, ends: 'round', transition: 0, curve: 'bevel', shift: 0, growFrom: 'center', ink: '#111111', ground: '#f4f4f4' },
    Ridge:  { shape: 'circle', letter: 'R', size: 1, breakUp: 0.5, pattern: 7, thickPart: 'inside', count: 10, angle: 0, thin: 0.08, thick: 0.8, length: 'frame', overhang: 0, ends: 'square', transition: 44, curve: 'bevel', shift: 0, growFrom: 'base', ink: '#0a1fff', ground: '#f1f1f1' },
    Glyph:  { shape: 'letter', letter: 'S', size: 1, breakUp: 0, pattern: 1, thickPart: 'inside', count: 16, angle: 0, thin: 0.45, thick: 0.45, length: 'frame', overhang: 0, ends: 'square', transition: 26, curve: 'bevel', shift: 0.5, growFrom: 'center', ink: '#ffffff', ground: '#0a1fff' },
    Pulse:  { shape: 'circle', letter: 'R', size: 0.85, breakUp: 0, pattern: 1, thickPart: 'inside', count: 18, angle: 90, thin: 0.22, thick: 0.8, length: 'frame', overhang: 0, ends: 'square', transition: 0, curve: 'bevel', shift: 0, growFrom: 'center', ink: '#ffffff', ground: '#000000' },
    Image:  { shape: 'image', letter: '', size: 1, breakUp: 0, pattern: 1, darkAreas: 'thick', contrast: 1.4, effect: 1, view: 'effect', levels: 0, count: 44, angle: 0, thin: 0.04, thick: 0.95, length: 'frame', overhang: 0, ends: 'square', transition: 14, curve: 'swell', shift: 0, growFrom: 'center', ink: '#111111', ground: '#f4f4f4' },
    // Relief: stepped plateaus rising from each baseline, as swell-06-ridge. Inverted: even lines that jog where the image is dark, as swell-07-glyph.
    Relief:   { shape: 'image', letter: '', size: 1, breakUp: 0, pattern: 1, darkAreas: 'thick', contrast: 1.4, effect: 1, view: 'effect', levels: 3, count: 26, angle: 0, thin: 0.06, thick: 0.95, length: 'frame', overhang: 0, ends: 'square', transition: 30, curve: 'bevel', shift: 0, growFrom: 'base', ink: '#0a1fff', ground: '#f1f1f1' },
    Inverted: { shape: 'image', letter: '', size: 1, breakUp: 0, pattern: 1, darkAreas: 'thick', contrast: 1.4, effect: 1, view: 'effect', levels: 1, count: 24, angle: 0, thin: 0.45, thick: 0.45, length: 'frame', overhang: 0, ends: 'square', transition: 26, curve: 'bevel', shift: 0.5, growFrom: 'center', ink: '#ffffff', ground: '#0a1fff' }
  };
  var INK = '#1e1e1e', GROUND = '#fafafa';
  var LIB_FIT = 544; // a library mark's longest side inside the 640 line box, leaving 48 clear all round
  var STYLE_KEYS = ['levels', 'count', 'thin', 'thick', 'ends', 'transition', 'curve', 'shift', 'growFrom', 'ink', 'ground'];
  function pick(p) { var o = {}; STYLE_KEYS.forEach(function (k) { o[k] = p[k]; }); return o; }
  var STYLES = {
    lines: pick(PRESETS.Image), relief: pick(PRESETS.Relief), inverted: pick(PRESETS.Inverted),
    // Telescope: each line drops through three hard weights, no ramp, where the image gets lighter.
    telescope: { levels: 3, count: 32, thin: 0.1, thick: 0.6, ends: 'square', transition: 0, curve: 'bevel', shift: 0, growFrom: 'center', ink: '#fafafa', ground: '#35363a' }
  };
  function numOf(p) {
    var m = p.motion && p.motion !== 'off' ? p.motion : null, amt = +p.motionAmount || 0, tt = +p.motionT || 0;
    var dv = !m ? 0 : p.motionKind === 'run' ? amt * tt : amt * Math.sin(Math.PI * 2 * tt);
    return function (k, d) { var v = p[k]; v = v === undefined || v === null || v === '' || isNaN(+v) ? d : +v; return k === m ? v + dv : v; };
  }
  function hash(x, y, seed) { var n = Math.sin(x * 127.1 + y * 311.7 + seed * 74.7) * 43758.5453; return n - Math.floor(n); }
  function noise(x, y, seed) {
    var ix = Math.floor(x), iy = Math.floor(y), fx = x - ix, fy = y - iy;
    fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy);
    var a = hash(ix, iy, seed), b = hash(ix + 1, iy, seed), c = hash(ix, iy + 1, seed), d = hash(ix + 1, iy + 1, seed);
    return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
  }
  var ids = new WeakMap(), nextId = 0;
  function idOf(o) { if (!o || (typeof o !== 'object' && typeof o !== 'function')) return 0; if (!ids.has(o)) ids.set(o, ++nextId); return ids.get(o); }
  function addSpan(cov, a, b, w) {
    a = a < 0 ? 0 : a > N ? N : a; b = b < 0 ? 0 : b > N ? N : b;
    if (b <= a) return;
    var ia = Math.floor(a), ib = Math.floor(b), j;
    if (ia === ib) { cov[ia] += (b - a) * w; return; }
    cov[ia] += (ia + 1 - a) * w;
    for (j = ia + 1; j < ib; j++) cov[j] += w;
    if (ib < N) cov[ib] += (b - ib) * w;
  }
  function cover(acc, xsAt, gray) {
    var cov = new Float32Array(N), y, k, x, xs;
    for (y = 0; y < N; y++) {
      cov.fill(0);
      var any = false;
      for (k = 0; k < 4; k++) {
        xs = xsAt(y + (k + 0.5) / 4);
        if (xs.length < 2) continue;
        xs.sort(function (u, v) { return u - v; });
        for (var q = 0; q + 1 < xs.length; q += 2) { addSpan(cov, xs[q], xs[q + 1], 0.25); any = true; }
      }
      if (!any) continue;
      for (x = 0; x < N; x++) { var c = cov[x]; if (c > 0) { if (c > 1) c = 1; acc[y * N + x] = acc[y * N + x] * (1 - c) + gray * c; } }
    }
  }
  function ringXs(rings) {
    return function (sy) {
      var xs = [];
      for (var r = 0; r < rings.length; r++) {
        var p = rings[r];
        for (var i = 0, j = p.length - 1; i < p.length; j = i++) {
          var yi = p[i][1], yj = p[j][1];
          if ((yi > sy) !== (yj > sy)) xs.push(p[i][0] + (sy - yi) * (p[j][0] - p[i][0]) / (yj - yi));
        }
      }
      return xs;
    };
  }
  function circleXs(R) { return function (sy) { var dy = sy - C; if (Math.abs(dy) >= R) return []; var dx = Math.sqrt(R * R - dy * dy); return [C - dx, C + dx]; }; }
  function bothXs(a, b) { return function (sy) { return a(sy).concat(b(sy)); }; }
  function unitRings(rings) {
    var x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
    rings.forEach(function (r) { r.forEach(function (q) { if (q[0] < x0) x0 = q[0]; if (q[0] > x1) x1 = q[0]; if (q[1] < y0) y0 = q[1]; if (q[1] > y1) y1 = q[1]; }); });
    var h = y1 - y0 || 1, cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
    return rings.map(function (r) { return r.map(function (q) { return [(q[0] - cx) / h, (q[1] - cy) / h]; }); });
  }
  function sampleAt(x, y) {
    var bg = 236 + (160 - 236) * (y / N), dx = x - 400, dy = y - 400, dist = Math.sqrt(dx * dx + dy * dy), cov = 0;
    if (dist < 249) cov = 1;
    else if (dist < 251) { for (var a = 0; a < 4; a++) for (var b = 0; b < 4; b++) { var sx = x - 0.5 + (a + 0.5) / 4 - 400, sy = y - 0.5 + (b + 0.5) / 4 - 400; if (sx * sx + sy * sy < 62500) cov += 1 / 16; } }
    var g = bg;
    if (cov > 0) {
      var px = x - 320, py = y - 290, A = 80 * 80 + 110 * 110 - 250 * 250, B = -2 * (px * 80 + py * 110 + 20 * 250), Cq = px * px + py * py - 400;
      var disc = Math.max(0, B * B - 4 * A * Cq), s1 = (-B + Math.sqrt(disc)) / (2 * A), s2 = (-B - Math.sqrt(disc)) / (2 * A), t = -Infinity;
      if (20 + s1 * 250 >= 0) t = s1; if (20 + s2 * 250 >= 0 && s2 > t) t = s2;
      var lit = t <= 0 ? 255 : t < 0.55 ? 255 + (119 - 255) * t / 0.55 : t < 1 ? 119 + (10 - 119) * (t - 0.55) / 0.45 : 10;
      g = bg * (1 - cov) + lit * cov;
    }
    return Math.round(g) / 255;
  }
  function getField(s, img) {
    if (s.shape === 'wave') return { at: s.waveAt, bounds: null, field: null }; // a moving source: asked point by point, never stored
    var env = img || {}, isImg = s.shape === 'image';
    var key = [s.shape, s.letter, s.size, s.breakUp, s.pattern, s.contrast, s.levels, s.depth, s.font, s.weight, s.stretch, s.lean, s.shiftX, s.shiftY, isImg ? idOf(env.image) + '/' + (env.step || 1) : 0, s.shape === 'letter' || s.shape === 'layer' ? idOf(env.rings) : 0].join('|');
    if (cache.key === key) return cache;
    var R = 280 * s.size, i;
    var bounds = new Float32Array(N * N), field = new Float32Array(N * N);
    if (isImg) {
      var at = env.image || sampleAt;
      // the port's: a picture that moves is read at every `step` points, the points between taking the read one's value
      var stp = env.step > 1 ? env.step : 1;
      for (var yy = 0; yy < N; yy++) for (var xx = 0; xx < N; xx++) {
        i = yy * N + xx;
        if (stp > 1) {
          if (yy % stp) { field[i] = field[i - N]; bounds[i] = 1; continue; }
          if (xx % stp) { field[i] = field[i - 1]; bounds[i] = 1; continue; }
        }
        var v = 1 - at(xx + stp / 2, yy + stp / 2);
        v = (v - 0.5) * s.contrast + 0.5; v = v < 0 ? 0 : v > 1 ? 1 : v;
        if (s.levels >= 1) v = Math.round(v * s.levels) / s.levels; // posterize: 1 is a hard threshold, 0 leaves it smooth
        field[i] = v; bounds[i] = 1;
      }
    } else {
      // depth > 0 nests K shrinking copies of the shape, each a step brighter: a stepped falloff toward the middle.
      // K is the level count (1 = flat), or 24 for a smooth falloff when levels is 0.
      var depth = s.depth > 0 ? s.depth : 0, K = depth ? (s.levels >= 1 ? s.levels : 24) : 1, R0 = R, acc = new Float32Array(N * N);
      var poly = function (pts) { return ringXs([pts.map(function (p) { return [C + p[0] * R, C + p[1] * R]; })]); };
      var glyph = s.shape === 'letter' && env.rings && env.rings.length ? unitRings(env.rings) : null;
      for (var q = 0; q < K; q++) {
        R = R0 * (1 - depth * q / K);
        var gray = Math.round(255 * (q + 1) / K), xs;
        if (s.shape === 'hexagon') xs = poly([0, 1, 2, 3, 4, 5].map(function (j) { return [Math.sin(j * Math.PI / 3), -Math.cos(j * Math.PI / 3)]; }));
        else if (s.shape === 'ring') xs = bothXs(circleXs(R), circleXs(R * 0.5));
        else if (s.shape === 'peak') xs = poly([[-1.7, 1.2], [0, -0.55], [1.7, 1.2]]);
        else if (s.shape === 'split') xs = poly([[0.25, -3], [3, -3], [3, 3], [-0.25, 3]]);
        else if (s.shape === 'diamond') xs = poly([[0, -1], [1, 0], [0, 1], [-1, 0]]);
        else if (s.shape === 'triangle') xs = poly([[0, -1], [0.95, 0.72], [-0.95, 0.72]]);
        else if (s.shape === 'letter') {
          // the board set the letter at R × 2.5 px in a heavy sans; its capitals stand about 1.8 R. Then stretch, lean, nudge.
          if (!glyph) continue;
          var hgt = R * 1.8, st = s.stretch || 1, ln = Math.tan((s.lean || 0) * Math.PI / 180), ox = C + (s.shiftX || 0) * R0, oy = C + (s.shiftY || 0) * R0;
          xs = ringXs(glyph.map(function (r) { return r.map(function (p) { var gx = p[0] * hgt, gy = p[1] * hgt; return [ox + st * gx - ln * gy, oy + gy]; }); }));
        } else if (s.shape === 'layer') {
          // the port's: the editor layer's own outline (env.rings, any units, y down), fitted into the 2R square the circle fills
          if (!env.rings || !env.rings.length) continue;
          var lb = unitRings(env.rings), lx0 = Infinity, lx1 = -Infinity;
          lb.forEach(function (r) { r.forEach(function (q) { if (q[0] < lx0) lx0 = q[0]; if (q[0] > lx1) lx1 = q[0]; }); });
          var lk = 2 * R / Math.max(1, lx1 - lx0);
          lk = Math.min(2 * R, lk);
          xs = ringXs(lb.map(function (r) { return r.map(function (q) { return [C + q[0] * lk, C + q[1] * lk]; }); }));
        } else xs = circleXs(R);
        cover(acc, xs, gray);
      }
      R = R0;
      for (i = 0; i < N * N; i++) { var dv = Math.round(acc[i]); field[i] = dv / 255; bounds[i] = dv >= 127 / K ? 1 : 0; }
      if (s.breakUp > 0) {
        var cell = Math.max(30, R * 0.3);
        for (var y = 0; y < N; y++) for (var x = 0; x < N; x++) { i = y * N + x; if (field[i] && noise(x / cell, y / cell, s.pattern) < s.breakUp) field[i] = 0; }
      }
    }
    return cache = { key: key, bounds: bounds, field: field };
  }
  function keepPoints(r0, r1, T, B, gap) {
    var keep = [r0], j = r0;
    for (var k = r0 + 1; k < r1; k++) {
      var ok = true;
      for (var m = j + 1; m <= k && ok; m++) {
        var t = (m - j) / (k + 1 - j);
        if (Math.abs(T[j] + (T[k + 1] - T[j]) * t - T[m]) > TOL || Math.abs(B[j] + (B[k + 1] - B[j]) * t - B[m]) > TOL) ok = false;
      }
      if (!ok || (gap && k - j >= gap) || k - j >= 64) { keep.push(k); j = k; } // the 64 cap keeps long straight runs cheap enough to animate
    }
    if (r1 > r0) keep.push(r1);
    return keep;
  }
  var gradR = 280; // the gradient's half length on the board, from the last mark drawn with one
  var inkAt = [0, 0]; // the middle of the last mark drawn, measured from the frame's middle
  function seat(on) { var x = on ? inkAt[0] : 0, y = on ? inkAt[1] : 0; return 'translate(' + Math.round((600 - x) * 10) / 10 + ' ' + Math.round((400 - y) * 10) / 10 + ')'; }
  function buildPath(s, img) {
    var f0 = getField(s, img), bounds = f0.bounds, field = f0.field, atFn = f0.at || null;
    var BOX = s.shape === 'image' ? 640 : 560, HB = BOX / 2, pitch = BOX / s.count;
    var th = s.angle * Math.PI / 180, cos = Math.cos(th), sin = Math.sin(th);
    // The lines turn inside an upright frame. E is how far turned lines must reach to cover that frame, so the frame itself never turns.
    // `s.first` (the port's): the first canvas's frame, which turned with the lines, so a mark saved from it draws as it did
    var first = !!s.first, E = first ? HB : Math.ceil(HB * (Math.abs(cos) + Math.abs(sin)) - 1e-6), M = 2 * E + 1;
    var i0 = first ? 0 : Math.ceil((HB - E) / pitch - 0.5 - 1e-9), i1 = first ? s.count - 1 : Math.floor((HB + E) / pitch - 0.5 + 1e-9);
    var bx0 = Infinity, by0 = Infinity, bx1 = -Infinity, by1 = -Infinity; // where the ink lands, so the board can center it
    var mark = function (uu, t) { var wx = uu * cos - t * sin, wy = uu * sin + t * cos; if (wx < bx0) bx0 = wx; if (wx > bx1) bx1 = wx; if (wy < by0) by0 = wy; if (wy > by1) by1 = wy; };
    var out = s.thickPart === 'outside', n = Math.round(s.transition), h = n >> 1;
    var r = function (v) { return Math.round(v * 100) / 100; };
    var f = new Float32Array(M), g = new Float32Array(M), W = new Float32Array(M), T = new Float32Array(M), B = new Float32Array(M), pre = new Float32Array(M + 1);
    var d = '', i, k, m;
    // gradient: along one direction the mark goes from the plain filled shape (0) to the full effect (1)
    var GR = s.grad || null, inB = GR ? new Uint8Array(M) : null, Mk = GR ? new Float32Array(M) : null;
    var gth = GR ? GR.angle * Math.PI / 180 : 0, gx = Math.cos(gth), gy = Math.sin(gth), gR = HB * (s.shape === 'image' ? 1 : (s.size || 1)), gspan = GR ? GR.end - GR.start : 1;
    if (Math.abs(gspan) < 0.001) gspan = 0.001;
    if (GR) gradR = gR;
    var gmAt = function (uu, vv) { return ((((uu * cos - vv * sin) * gx + (uu * sin + vv * cos) * gy) / gR + 1) / 2 - GR.start) / gspan; };
    // solid: the part of the shape on one side of a straight cut is filled; the lines keep the rest
    var solidOn = s.solid > 0, sph = (s.solidTurn || 0) * Math.PI / 180, scp = Math.cos(sph), ssp = Math.sin(sph), slim = (s.solid * 2 - 1) * 280 * (s.size || 1);
    var inSolid = function (uu2, vv2) { return uu2 * scp + vv2 * ssp < slim; };
    for (i = i0; i <= i1; i++) {
      var v = -HB + (i + 0.5) * pitch, k0 = M, k1 = -1, kb0 = M, kb1 = -1;
      for (k = 0; k < M; k++) {
        var u = -E + k, x = Math.round(C + u * cos - v * sin), y = Math.round(C + u * sin + v * cos);
        var inC = x >= 0 && y >= 0 && x < N && y < N && (first || (Math.abs(x - C) <= HB && Math.abs(y - C) <= HB)), idx = y * N + x, val = !inC ? 0 : atFn ? atFn(C + u * cos - v * sin, C + u * sin + v * cos) : field[idx];
        f[k] = out ? 1 - val : val;
        if (inC) { if (k < kb0) kb0 = k; kb1 = k; }
        if (GR) inB[k] = (atFn ? val > 0.5 : (inC && bounds[idx] > 0.5)) ? 1 : 0;
        if (atFn ? val > 0.5 : (inC && bounds[idx] > 0.5)) { if (k < k0) k0 = k; k1 = k; } // for a wave, the filled stretch is the shape
      }
      if (s.keys > 0 && s.shape === 'image' && img && img.picture) { // the port's: piano on a picture of its own (Labs): the block where it is dark, the narrower one mid, the hairline light
        var kw = Math.max(4, Math.round(pitch * 0.75)), khi = 1 - 0.6 * s.keys, klo = khi / 2;
        for (k = 0; k < M; k += kw) {
          var ks = 0, ke = Math.min(M, k + kw), kq;
          for (kq = k; kq < ke; kq++) ks += f[kq];
          ks /= ke - k; ks = ks > khi ? 1 : ks > klo ? 0.5 : 0;
          for (kq = k; kq < ke; kq++) f[kq] = ks;
        }
      } else if (s.keys > 0 && k1 >= 0) { // piano: each line is a block, a narrower block, then a hairline, with its own lengths
        var ksp = Math.max(1, k1 - k0), ksd = s.pattern || 1, kf1 = Math.min(1, s.keys * (0.35 + 0.65 * hash(i, 1, ksd))), kf2 = (1 - kf1) * Math.min(1, s.keys * 0.9 * hash(i, 2, ksd));
        var kfrom = s.keysFrom === 'alternate' ? (i % 2 ? 'end' : 'start') : (s.keysFrom || 'start');
        for (k = 0; k < M; k++) {
          if (k < k0 || k > k1) { f[k] = 0; continue; }
          var tk = (k - k0) / ksp; if (kfrom === 'end') tk = 1 - tk; else if (kfrom === 'middle') tk = Math.abs(tk - 0.5) * 2;
          f[k] = tk < kf1 ? 1 : tk < kf1 + kf2 ? 0.5 : 0;
        }
      }
      if (kb1 < 0) continue;
      var a = kb0, b = kb1;
      if (s.length === 'shape') { if (k1 < 0) continue; a = Math.max(kb0, k0 - s.overhang); b = Math.min(kb1, k1 + s.overhang); }
      if (n > 1) { // box filter along the line: a hard edge becomes a straight ramp of that length
        for (k = 0; k < M; k++) pre[k + 1] = pre[k] + f[k];
        for (k = 0; k < M; k++) {
          var lo = k - h, hi = k + h;
          var sum = pre[Math.min(M, hi + 1)] - pre[Math.max(0, lo)] + (lo < 0 ? -lo * f[0] : 0) + (hi > M - 1 ? (hi - M + 1) * f[M - 1] : 0);
          var t = sum / (2 * h + 1); g[k] = s.curve === 'swell' ? t * t * (3 - 2 * t) : t;
        }
      } else g.set(f);
      if (s.effect < 1) for (k = 0; k < M; k++) g[k] = 0.5 + (g[k] - 0.5) * s.effect; // master: 0 is every line at the same middle weight
      for (k = 0; k < M; k++) W[k] = k < a || k > b ? 0 : (s.thin + (s.thick - s.thin) * g[k]) * pitch;
      if (s.taper && k1 >= 0) { // taper: weight runs down to a point across the shape; negative flips the direction
        var span = Math.max(1, k1 - k0);
        for (k = k0; k <= k1; k++) { var tt = (k - k0) / span; if (s.taper < 0) tt = 1 - tt; W[k] *= 1 - Math.abs(s.taper) * tt; }
      }
      if (solidOn) for (k = a; k <= b; k++) if ((k - E) * scp + v * ssp < slim + (s.solidGap || 0)) W[k] = 0; // solidGap pulls the lines back from the cut
      if (s.dash > 0) { // dash: the line breaks into segments, longer where the field is stronger; odd lines sit half a step over
        for (k = a; k <= b; k++) { var ph = ((k - E + HB + (((i % 2) + 2) % 2) * s.dash / 2 + s.dash * 64) % s.dash) / s.dash; if (ph >= 0.12 + 0.88 * g[k]) W[k] = 0; }
      }
      if (GR) for (k = 0; k < M; k++) { // lines swell until they touch, which reads as the plain shape
        var gm = gmAt(k - E, v); gm = gm < 0 ? 0 : gm > 1 ? 1 : gm;
        Mk[k] = gm; W[k] = gm <= 0 ? 0 : (inB[k] ? pitch * 1.04 : 0) * (1 - gm) + W[k] * gm; // where it is all shape, the true outline below draws it
      }
      var P = s.world
        ? function (q, t) { var uu = q - E; mark(uu, t); return r(uu * cos - t * sin) + ' ' + r(uu * sin + t * cos); }
        : function (q, t) { mark(q - E, t); return (q - E) + ' ' + r(t); };
      for (k = a; k <= b; k++) { // each run of ink becomes one closed outline
        if (W[k] < 0.05) continue;
        var r0 = k; while (k < b && W[k + 1] >= 0.05) k++; var r1 = k;
        for (m = r0; m <= r1; m++) {
          var w = W[m];
          if (s.ends === 'round') { var dist = Math.min(m - r0, r1 - m) + 0.5, rad = w / 2; if (dist < rad) { var ef = Math.sqrt(1 - Math.pow(1 - dist / rad, 2)); w *= GR ? 1 - (1 - ef) * Mk[m] : ef; } }
          var c = v + (s.shift - (s.amp || 0)) * pitch * g[m] - (s.growFrom === 'base' ? (W[m] - s.thin * pitch) / 2 : 0);
          if (GR) c = v + (c - v) * Mk[m];
          T[m] = c - w / 2; B[m] = c + w / 2;
        }
        var kp = keepPoints(r0, r1, T, B);
        d += 'M' + kp.map(function (q) { return P(q, T[q]); }).join('L') +
             'L' + kp.reverse().map(function (q) { return P(q, B[q]); }).join('L') + 'Z';
      }
    }
    if (solidOn || GR) { // the fill, as one-pixel rows; under a gradient, the part that is all shape gets its true outline too inside the true outline, in the same path so no seams show
      var PS = s.world ? function (uu3, t) { mark(uu3, t); return r(uu3 * cos - t * sin) + ' ' + r(uu3 * sin + t * cos); } : function (uu3, t) { mark(uu3, t); return r(uu3) + ' ' + r(t); };
      for (var row = -E; row < E; row++) {
        var run = -1;
        for (k = 0; k <= M; k++) {
          var on = false;
          if (k < M) { var su = k - E, sx = Math.round(C + su * cos - (row + 0.5) * sin), sy = Math.round(C + su * sin + (row + 0.5) * cos);
            on = sx >= 0 && sy >= 0 && sx < N && sy < N && (first || (Math.abs(sx - C) <= HB && Math.abs(sy - C) <= HB)) && (atFn ? atFn(C + su * cos - (row + 0.5) * sin, C + su * sin + (row + 0.5) * cos) > 0.5 : bounds[sy * N + sx] > 0.5) && ((solidOn && inSolid(su, row + 0.5)) || (GR && gmAt(su, row + 0.5) <= 0.02)); }
          if (on && run < 0) run = k;
          if (!on && run >= 0) { var ua = run - E - 0.5, ub = k - E - 0.5;
            d += 'M' + PS(ua, row - 0.1) + 'L' + PS(ub, row - 0.1) + 'L' + PS(ub, row + 1.1) + 'L' + PS(ua, row + 1.1) + 'Z'; run = -1; }
        }
      }
    }
    inkAt = bx1 >= bx0 ? [(bx0 + bx1) / 2, (by0 + by1) / 2] : [0, 0];
    return d;
  }
  function ext() { var o = {}; for (var a = 0; a < arguments.length; a++) for (var k in arguments[a]) o[k] = arguments[a][k]; return o; }
  var PALETTES = {
    'ink on paper': ['#111111', '#f4f4f4'], 'paper on ink': ['#ffffff', '#000000'], 'white on blue': ['#ffffff', '#0a1fff'],
    'blue on paper': ['#0a1fff', '#f1f1f1'], 'red on ink': ['#e5303f', '#111111'], 'light on grey': ['#fafafa', '#35363a']
  };
  var TAU = Math.PI * 2;
  function r2(v) { return Math.round(v * 100) / 100; }
  function rnd2(v) { return Math.round(v * 100) / 100; }
  function rng(seed) { var a = seed >>> 0; return function () { a = (a + 0x6D2B79F5) | 0; var t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

  // One colour model on every effect (plan 76, the ticket's recommendation, taken): a palette by name; `custom`, the two
  // colours as set (an empty one falls back to `fb`'s); anything else (`preset`) the effect's own two, `own`.
  function colorOf(p, own, fb) {
    var pal = PALETTES[p.palette];
    if (pal) return { ink: pal[0], ground: pal[1] };
    if (p.palette === 'custom') return { ink: p.ink || fb.ink, ground: p.ground || fb.ground };
    return own;
  }

export { keepPoints, colorOf, N, C, PRESETS, INK, GROUND, LIB_FIT, STYLES, numOf, hash, noise, unitRings, sampleAt, getField, buildPath, seat, ext, PALETTES, TAU, r2, rnd2, rng }
/* the gradient's half length on the board, from the last mark drawn with one */
export const lastGradR = () => gradR
