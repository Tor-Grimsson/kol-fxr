/* Line Swell engine: parallel lines whose weight follows a shape or an image. One global, LineSwell.vals(). */
(function () {
  var N = 800, C = 400, TOL = 0.12, ctx = null, cache = { key: '' }, sample = null, seq = 0;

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

  var STYLE_KEYS = ['levels', 'count', 'thin', 'thick', 'ends', 'transition', 'curve', 'shift', 'growFrom', 'ink', 'ground'];
  function pick(p) { var o = {}; STYLE_KEYS.forEach(function (k) { o[k] = p[k]; }); return o; }
  var STYLES = {
    lines: pick(PRESETS.Image), relief: pick(PRESETS.Relief), inverted: pick(PRESETS.Inverted),
    // Telescope: each line drops through three hard weights, no ramp, where the image gets lighter.
    telescope: { levels: 3, count: 32, thin: 0.1, thick: 0.6, ends: 'square', transition: 0, curve: 'bevel', shift: 0, growFrom: 'center', ink: '#fafafa', ground: '#35363a' }
  };

  // The source image as the lines read it: cover-fitted, cropped to the 640 px line box.
  function sourceURL(img) {
    img = img || sampleImage();
    if (img.__src) return img.__src;
    var c = document.createElement('canvas'); c.width = c.height = 640;
    var iw = img.naturalWidth || img.width, ih = img.naturalHeight || img.height, k = Math.max(N / iw, N / ih);
    c.getContext('2d').drawImage(img, 320 - iw * k / 2, 320 - ih * k / 2, iw * k, ih * k);
    return img.__src = c.toDataURL('image/jpeg', 0.88);
  }

  // Reads a number from the tweaks. When a board's Motion section names this tweak, the loop adds to it:
  // swing goes there and back (a sine), run goes steadily one way (seamless when the amount is one full turn of the thing).
  function numOf(p) {
    var m = p.motion && p.motion !== 'off' ? p.motion : null, amt = +p.motionAmount || 0, tt = +p.motionT || 0;
    var dv = !m ? 0 : p.motionKind === 'run' ? amt * tt : amt * Math.sin(Math.PI * 2 * tt);
    return function (k, d) { var v = p[k]; v = v === undefined || v === null || v === '' || isNaN(+v) ? d : +v; return k === m ? v + dv : v; };
  }
  function context() {
    if (!ctx) { var cv = document.createElement('canvas'); cv.width = cv.height = N; ctx = cv.getContext('2d', { willReadFrequently: true }); }
    return ctx;
  }
  // A lit sphere on a soft ground, so the image board shows the effect before anything is uploaded.
  function sampleImage() {
    if (sample) return sample;
    var c = document.createElement('canvas'); c.width = c.height = N; var x = c.getContext('2d');
    var g = x.createLinearGradient(0, 0, 0, N); g.addColorStop(0, '#ececec'); g.addColorStop(1, '#a0a0a0');
    x.fillStyle = g; x.fillRect(0, 0, N, N);
    g = x.createRadialGradient(320, 290, 20, 400, 400, 270); g.addColorStop(0, '#ffffff'); g.addColorStop(0.55, '#777777'); g.addColorStop(1, '#0a0a0a');
    x.fillStyle = g; x.beginPath(); x.arc(400, 400, 250, 0, 7); x.fill();
    return sample = c;
  }
  function hash(x, y, seed) { var n = Math.sin(x * 127.1 + y * 311.7 + seed * 74.7) * 43758.5453; return n - Math.floor(n); }
  function noise(x, y, seed) {
    var ix = Math.floor(x), iy = Math.floor(y), fx = x - ix, fy = y - iy;
    fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy);
    var a = hash(ix, iy, seed), b = hash(ix + 1, iy, seed), c = hash(ix, iy + 1, seed), d = hash(ix + 1, iy + 1, seed);
    return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
  }

  // Two 800 × 800 masks: bounds (the plain shape, sets line length) and field (what goes thick).
  function getField(s, img) {
    if (s.shape === 'wave') return { at: s.waveAt, bounds: null, field: null }; // a moving source: asked point by point, never stored
    var isImg = s.shape === 'image';
    if (isImg && !img) img = sampleImage();
    if (isImg && !img.__ls) img.__ls = ++seq;
    var key = [s.shape, s.letter, s.size, s.breakUp, s.pattern, s.contrast, s.levels, s.depth, s.font, s.weight, s.stretch, s.lean, s.shiftX, s.shiftY, isImg ? img.__ls : 0].join('|');
    if (cache.key === key) return cache;
    var x2 = context(), R = 280 * s.size, i, d;
    var bounds = new Float32Array(N * N), field = new Float32Array(N * N);
    if (isImg) {
      var iw = img.naturalWidth || img.width, ih = img.naturalHeight || img.height, k = Math.max(N / iw, N / ih);
      x2.fillStyle = '#fff'; x2.fillRect(0, 0, N, N);
      x2.drawImage(img, C - iw * k / 2, C - ih * k / 2, iw * k, ih * k);
      d = x2.getImageData(0, 0, N, N).data;
      for (i = 0; i < N * N; i++) {
        var v = 1 - (d[i * 4] * 0.299 + d[i * 4 + 1] * 0.587 + d[i * 4 + 2] * 0.114) / 255;
        v = (v - 0.5) * s.contrast + 0.5; v = v < 0 ? 0 : v > 1 ? 1 : v;
        if (s.levels >= 1) v = Math.round(v * s.levels) / s.levels; // posterize: 1 is a hard threshold, 0 leaves it smooth
        field[i] = v; bounds[i] = 1;
      }
    } else {
      // depth > 0 nests K shrinking copies of the shape, each a step brighter: a stepped falloff toward the middle.
      // K is the level count (1 = flat), or 24 for a smooth falloff when levels is 0.
      var depth = s.depth > 0 ? s.depth : 0, K = depth ? (s.levels >= 1 ? s.levels : 24) : 1, R0 = R;
      x2.fillStyle = '#000'; x2.fillRect(0, 0, N, N);
      var poly = function (pts) { pts.forEach(function (p, j) { x2[j ? 'lineTo' : 'moveTo'](C + p[0] * R, C + p[1] * R); }); };
      for (var q = 0; q < K; q++) {
        R = R0 * (1 - depth * q / K);
        var gray = Math.round(255 * (q + 1) / K);
        x2.fillStyle = 'rgb(' + gray + ',' + gray + ',' + gray + ')'; x2.beginPath();
        if (s.shape === 'hexagon') poly([0, 1, 2, 3, 4, 5].map(function (j) { return [Math.sin(j * Math.PI / 3), -Math.cos(j * Math.PI / 3)]; }));
        else if (s.shape === 'ring') { x2.arc(C, C, R, 0, 7); x2.moveTo(C + R * 0.5, C); x2.arc(C, C, R * 0.5, 0, 7); }
        else if (s.shape === 'peak') poly([[-1.7, 1.2], [0, -0.55], [1.7, 1.2]]);
        else if (s.shape === 'split') poly([[0.25, -3], [3, -3], [3, 3], [-0.25, 3]]);
        else if (s.shape === 'diamond') poly([[0, -1], [1, 0], [0, 1], [-1, 0]]);
        else if (s.shape === 'triangle') poly([[0, -1], [0.95, 0.72], [-0.95, 0.72]]);
        else if (s.shape === 'letter') {
          // any installed font by name, falling back to the heavy system sans; then stretch, lean and nudge the letter
          var lw = Math.round(s.weight) || 900, fam = s.font && String(s.font).trim() ? '"' + String(s.font).trim().replace(/["\\]/g, '') + '", ' : '';
          x2.font = lw + ' ' + (R * 2.5) + 'px ' + fam + (lw >= 800 ? '"Arial Black", ' : '') + '"Helvetica Neue", Arial, sans-serif'; x2.textAlign = 'center';
          var g = s.letter || 'R', m = x2.measureText(g);
          x2.save(); x2.translate(C + (s.shiftX || 0) * R0, C + (s.shiftY || 0) * R0); x2.transform(s.stretch || 1, 0, -Math.tan((s.lean || 0) * Math.PI / 180), 1, 0, 0);
          x2.fillText(g, 0, (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2); x2.restore();
        } else x2.arc(C, C, R, 0, 7);
        x2.fill('evenodd');
      }
      R = R0;
      d = x2.getImageData(0, 0, N, N).data;
      for (i = 0; i < N * N; i++) { field[i] = d[i * 4] / 255; bounds[i] = d[i * 4] >= 127 / K ? 1 : 0; }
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

  function buildPath(s, img) {
    var f0 = getField(s, img), bounds = f0.bounds, field = f0.field, atFn = f0.at || null;
    var BOX = s.shape === 'image' ? 640 : 560, M = BOX + 1, pitch = BOX / s.count;
    var th = s.angle * Math.PI / 180, cos = Math.cos(th), sin = Math.sin(th);
    var out = s.thickPart === 'outside', n = Math.round(s.transition), h = n >> 1;
    var r = function (v) { return Math.round(v * 100) / 100; };
    var f = new Float32Array(M), g = new Float32Array(M), W = new Float32Array(M), T = new Float32Array(M), B = new Float32Array(M), pre = new Float32Array(M + 1);
    var d = '', i, k, m;
    // solid: the part of the shape on one side of a straight cut is filled; the lines keep the rest
    var solidOn = s.solid > 0, sph = (s.solidTurn || 0) * Math.PI / 180, scp = Math.cos(sph), ssp = Math.sin(sph), slim = (s.solid * 2 - 1) * 280 * (s.size || 1);
    var inSolid = function (uu2, vv2) { return uu2 * scp + vv2 * ssp < slim; };
    for (i = 0; i < s.count; i++) {
      var v = -BOX / 2 + (i + 0.5) * pitch, k0 = M, k1 = -1;
      for (k = 0; k < M; k++) {
        var u = -BOX / 2 + k, x = Math.round(C + u * cos - v * sin), y = Math.round(C + u * sin + v * cos);
        var inC = x >= 0 && y >= 0 && x < N && y < N, idx = y * N + x, val = atFn ? atFn(C + u * cos - v * sin, C + u * sin + v * cos) : (inC ? field[idx] : 0);
        f[k] = out ? 1 - val : val;
        if (atFn ? val > 0.5 : (inC && bounds[idx] > 0.5)) { if (k < k0) k0 = k; k1 = k; } // for a wave, the filled stretch is the shape
      }
      if (s.keys > 0 && k1 >= 0) { // piano: each line is a block, a narrower block, then a hairline, with its own lengths
        var ksp = Math.max(1, k1 - k0), ksd = s.pattern || 1, kf1 = Math.min(1, s.keys * (0.35 + 0.65 * hash(i, 1, ksd))), kf2 = (1 - kf1) * Math.min(1, s.keys * 0.9 * hash(i, 2, ksd));
        var kfrom = s.keysFrom === 'alternate' ? (i % 2 ? 'end' : 'start') : (s.keysFrom || 'start');
        for (k = 0; k < M; k++) {
          if (k < k0 || k > k1) { f[k] = 0; continue; }
          var tk = (k - k0) / ksp; if (kfrom === 'end') tk = 1 - tk; else if (kfrom === 'middle') tk = Math.abs(tk - 0.5) * 2;
          f[k] = tk < kf1 ? 1 : tk < kf1 + kf2 ? 0.5 : 0;
        }
      }
      var a = 0, b = M - 1;
      if (s.length === 'shape') { if (k1 < 0) continue; a = Math.max(0, k0 - s.overhang); b = Math.min(M - 1, k1 + s.overhang); }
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
      if (solidOn) for (k = a; k <= b; k++) if ((k - BOX / 2) * scp + v * ssp < slim + (s.solidGap || 0)) W[k] = 0; // solidGap pulls the lines back from the cut
      if (s.dash > 0) { // dash: the line breaks into segments, longer where the field is stronger; odd lines sit half a step over
        for (k = a; k <= b; k++) { var ph = ((k + (i % 2) * s.dash / 2) % s.dash) / s.dash; if (ph >= 0.12 + 0.88 * g[k]) W[k] = 0; }
      }
      var P = s.world
        ? function (q, t) { var uu = q - BOX / 2; return r(uu * cos - t * sin) + ' ' + r(uu * sin + t * cos); }
        : function (q, t) { return (q - BOX / 2) + ' ' + r(t); };
      for (k = a; k <= b; k++) { // each run of ink becomes one closed outline
        if (W[k] < 0.05) continue;
        var r0 = k; while (k < b && W[k + 1] >= 0.05) k++; var r1 = k;
        for (m = r0; m <= r1; m++) {
          var w = W[m];
          if (s.ends === 'round') { var dist = Math.min(m - r0, r1 - m) + 0.5, rad = w / 2; if (dist < rad) w *= Math.sqrt(1 - Math.pow(1 - dist / rad, 2)); }
          var c = v + s.shift * pitch * g[m] - (s.growFrom === 'base' ? (W[m] - s.thin * pitch) / 2 : 0);
          T[m] = c - w / 2; B[m] = c + w / 2;
        }
        var kp = keepPoints(r0, r1, T, B);
        d += 'M' + kp.map(function (q) { return P(q, T[q]); }).join('L') +
             'L' + kp.reverse().map(function (q) { return P(q, B[q]); }).join('L') + 'Z';
      }
    }
    if (solidOn) { // the fill, as one-pixel rows inside the true outline, in the same path so no seams show
      var PS = s.world ? function (uu3, t) { return r(uu3 * cos - t * sin) + ' ' + r(uu3 * sin + t * cos); } : function (uu3, t) { return r(uu3) + ' ' + r(t); };
      for (var row = -BOX / 2; row < BOX / 2; row++) {
        var run = -1;
        for (k = 0; k <= M; k++) {
          var on = false;
          if (k < M) { var su = k - BOX / 2, sx = Math.round(C + su * cos - (row + 0.5) * sin), sy = Math.round(C + su * sin + (row + 0.5) * cos);
            on = sx >= 0 && sy >= 0 && sx < N && sy < N && (atFn ? atFn(C + su * cos - (row + 0.5) * sin, C + su * sin + (row + 0.5) * cos) > 0.5 : bounds[sy * N + sx] > 0.5) && inSolid(su, row + 0.5); }
          if (on && run < 0) run = k;
          if (!on && run >= 0) { var ua = run - BOX / 2 - 0.5, ub = k - BOX / 2 - 0.5;
            d += 'M' + PS(ua, row - 0.1) + 'L' + PS(ub, row - 0.1) + 'L' + PS(ub, row + 1.1) + 'L' + PS(ua, row + 1.1) + 'Z'; run = -1; }
        }
      }
    }
    return d;
  }

  // props: the board's tweak values. name: the preset whose values fill anything not set. img: an Image, for the image board.
  function vals(props, name, img) {
    var base = PRESETS[name] || PRESETS.Sun, s = {}, k;
    props = props || {};
    for (k in base) { var p = props[k]; s[k] = p === undefined || p === null || p === '' ? base[k] : (typeof base[k] === 'number' ? +p : p); }
    // The image board's preset tweak: anything but custom overrides the style sliders. Effect, view, contrast, angle stay live.
    var style = s.shape === 'image' && props.preset && props.preset !== 'custom' ? STYLES[props.preset] : null;
    if (style) for (k in style) s[k] = style[k];
    if (s.darkAreas) s.thickPart = s.darkAreas === 'thin' ? 'outside' : 'inside';
    s.count = Math.max(1, Math.round(s.count));
    if (s.levels !== undefined) s.levels = Math.max(0, Math.round(s.levels));
    var d = '', src = '', original = s.view === 'original';
    try { if (original) src = sourceURL(img); else d = buildPath(s, img); } catch (e) { d = ''; }
    return { d: d, rot: 'translate(600 400) rotate(' + s.angle + ')', ink: s.ink, ground: s.ground, src: src, showOriginal: original };
  }

  // ---------- Wave as a source: the two oscillators, read as "where is it heavy" at any point, at any moment of the loop ----------
  function waveField(p, num, clamp, depth, levels) {
    var S = 280, TAU2 = Math.PI * 2;
    var amp1 = num('waveAmp', 0.5) * S, wl1 = clamp(num('waveLength', 1), 0.1, 6) * 2 * S, band = clamp(num('waveBand', 0.45), 0, 2) * S, off = num('waveOffset', 0) * TAU2;
    var amp2 = num('waveAmp2', 0.25) * S, wl2 = clamp(num('waveLength2', 0.9), 0.1, 6) * 2 * S;
    var cycA = clamp(Math.round(num('waveSpeed', 1)), 0, 8), cycB = clamp(Math.round(num('waveSpeed2', 1)), 0, 8);
    var dirA = p.waveDir === 'left' ? -1 : 1, dirB = p.waveDir2 === 'left' ? -1 : 1;
    if (p.waveSync === true || p.waveSync === 'true') {
      var hr = String(p.waveHarmonic || '2:1').split(':'), hn = Math.max(1, +hr[0] || 1), hd = Math.max(1, +hr[1] || 1);
      wl2 = wl1 * hd / hn; cycB = cycA * hn; cycA = cycA * hd;
    }
    var tw = (((+p.waveT || 0) % 1) + 1) % 1, phA = TAU2 * tw * cycA * dirA, phB = TAU2 * tw * cycB * dirB + off;
    var fillA = p.waveFill || 'center', fillB = p.waveFill2 || 'center', comb = p.waveCombine || 'between';
    var invA = p.waveInvert === true || p.waveInvert === 'true', invB = p.waveInvert2 === true || p.waveInvert2 === 'true';
    var cA = -band / 2, cB = band / 2, tr = num('waveTurn', 0) * Math.PI / 180, ct = Math.cos(tr), st2 = Math.sin(tr), FAR = S * 1.6;
    var inside = function (mode, y, wv, cen) { return mode === 'above' ? y < wv : mode === 'below' ? y > wv : mode === 'center' ? (y - cen) * (y - wv) < 0 : false; };
    return function (cx, cy) {
      var X = cx - C, Y = cy - C, x = X * ct + Y * st2, y = -X * st2 + Y * ct;
      if (y <= -FAR || y >= FAR) return 0;
      var yA = cA + amp1 * Math.sin(TAU2 * x / wl1 - phA), yB = cB + amp2 * Math.sin(TAU2 * x / wl2 - phB);
      var on = function (yy) {
        if (comb === 'between') return (yy - yA) * (yy - yB) < 0;
        var ia = inside(fillA, yy, yA, cA) !== invA, ib = inside(fillB, yy, yB, cB) !== invB;
        return comb === 'intersect' ? ia && ib : comb === 'subtract' ? ia && !ib : comb === 'exclude' ? ia !== ib : ia || ib;
      };
      if (!on(y)) return 0;
      if (!(depth > 0)) return 1;
      // depth: 1 in the middle of this filled stretch, falling toward its edges, so stepped presets have something to step on
      var bp = [-FAR, FAR, yA, yB, cA, cB].sort(function (u, v) { return u - v; }), j = 0, lo, hi;
      while (j < 4 && bp[j + 1] <= y) j++;
      lo = bp[j]; hi = bp[j + 1];
      var a = j, b = j + 1;
      while (a > 0 && (bp[a] - bp[a - 1] < 0.01 || on((bp[a] + bp[a - 1]) / 2))) { a--; lo = bp[a]; }
      while (b < 5 && (bp[b + 1] - bp[b] < 0.01 || on((bp[b] + bp[b + 1]) / 2))) { b++; hi = bp[b]; }
      var val = 1 - depth + depth * Math.min(1, Math.min(y - lo, hi - y) / Math.max(1, (hi - lo) / 2));
      return levels >= 2 ? Math.max(1 / levels, Math.ceil(val * levels) / levels) : val;
    };
  }

  // ---------- the master board: one unit, either source, every preset ----------
  // A preset is the base. Every tweak adjusts that base and is neutral at its default, so no slider is ever dead.
  function ext() { var o = {}; for (var a = 0; a < arguments.length; a++) for (var k in arguments[a]) o[k] = arguments[a][k]; return o; }
  var ON_SHAPE = { shape: 'circle', letter: 'R', size: 0.92, thickPart: 'inside' };
  var MASTER = {
    sun:       ext(PRESETS.Sun, { depth: 0, levels: 0 }),
    blinds:    ext(PRESETS.Blinds, { depth: 0, levels: 1 }),
    steps:     ext(PRESETS.Steps, { depth: 0, levels: 1 }),
    keys:      ext(PRESETS.Keys, { depth: 0, levels: 1 }),
    hex:       ext(PRESETS.Hex, { depth: 0, levels: 1 }),
    ridge:     ext(PRESETS.Ridge, { depth: 0, levels: 3 }),
    glyph:     ext(PRESETS.Glyph, { depth: 0, levels: 1 }),
    pulse:     ext(PRESETS.Pulse, { depth: 0, levels: 1 }),
    lines:     ext(PRESETS.Image, ON_SHAPE, { depth: 0.85, levels: 0 }),
    relief:    ext(PRESETS.Relief, ON_SHAPE, { depth: 0.85, levels: 3 }),
    inverted:  ext(PRESETS.Inverted, ON_SHAPE, { depth: 0, levels: 1 }),
    telescope: ext(PRESETS.Image, STYLES.telescope, ON_SHAPE, { size: 0.95, depth: 0.75, levels: 3 }),
    taper:     ext(PRESETS.Hex, { depth: 0, levels: 1, taper: 1, ends: 'square', thick: 0.8, count: 14 }),
    dash:      ext(PRESETS.Sun, { breakUp: 0, depth: 0.85, levels: 0, count: 20, thin: 0.5, thick: 0.5, transition: 0, length: 'frame', ends: 'round', dash: 30 }),
    half:      ext(PRESETS.Hex, { depth: 0, levels: 1, angle: 0, ends: 'square', thin: 0, thick: 0.5, count: 14, solid: 0.5, solidTurn: 0, ink: '#fafafa', ground: '#35363a' }),
    piano:     ext(PRESETS.Blinds, { depth: 0, levels: 1, shape: 'triangle', size: 0.95, count: 13, thin: 0.06, thick: 0.72, length: 'shape', overhang: 36, transition: 0, keys: 0.7, keysFrom: 'start', pattern: 4, ink: '#fafafa', ground: '#35363a' })
  };
  var PALETTES = {
    'ink on paper': ['#111111', '#f4f4f4'], 'paper on ink': ['#ffffff', '#000000'], 'white on blue': ['#ffffff', '#0a1fff'],
    'blue on paper': ['#0a1fff', '#f1f1f1'], 'red on ink': ['#e5303f', '#111111'], 'light on grey': ['#fafafa', '#35363a']
  };
  // What a shape source looks like before the lines: the falloff as grey, dark where lines go thick.
  function fieldURL(s) {
    var f = getField(s, null); if (f.url) return f.url;
    if (f.at) { // a moving source is sampled coarsely each time it is asked for, and never cached
      var cw = document.createElement('canvas'); cw.width = cw.height = 160;
      var xw = cw.getContext('2d'), iw = xw.createImageData(160, 160), pw = iw.data, wy, wx;
      for (wy = 0; wy < 160; wy++) for (wx = 0; wx < 160; wx++) { var wv = 255 * (1 - f.at(80 + wx * 4 + 2, 80 + wy * 4 + 2)), wo = (wy * 160 + wx) * 4; pw[wo] = pw[wo + 1] = pw[wo + 2] = wv; pw[wo + 3] = 255; }
      xw.putImageData(iw, 0, 0); return cw.toDataURL('image/png');
    }
    var c = document.createElement('canvas'); c.width = c.height = 640;
    var x = c.getContext('2d'), id = x.createImageData(640, 640), px = id.data;
    for (var y = 0; y < 640; y++) for (var xx = 0; xx < 640; xx++) {
      var v = 255 * (1 - f.field[(y + 80) * N + xx + 80]), o = (y * 640 + xx) * 4;
      px[o] = px[o + 1] = px[o + 2] = v; px[o + 3] = 255;
    }
    x.putImageData(id, 0, 0);
    return f.url = c.toDataURL('image/png');
  }
  function master(props, img) {
    props = roll('master', props);
    var p = props || {}, base = MASTER[p.preset] || MASTER.sun, vn = Math.round(+p.variant) || 0;
    if (vn > 0 && VARIANTS[p.preset]) base = ext(base, VARIANTS[p.preset][(vn - 1) % 24]); // a sheet tile as the base; offsets still apply
    var s = ext(base);
    var num = numOf(p);
    var pickOr = function (k) { return p[k] && p[k] !== 'preset' ? p[k] : base[k]; };
    var clamp = function (v, a, b) { return v < a ? a : v > b ? b : v; };
    s.darkAreas = undefined;
    s.shape = p.source === 'image' ? 'image' : p.source === 'wave' ? 'wave' : pickOr('shape');
    if (p.letter && String(p.letter).trim() && s.shape !== 'image' && s.shape !== 'wave') { s.letter = String(p.letter).trim(); s.shape = 'letter'; } // a typed letter is the shape
    s.size = clamp(base.size * num('size', 1), 0.1, 1.6);
    s.font = p.letterFont; s.weight = num('letterWeight', 900); s.stretch = num('letterStretch', 1); s.lean = num('letterLean', 0); s.shiftX = num('letterX', 0); s.shiftY = num('letterY', 0);
    s.breakUp = clamp(base.breakUp + num('breakUp', 0), 0, 0.8);
    s.pattern = base.pattern + Math.round(num('pattern', 0));
    s.depth = clamp(base.depth + num('depth', 0), 0, 1);
    s.levels = !p.levels || p.levels === 'preset' ? base.levels : p.levels === 'smooth' ? 0 : Math.max(0, Math.round(+p.levels) || 0);
    if (p.invert === true || p.invert === 'true') s.thickPart = base.thickPart === 'outside' ? 'inside' : 'outside';
    s.contrast = num('contrast', 1.4); s.effect = clamp(num('effect', 1), 0, 1); s.view = p.view || 'effect';
    if (s.shape === 'wave') s.waveAt = waveField(p, num, clamp, s.depth, s.levels);
    s.count = clamp(Math.round(base.count * num('density', 1)), 1, 160);
    s.angle = (((base.angle + num('angle', 0)) % 180) + 180) % 180;
    s.thin = clamp(base.thin + num('thin', 0), 0, 1);
    s.thick = clamp(base.thick + num('thick', 0), 0, 1);
    s.length = pickOr('length'); s.ends = pickOr('ends'); s.curve = pickOr('curve'); s.growFrom = pickOr('growFrom');
    s.overhang = Math.max(0, base.overhang + Math.round(num('overhang', 0)));
    s.transition = clamp(base.transition + num('transition', 0), 0, 240);
    s.shift = base.shift + num('shift', 0);
    s.taper = clamp((base.taper || 0) + num('taper', 0), -1, 1);
    s.dash = Math.max(0, (base.dash || 0) + Math.round(num('dash', 0)));
    s.solid = clamp((base.solid || 0) + num('solid', 0), 0, 1);
    s.solidTurn = (base.solidTurn || 0) + num('solidTurn', 0);
    s.solidGap = Math.max(0, (base.solidGap || 0) + Math.round(num('solidGap', 0)));
    // a handle dragged on the board sends absolute values, which win over the sliders until it is reset
    if (p.solidAbs !== undefined && p.solidAbs !== null) { s.solid = clamp(+p.solidAbs, 0, 1); s.solidTurn = +p.solidTurnAbs || 0; }
    s.keys = clamp((base.keys || 0) + num('keys', 0), 0, 1);
    s.keysFrom = p.keysFrom && p.keysFrom !== 'preset' ? p.keysFrom : (base.keysFrom || 'start');
    var pal = PALETTES[p.palette];
    if (pal) { s.ink = pal[0]; s.ground = pal[1]; }
    else if (p.palette === 'custom') { s.ink = p.ink || base.ink; s.ground = p.ground || base.ground; }
    var d = '', src = '', original = s.view === 'original';
    try { if (original) src = s.shape === 'image' ? sourceURL(img) : fieldURL(s); else d = buildPath(s, img); } catch (e) { d = ''; }
    // where the solid cut sits on the board, for the two drag handles
    var cth = s.angle * Math.PI / 180, cph = s.solidTurn * Math.PI / 180, cR = 280 * s.size, clim = (s.solid * 2 - 1) * cR, cnx = Math.cos(cth + cph), cny = Math.sin(cth + cph);
    var cut = { on: s.solid > 0, nx: cnx, ny: cny, fx: cnx * clim, fy: cny * clim, R: cR, theta: s.angle, solid: s.solid, turn: s.solidTurn,
      presetSolid: base.solid || 0, presetTurn: base.solidTurn || 0, hx: 600 + cnx * clim, hy: 400 + cny * clim, tx: 600 + cnx * clim - cny * 110, ty: 400 + cny * clim + cnx * 110 };
    return { d: d, rot: 'translate(600 400) rotate(' + s.angle + ')', ink: s.ink, ground: s.ground, src: src, showOriginal: original, cut: cut };
  }

  // ---------- the group: Warp, Radial, Moire. Same source, field and color block as Swell; each its own geometry ----------
  var TAU = Math.PI * 2;
  function r2(v) { return Math.round(v * 100) / 100; }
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
    if (c.original) { d = ''; try { src = c.s.shape === 'image' ? sourceURL(c.img) : fieldURL(c.s); } catch (e) { src = ''; } }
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
  // A 100 × 100 blurred copy of the field, so Warp bends around a soft edge instead of a hard one.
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

  // Warp: lines of one weight that bend around the shape. bend > 0 pushes them out of it, bend < 0 pulls them in.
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

  // Radial: the swell on concentric rings or on spokes.
  function radial(props, img) {
    props = roll('radial', props);
    var c = setup(props, img, { shape: 'split', size: 1, palette: 'paper on ink' });
    if (c.original) return finish(c, '');
    var num = c.num, spokes = c.p.mode === 'spokes', count = c.clamp(Math.round(num('count', spokes ? 48 : 14)), 2, 160);
    var thin = c.clamp(num('thin', 0.08), 0, 1), thick = c.clamp(num('thick', 0.7), 0, 1), n = Math.round(c.clamp(num('transition', 40), 0, 240));
    var swell = c.p.curve !== 'bevel', rot = num('angle', 0) * Math.PI / 180, RMAX = 280, hole = c.clamp(num('hole', 0.1), 0, 0.9), d = '', j, k, M, f, g, T, B, W;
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
          d += 'M' + kp.map(function (q) { return pos(q, B[q]); }).join('L') + 'Z' + 'M' + kp.reverse().map(function (q) { return pos(q, T[q]); }).join('L') + 'Z';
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
    return finish(c, d);
  }

  // Moire: two sets of even lines a few degrees apart. The second set jogs where it crosses the shape, and the shape shows in the interference.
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

  // Pinch: even lines pulled into poles, then fanning back out. The poles are the shape, so it takes no source.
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

  // Flow: two to five heavy bands that follow one path. The path is the shape, so it takes no source.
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
  // 24 seeded Flow combinations for scanning. Each caption is the full recipe, to type into fx-05-flow.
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

  // Rotor: one unit repeated around a center, in one or more rings. The unit is the shape, so it takes no source.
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

  // ---------- sheets: 24 seeded combinations per family ----------
  function rnd2(v) { return Math.round(v * 100) / 100; }
  var VARIANTS = { half: [], piano: [] };
  (function () {
    for (var n = 1; n <= 24; n++) {
      var h = (function (n2) { return function (j) { return hash(n2, j, 31); }; })(n), pick = function (list, j) { return list[Math.floor(h(j) * list.length) % list.length]; };
      VARIANTS.half.push({ shape: pick(['circle', 'hexagon', 'diamond', 'triangle', 'hexagon', 'circle'], 1), angle: pick([0, 90, 45, 135, 0, 90], 2),
        solidTurn: pick([0, 90, 180, 270, 45, 0], 3), solid: rnd2(0.3 + 0.35 * h(4)), count: 7 + Math.floor(h(5) * 14), thick: rnd2(0.35 + 0.3 * h(6)),
        taper: h(7) < 0.25 ? 1 : 0, ends: h(8) < 0.3 ? 'round' : 'square', size: 0.9 });
      VARIANTS.piano.push({ shape: pick(['circle', 'triangle', 'diamond', 'hexagon', 'peak', 'triangle'], 11), angle: pick([0, 0, 90, 90, 45, 0], 12),
        keysFrom: pick(['start', 'end', 'alternate', 'middle'], 13), keys: rnd2(0.45 + 0.5 * h(14)), count: 7 + Math.floor(h(15) * 14), thick: rnd2(0.5 + 0.4 * h(16)),
        thin: rnd2(0.04 + 0.06 * h(17)), overhang: Math.round(h(18) * 70), pattern: n, size: 0.9 });
    }
  })();
  var sheetCache = {};
  function sheet(kind) {
    if (sheetCache[kind]) return sheetCache[kind];
    var out = [], n, v, label, q;
    for (n = 1; n <= 24; n++) {
      q = null;
      var id = (n < 10 ? '0' : '') + n;
      try {
        if (kind === 'rotor') {
          var h = (function (n2) { return function (j) { return hash(n2, j, 53); }; })(n), pick = function (list, j) { return list[Math.floor(h(j) * list.length) % list.length]; };
          q = { unit: pick(['sector', 'petal', 'bar', 'dot', 'sector', 'petal'], 1) };
          q.count = q.unit === 'dot' ? pick([5, 6, 8, 12, 16], 2) : pick([3, 4, 5, 6, 8, 12, 16, 24, 36], 2);
          q.rings = h(3) < 0.6 ? 1 : 2 + Math.floor(h(4) * 2); q.inner = rnd2(0.1 + 0.4 * h(5)); q.outer = 1; q.width = rnd2(0.3 + 0.6 * h(6));
          q.taper = pick([0, 0, 0.6, 1, -0.6], 7); q.twist = h(8) < 0.4 ? 0 : Math.round((h(9) * 2 - 1) * 24) * 5; q.gap = rnd2(0.1 + 0.2 * h(10)); q.shift = pick([0, 0.5, 0.25], 11);
          v = rotor(q);
          label = 'rotor-' + id + ': ' + q.unit + ', count ' + q.count + ', rings ' + q.rings + ', inner ' + q.inner + ', outer 1, width ' + q.width + ', taper ' + q.taper + ', twist ' + q.twist + ', gap ' + q.gap + ', shift ' + q.shift;
        } else { v = sw(kind, VARIANTS[kind][n - 1]); label = kind + '-' + id + ': preset ' + kind + ', variant ' + n; }
      } catch (e) { v = { d: '', rot: 'translate(600 400)', ink: '#fafafa', ground: '#35363a' }; label = kind + '-' + id; }
      out.push({ label: label, d: v.d, rot: v.rot.replace('translate(600 400)', 'translate(240 160) scale(0.4)'), ink: v.ink, ground: v.ground, q: q });
    }
    return sheetCache[kind] = out;
  }

  // ---------- motion: two marks that loop. t runs from 0 to 1 over exactly one loop, so the last frame meets the first ----------
  function motionBase(props, palette) {
    var p = props || {};
    var num = numOf(p);
    var clamp = function (v, a, b) { return v < a ? a : v > b ? b : v; };
    var pal = PALETTES[p.palette] || PALETTES[palette], custom = p.palette === 'custom', th = num('angle', 0) * Math.PI / 180, cos = Math.cos(th), sin = Math.sin(th);
    return { p: p, num: num, clamp: clamp, dir: p.direction === 'left' ? -1 : 1, cos: cos, sin: sin, turned: Math.abs(sin) > 1e-6,
      ink: custom ? (p.ink || pal[0]) : pal[0], ground: custom ? (p.ground || pal[1]) : pal[1],
      rot: function (u, v) { return [u * cos - v * sin, u * sin + v * cos]; } };
  }
  function polyD(pts) { return pts.length < 3 ? '' : 'M' + pts.map(function (q) { return r2(q[0]) + ' ' + r2(q[1]); }).join('L') + 'Z'; }
  // Cuts a polygon to a convex outline (Sutherland-Hodgman). The outline never moves; what is drawn inside it can turn.
  function clipConvex(poly, clip) {
    var area = 0, i, j;
    for (i = 0; i < clip.length; i++) { j = (i + 1) % clip.length; area += clip[i][0] * clip[j][1] - clip[j][0] * clip[i][1]; }
    var sgn = area >= 0 ? 1 : -1, out = poly;
    for (i = 0; i < clip.length && out.length; i++) {
      var ca = clip[i], cb = clip[(i + 1) % clip.length], inp = out; out = [];
      for (j = 0; j < inp.length; j++) {
        var pp = inp[j], qq = inp[(j + 1) % inp.length];
        var sp = sgn * ((cb[0] - ca[0]) * (pp[1] - ca[1]) - (cb[1] - ca[1]) * (pp[0] - ca[0])), sq = sgn * ((cb[0] - ca[0]) * (qq[1] - ca[1]) - (cb[1] - ca[1]) * (qq[0] - ca[0]));
        if (sp >= 0) out.push(pp);
        if ((sp >= 0) !== (sq >= 0)) { var tc = sp / (sp - sq); out.push([pp[0] + (qq[0] - pp[0]) * tc, pp[1] + (qq[1] - pp[1]) * tc]); }
      }
    }
    return out;
  }
  function outlineOf(shape, R) {
    var pts = [], i;
    if (shape === 'circle') for (i = 0; i < 72; i++) pts.push([R * Math.cos(TAU * i / 72), R * Math.sin(TAU * i / 72)]);
    else if (shape === 'hexagon') for (i = 0; i < 6; i++) pts.push([R * Math.sin(i * Math.PI / 3), -R * Math.cos(i * Math.PI / 3)]);
    else if (shape === 'triangle') pts = [[0, -R], [0.95 * R, 0.72 * R], [-0.95 * R, 0.72 * R]];
    else if (shape === 'diamond') pts = [[0, -R], [R, 0], [0, R], [-R, 0]];
    return pts;
  }
  // A bar cut to a mask that is not convex (a letter): two-pixel slices along the bar, joined where consecutive slices match.
  function maskBar(bounds, ua, ub, va, vb, cos, sin, slant) {
    var d = '', prev = null, st = slant ? 3 : 2, vv, uu, vc = (va + vb) / 2;
    slant = slant || 0;
    var rp = function (u, v) { return r2(u * cos - v * sin) + ' ' + r2(u * sin + v * cos); };
    var box = function (a, b, v0, v1) { return 'M' + rp(a, v0) + 'L' + rp(b, v0) + 'L' + rp(b, v1) + 'L' + rp(a, v1) + 'Z'; };
    for (vv = va; vv < vb; vv += st) {
      var run = null, runs = [], v1 = Math.min(vb, vv + st), vm = (vv + v1) / 2, lean = slant * (vm - vc);
      for (uu = ua + lean; uu <= ub + lean + st; uu += st) {
        var on = false;
        if (uu <= ub + lean) { var x = Math.round(C + uu * cos - vm * sin), y = Math.round(C + uu * sin + vm * cos); on = x >= 0 && y >= 0 && x < N && y < N && bounds[y * N + x] > 0.5; }
        if (on && run === null) run = uu;
        if (!on && run !== null) { runs.push([run, Math.min(ub + lean, uu)]); run = null; }
      }
      if (runs.length === 1 && prev && prev[0] === runs[0][0] && prev[1] === runs[0][1]) { prev[3] = v1; continue; }
      if (prev) { d += box(prev[0], prev[1], prev[2], prev[3]); prev = null; }
      if (runs.length === 1) prev = [runs[0][0], runs[0][1], vv, v1];
      else for (var q = 0; q < runs.length; q++) d += box(runs[q][0], runs[q][1], vv, v1);
    }
    if (prev) d += box(prev[0], prev[1], prev[2], prev[3]);
    return d;
  }
  // Wave: upright lines crossed by two separate waves, each with its own length and height. The lines are heavy between
  // the two waves and taper to the frame edge outside them. The frame stays put; angle turns the lines and the waves inside it.
  function wave(props, t) {
    props = roll('wave', props);
    var m = motionBase(props, 'ink on paper'), num = m.num, clamp = m.clamp;
    var n = clamp(Math.round(num('count', 40)), 2, 160), W = 720, HH = 280, pitch = W / n;
    var ea = Math.abs(W / 2 * m.cos) + Math.abs(HH * m.sin), eb = Math.abs(HH * m.cos) + Math.abs(W / 2 * m.sin); // half extents across and along the lines
    var amp1 = num('amplitude', 0.5) * HH, wl1 = clamp(num('wavelength', 1), 0.1, 6) * W, band = clamp(num('band', 0.45), 0, 2) * HH, off = num('offset', 0) * TAU;
    var amp2 = num('amplitude2', 0.25) * HH, wl2 = clamp(num('wavelength2', 0.9), 0.1, 6) * W;
    // Two oscillators. Each has its own length, height, speed (whole cycles per loop, so the loop always closes) and direction.
    // Sync locks B to A as a harmonic n:d: B's wave is n/d times as frequent and travels at A's pace, so the two move as one shape
    // when they run the same way, and beat against each other when B is reversed.
    var cycA = clamp(Math.round(num('speed', 1)), 0, 8), sp2 = Math.round(num('speed2', 1)), cycB = Math.abs(sp2);
    var dirB = (m.p.direction2 === 'left' ? -1 : 1) * (sp2 < 0 ? -1 : 1);
    if (m.p.sync === true || m.p.sync === 'true') {
      var hr = String(m.p.harmonic || '2:1').split(':'), hn = Math.max(1, +hr[0] || 1), hd = Math.max(1, +hr[1] || 1);
      wl2 = wl1 * hd / hn; cycB = cycA * hn; cycA = cycA * hd;
    }
    var thin = clamp(num('thin', 0.06), 0, 1) * pitch, thick = clamp(num('thick', 0.62), 0, 1) * pitch, edge = thin + (thick - thin) * clamp(num('taper', 0.35), 0, 1);
    var tw = (((t || 0) % 1) + 1) % 1; // the end of the loop is its start, exactly
    var phA = TAU * tw * cycA * m.dir, phB = TAU * tw * cycB * dirB + off, rect = [[-W / 2, -HH], [W / 2, -HH], [W / 2, HH], [-W / 2, HH]], n2 = Math.ceil(2 * ea / pitch), a0 = -n2 * pitch / 2, d = '';
    // Each oscillator fills part of every line: from its own center line out to the wave, or everything on one side of the wave.
    // combine says what happens where the two fills meet. "between" ignores the fills and takes the span from one wave to the other.
    var fillA = m.p.fill || 'center', fillB = m.p.fill2 || 'center', comb = m.p.combine || 'between', round = m.p.round === true || m.p.round === 'true';
    var invA = m.p.invert === true || m.p.invert === 'true', invB = m.p.invert2 === true || m.p.invert2 === 'true'; // flips what that oscillator fills
    var cA = -band / 2, cB = band / 2;
    var inside = function (mode, y, wv, cen) { return mode === 'above' ? y < wv : mode === 'below' ? y > wv : mode === 'center' ? (y - cen) * (y - wv) < 0 : false; };
    // Filter: one more pass over each line before it is drawn. piano steps every fill down through a narrower block,
    // dash breaks the fills into segments, warp bends the whole line sideways as wave A passes.
    var filt = m.p.filter || 'none', famt = clamp(num('filterAmount', 0.5), 0, 1), bendBy = filt === 'warp' ? famt * pitch * 1.6 : 0;
    var pianoW = clamp(num('pianoWidth', 0.5), 0.05, 1), dashLen = clamp(num('dashLength', 40), 6, 400), dashSp = Math.round(num('dashSpeed', 2));
    var warpLen = 1.3 * eb * clamp(num('warpScale', 1), 0.1, 8), warpPh = TAU * tw * Math.round(num('warpSpeed', 1));
    var put = function (pts, lx) {
      if (bendBy) { // split long edges so the line can curve, then shift every point sideways by where it sits along the line
        var dense = [], e0, e1, parts, pi;
        for (e0 = 0; e0 < pts.length; e0++) {
          e1 = pts[(e0 + 1) % pts.length]; parts = Math.max(1, Math.ceil(Math.abs(e1[1] - pts[e0][1]) / 14));
          for (pi = 0; pi < parts; pi++) dense.push([pts[e0][0] + (e1[0] - pts[e0][0]) * pi / parts, pts[e0][1] + (e1[1] - pts[e0][1]) * pi / parts]);
        }
        pts = dense.map(function (q) { return [q[0] + bendBy * Math.sin(TAU * q[1] / warpLen + TAU * lx / wl1 - warpPh), q[1]]; });
      }
      pts = pts.map(function (q) { return m.rot(q[0], q[1]); });
      if (m.turned || bendBy) pts = clipConvex(pts, rect); // warp never moves the frame: the lines flow inside it
      var ar = 0; for (var w2 = 0; w2 < pts.length; w2++) { var w3 = (w2 + 1) % pts.length; ar += pts[w2][0] * pts[w3][1] - pts[w3][0] * pts[w2][1]; }
      if (ar < 0) pts.reverse(); // every outline wound the same way: a fill laid over a stem adds to it, never cuts a hole in it
      d += polyD(pts);
    };
    var extra = bendBy ? Math.ceil(bendBy / pitch) + 1 : 0; // spare lines each side, so a bend never opens a gap at the frame edge
    for (var i = -extra; i < n2 + extra; i++) {
      var x = a0 + (i + 0.5) * pitch, yA = cA + amp1 * Math.sin(TAU * x / wl1 - phA), yB = cB + amp2 * Math.sin(TAU * x / wl2 - phB);
      var bp = [-eb, eb, yA, yB, cA, cB].map(function (v) { return clamp(v, -eb, eb); }).sort(function (u, v) { return u - v; }), iv = [], j;
      for (j = 0; j < bp.length - 1; j++) {
        var lo = bp[j], hi = bp[j + 1]; if (hi - lo < 0.01) continue;
        var mid = (lo + hi) / 2, ia = inside(fillA, mid, yA, cA) !== invA, ib = inside(fillB, mid, yB, cB) !== invB;
        var on = comb === 'between' ? (mid - yA) * (mid - yB) < 0 : comb === 'intersect' ? ia && ib : comb === 'subtract' ? ia && !ib : comb === 'exclude' ? ia !== ib : ia || ib;
        if (!on) continue;
        if (iv.length && Math.abs(iv[iv.length - 1][1] - lo) < 0.011) iv[iv.length - 1][1] = hi; else iv.push([lo, hi]);
      }
      if (thin > 0.01 || edge > 0.01) { // the stem: thin at the frame edge and in the middle of a gap, widening to the taper width where it meets a fill
        var st = [[-eb, iv.length && iv[0][0] <= -eb + 0.01 ? edge : thin]], end = -eb;
        for (j = 0; j < iv.length; j++) {
          if (iv[j][0] > end + 0.01) { if (end > -eb) st.push([(end + iv[j][0]) / 2, thin]); st.push([iv[j][0], edge]); }
          st.push([iv[j][1], edge]); end = iv[j][1];
        }
        if (end < eb - 0.01) st.push([eb, thin]);
        put(st.map(function (q) { return [x - q[1] / 2, q[0]]; }).concat(st.slice().reverse().map(function (q) { return [x + q[1] / 2, q[0]]; })), x);
      }
      for (j = 0; j < iv.length; j++) { // the fills: bars, or capsules when round is on (a very short one becomes a dot)
        var ya = iv[j][0], yb = iv[j][1], segs = [[ya, yb, thick]], g;
        if (filt === 'piano') { // a full block, then a narrower one; which end steps down, and how far, is fixed per line so nothing flickers
          var keep = 1 - famt * (0.25 + 0.6 * hash(i, 1, 7)), low = thick * pianoW;
          segs = hash(i, 2, 7) > 0.5 ? [[ya, ya + (yb - ya) * keep, thick], [ya + (yb - ya) * keep, yb, low]] : [[ya, yb - (yb - ya) * keep, low], [yb - (yb - ya) * keep, yb, thick]];
        } else if (filt === 'dash') {
          // the segments travel along the line: a whole number of segment lengths per loop, so the loop still closes; odd lines sit half a step over
          var per = dashLen, onLen = per * (1 - 0.8 * famt), sh = (((tw * dashSp) % 1 + 1) % 1) * per + (((i % 2) + 2) % 2) * per / 2, y0;
          segs = [];
          for (y0 = Math.floor((ya - sh) / per) * per + sh - per; y0 < yb; y0 += per) { var s0 = Math.max(ya, y0), s1 = Math.min(yb, y0 + onLen); if (s1 - s0 > 0.5) segs.push([s0, s1, thick]); }
        }
        for (g = 0; g < segs.length; g++) {
          var sa = segs[g][0], sb = segs[g][1], wd = segs[g][2];
          if (sb - sa < 0.05) continue;
          if (!round) { put([[x - wd / 2, sa], [x + wd / 2, sa], [x + wd / 2, sb], [x - wd / 2, sb]], x); continue; }
          var rr = Math.min(wd / 2, (sb - sa) / 2), cap = [], q;
          for (q = 0; q <= 8; q++) cap.push([x - rr * Math.cos(Math.PI * q / 8), sa + rr - rr * Math.sin(Math.PI * q / 8)]);
          for (q = 0; q <= 8; q++) cap.push([x + rr * Math.cos(Math.PI * q / 8), sb - rr + rr * Math.sin(Math.PI * q / 8)]);
          put(cap, x);
        }
      }
    }
    return { d: d, rot: 'translate(600 400)', ink: m.ink, ground: m.ground };
  }
  // Keys: rows of upright bars whose widths breathe in a travelling wave, each row out of step with the one above.
  // The bars are cut to an outline that stays put. angle leans the bars inside each row; the rows and the outline never turn,
  // because turning the whole thing is something the finished piece can always do later.
  function keys(props, t) {
    props = roll('keys', props);
    var m = motionBase(props, 'paper on ink'), num = m.num, clamp = m.clamp, p = m.p;
    var rows = clamp(Math.round(num('rows', 2)), 1, 6), bars = clamp(Math.round(num('bars', 5)), 1, 24), size = clamp(num('size', 1), 0.3, 2);
    var mn = clamp(num('min', 0.08), 0, 1), mx = clamp(num('max', 0.85), 0, 1), spread = num('spread', 0.12), rowPhase = num('rowPhase', 0.5);
    var stagger = rows > 1 ? num('stagger', 0.5) : 0, anchor = p.anchor || 'left', typed = p.letter ? String(p.letter).trim() : '', d = '', clip = null, bounds = null, ea, eb, i;
    var shape = typed ? 'letter' : (!p.shape || p.shape === 'letter' ? 'rectangle' : p.shape); // a typed letter is the shape; an empty box leaves it to the list
    var sl = Math.tan(clamp(num('angle', 0), -75, 75) * Math.PI / 180);
    if (shape === 'letter') {
      bounds = getField({ shape: 'letter', letter: typed, font: p.letterFont, weight: num('letterWeight', 900), stretch: num('letterStretch', 1), lean: num('letterLean', 0), shiftX: num('letterX', 0), shiftY: num('letterY', 0), size: 0.75 * size, breakUp: 0, pattern: 1, depth: 0, levels: 1, contrast: 1 }, null).bounds;
      ea = eb = 215 * size;
    } else {
      if (shape === 'rectangle') { var W = 440 * size, HT = 320 * size, hw = (W + stagger * W / bars) / 2; clip = [[-hw, -HT / 2], [hw, -HT / 2], [hw, HT / 2], [-hw, HT / 2]]; }
      else clip = outlineOf(shape, 200 * size);
      ea = 0; eb = 0;
      for (i = 0; i < clip.length; i++) { ea = Math.max(ea, Math.abs(clip[i][0])); eb = Math.max(eb, Math.abs(clip[i][1])); }
    }
    var pitch = 2 * ea / (bars + stagger), rowH = 2 * eb / rows, gap = clamp(num('gap', 0), 0, 0.5) * rowH, plain = shape === 'rectangle' && !sl;
    for (var r = 0; r < rows; r++) {
      var ya = -eb + r * rowH + gap / 2, yb = ya + rowH - gap, xs = -ea + (r % 2) * stagger * pitch;
      for (i = 0; i < bars; i++) {
        var w = pitch * (mn + (mx - mn) * (0.5 + 0.5 * Math.sin(TAU * ((t || 0) * m.dir - i * spread - r * rowPhase))));
        if (w < 0.05) continue;
        var cell = xs + i * pitch, xa = anchor === 'center' ? cell + (pitch - w) / 2 : anchor === 'right' ? cell + pitch - w : cell;
        if (bounds) { d += maskBar(bounds, xa, xa + w, ya, yb, 1, 0, sl); continue; }
        var la = sl * (ya - yb) / 2, lb = sl * (yb - ya) / 2, pts = [[xa + la, ya], [xa + w + la, ya], [xa + w + lb, yb], [xa + lb, yb]];
        d += polyD(plain ? pts : clipConvex(pts, clip));
      }
    }
    return { d: d, rot: 'translate(600 400)', ink: m.ink, ground: m.ground };
  }

  // ---------- Construct: a frame divided by one harmony; shapes snap to the divisions; the mark is what they fill ----------
  // A plain ratio a:b cuts the frame at a/(a+b), then cuts that part again. A scale cuts it at its notes, as just-intonation
  // frequency ratios, so the octave is the whole frame and each note is a division.
  var HARMONY = {
    'golden': { r: [1, 1.618] }, 'octave 1:2': { r: [1, 2] }, 'fifth 2:3': { r: [2, 3] }, 'fourth 3:4': { r: [3, 4] },
    'major third 4:5': { r: [4, 5] }, 'minor third 5:6': { r: [5, 6] }, '2:5': { r: [2, 5] }, '1:3': { r: [1, 3] },
    'major scale': { s: [[1, 1], [9, 8], [5, 4], [4, 3], [3, 2], [5, 3], [15, 8], [2, 1]] },
    'minor scale': { s: [[1, 1], [9, 8], [6, 5], [4, 3], [3, 2], [8, 5], [9, 5], [2, 1]] },
    'dorian': { s: [[1, 1], [9, 8], [6, 5], [4, 3], [3, 2], [5, 3], [9, 5], [2, 1]] },
    'phrygian': { s: [[1, 1], [16, 15], [6, 5], [4, 3], [3, 2], [8, 5], [9, 5], [2, 1]] },
    'lydian': { s: [[1, 1], [9, 8], [5, 4], [45, 32], [3, 2], [5, 3], [15, 8], [2, 1]] },
    'mixolydian': { s: [[1, 1], [9, 8], [5, 4], [4, 3], [3, 2], [5, 3], [9, 5], [2, 1]] },
    'pentatonic': { s: [[1, 1], [9, 8], [5, 4], [3, 2], [5, 3], [2, 1]] }
  };
  function divisions(name) {
    var h = HARMONY[name] || HARMONY.golden, out = [];
    if (h.s) out = h.s.map(function (q) { return { d: q[0] / q[1] - 1, t: q[0] + '/' + q[1] }; });
    else { var t = h.r[0] / (h.r[0] + h.r[1]); out = [0, t * t, t, 1 - t, 1 - t * t, 1].map(function (v) { return { d: v, t: (Math.round(v * 1000) / 1000).toString() }; }); }
    out.sort(function (a, b) { return a.d - b.d; });
    return out.filter(function (q, i) { return !i || q.d - out[i - 1].d > 0.004; });
  }
  // A number in a recipe: digits, + - * / and brackets, plus phi, t (the harmony's own cut) and d0, d1 … (its divisions).
  function recipeNum(src, env) {
    var str = String(src).replace(/phi/g, '1.6180339887').replace(/d(\d+)/g, function (m0, k) { return env.d[+k] !== undefined ? String(env.d[+k]) : '0'; }).replace(/t/g, String(env.t)).replace(/\s+/g, ''), i = 0;
    var num0 = function () {
      if (str[i] === '(') { i++; var v = sum(); if (str[i] === ')') i++; return v; }
      if (str[i] === '-') { i++; return -num0(); }
      var st = i; while (i < str.length && /[0-9.]/.test(str[i])) i++;
      return st === i ? NaN : parseFloat(str.slice(st, i));
    };
    var prod = function () { var v = num0(); while (str[i] === '*' || str[i] === '/') { var op = str[i++], w = num0(); v = op === '*' ? v * w : v / w; } return v; };
    var sum = function () { var v = prod(); while (str[i] === '+' || str[i] === '-') { var op = str[i++], w = prod(); v = op === '+' ? v + w : v - w; } return v; };
    var out = sum(); return i < str.length ? NaN : out;
  }
  function construct(props, pos) {
    var p = props || {}, num = numOf(p), clamp = function (v, a, b) { return v < a ? a : v > b ? b : v; };
    var hname = HARMONY[p.harmony] ? p.harmony : 'golden', H0 = HARMONY[hname], D = divisions(hname), L = D.length;
    var F = 480 * clamp(num('size', 1), 0.4, 1.4), short = H0.r ? H0.r[0] / H0.r[1] : 2 / 3;
    var W = p.frame === 'tall' ? F * short : F, HT = p.frame === 'wide' ? F * short : F, base = Math.min(W, HT);
    var xs = D.map(function (q) { return -W / 2 + W * q.d; }), ys = D.map(function (q) { return -HT / 2 + HT * q.d; });
    var n = clamp(Math.round(num('shapes', 3)), 1, 6), seed = Math.round(num('seed', 1)), fam = p.family || 'mixed', sl = Math.tan(clamp(num('slant', 20), -60, 60) * Math.PI / 180);
    var comb = p.combine || 'exclude', clip = !(p.clip === false || p.clip === 'false');
    var gaps = [], i, j;
    for (i = 0; i < L; i++) for (j = i + 1; j < L; j++) gaps.push(D[j].d - D[i].d);
    gaps.sort(function (a, b) { return a - b; });
    gaps = gaps.filter(function (g, k) { return !k || g - gaps[k - 1] > 0.004; });
    var shapes = [], anchors = [], recipe = typeof p.recipe === 'string' ? p.recipe.trim() : '', written = false, extraG = '', extraL = [], extraD = '', wedges = '', ownSteps = false;
    if (recipe) { // shapes written by hand, in shares of the frame from its top left. Each starts with + (add), - (cut) or x (flip), read in order.
      var env = { t: H0.r ? H0.r[0] / (H0.r[0] + H0.r[1]) : 0.5, d: D.map(function (q) { return q.d; }) };
      recipe.split(/[;\n]+/).forEach(function (line) {
        var tk = line.trim().split(/\s+/); if (!tk[0]) return;
        var op = /^[+\-x]$/.test(tk[0]) ? tk.shift() : 'x', kd = tk.shift();
        if (kd === 'label' && tk.length >= 3) { // a name placed by hand: label x y text
          var lx = recipeNum(tk[0], env), ly = recipeNum(tk[1], env);
          if (!isNaN(lx) && !isNaN(ly)) extraL.push({ x: r2(-W / 2 + W * lx), y: r2(-HT / 2 + HT * ly), t: tk.slice(2).join(' ') });
          return;
        }
        var a = (kd === 'steps' ? tk.slice(0, 4) : tk).map(function (q) { return recipeNum(q, env); });
        if (a.some(function (q) { return isNaN(q); })) return;
        var X = function (v) { return -W / 2 + W * v; }, Y = function (v) { return -HT / 2 + HT * v; };
        if (kd === 'circle' && a.length >= 3) shapes.push({ kind: 'circle', op: op, cx: X(a[0]), cy: Y(a[1]), r: base * a[2] });
        else if (kd === 'crescent' && a.length >= 6) shapes.push({ kind: 'crescent', op: op, cx: X(a[0]), cy: Y(a[1]), r: base * a[2], cx2: X(a[3]), cy2: Y(a[4]), r2: base * a[5] });
        else if (kd === 'band' && a.length >= 4) shapes.push({ kind: 'band', op: op, cx: X(a[0]), cy: Y(a[1]), r: base * a[2], th: Math.min(base * a[2], base * a[3]) });
        else if (kd === 'steps' && a.length >= 4) { // equal steps down a bracket, each one named: steps x y0 y1 n text
          var sx = X(a[0]), sn = Math.max(1, Math.min(24, Math.round(a[3]))), sy0 = Y(a[1]), sy1 = Y(a[2]), st = tk.slice(4).join(' ') || 'x', qs;
          ownSteps = true; extraD += 'M' + r2(sx) + ' ' + r2(sy0) + 'L' + r2(sx) + ' ' + r2(sy1);
          var sd = sx > 0 ? -1 : 1;
          for (qs = 0; qs <= sn; qs++) extraD += 'M' + r2(sx) + ' ' + r2(sy0 + (sy1 - sy0) * qs / sn) + 'L' + r2(sx + 9 * sd) + ' ' + r2(sy0 + (sy1 - sy0) * qs / sn);
          for (qs = 0; qs < sn; qs++) extraL.push({ x: r2(sd > 0 ? sx - 10 - st.length * 7.8 : sx + 10), y: r2(sy0 + (sy1 - sy0) * (qs + 0.5) / sn + 5), t: st });
        }
        else if (kd === 'ring' && a.length >= 3) { var rg = base * a[2], sg0 = Math.min(480, Math.max(72, Math.ceil(rg / 3))), kr; for (kr = 0; kr <= sg0; kr++) extraG += (kr ? 'L' : 'M') + r2(X(a[0]) + rg * Math.cos(TAU * kr / sg0)) + ' ' + r2(Y(a[1]) + rg * Math.sin(TAU * kr / sg0)); }
        else if (kd === 'line' && a.length >= 4) extraG += 'M' + r2(X(a[0])) + ' ' + r2(Y(a[1])) + 'L' + r2(X(a[2])) + ' ' + r2(Y(a[3]));
        else if (kd === 'angle' && a.length >= 3) { // a ray from a point, its level reference, the arc between them and the degrees. Negative runs downward.
          var ax = X(a[0]), ay = Y(a[1]), ar = a[2] * Math.PI / 180, rf = (a[3] || 0) * Math.PI / 180, sweep = ((((a[2] - (a[3] || 0)) % 360) + 540) % 360 - 180) * (a[3] ? -1 : 1), dx = Math.cos(ar), dy = -Math.sin(ar), far = 4000, k2;
          if (dx > 1e-6) far = Math.min(far, (W / 2 - ax) / dx); else if (dx < -1e-6) far = Math.min(far, (-W / 2 - ax) / dx);
          if (dy > 1e-6) far = Math.min(far, (HT / 2 - ay) / dy); else if (dy < -1e-6) far = Math.min(far, (-HT / 2 - ay) / dy);
          far = Math.max(40, far);
          extraG += 'M' + r2(ax) + ' ' + r2(ay) + 'L' + r2(ax + dx * far) + ' ' + r2(ay + dy * far) + 'M' + r2(ax) + ' ' + r2(ay) + 'L' + r2(ax + 60 * Math.cos(rf)) + ' ' + r2(ay - 60 * Math.sin(rf));
          for (k2 = 0; k2 <= 12; k2++) { var aa = rf + (ar - rf) * k2 / 12; extraG += (k2 ? 'L' : 'M') + r2(ax + 26 * Math.cos(aa)) + ' ' + r2(ay - 26 * Math.sin(aa)); }
          wedges += 'M' + r2(ax) + ' ' + r2(ay); for (k2 = 0; k2 <= 12; k2++) { var ab = rf + (ar - rf) * k2 / 12; wedges += 'L' + r2(ax + 26 * Math.cos(ab)) + ' ' + r2(ay - 26 * Math.sin(ab)); } wedges += 'Z';
          var am = (ar + rf) / 2, at = (Math.round(sweep * 10) / 10) + '\u00b0';
          extraL.push({ x: r2(ax + 34 * Math.cos(am) + (Math.cos(am) < 0 ? -at.length * 7.8 : 4)), y: r2(ay - 34 * Math.sin(am) + 4), t: at });
        }
        else if ((kd === 'bar' || kd === 'slant') && a.length >= 4) shapes.push({ kind: kd, op: op, cx: X(a[0]), cy: Y(a[1]), x0: X(Math.min(a[0], a[2])), x1: X(Math.max(a[0], a[2])), y0: Y(Math.min(a[1], a[3])), y1: Y(Math.max(a[1], a[3])), sl: kd === 'slant' ? Math.tan((a[4] || 0) * Math.PI / 180) : 0 });
      });
      written = shapes.length > 0;
    }
    for (i = 0; i < n && !written; i++) {
      var h = (function (i2) { return function (k) { return hash(i2 + 1, k, seed); }; })(i);
      var kind = fam === 'circles' ? 'circle' : fam === 'bands' ? 'band' : fam === 'bars' ? (h(1) > 0.5 ? 'bar' : 'slant') : ['circle', 'band', 'bar', 'slant', 'band', 'circle'][Math.floor(h(1) * 6) % 6];
      var ix = Math.floor(h(2) * L) % L, iy = Math.floor(h(3) * L) % L;
      if (pos && pos[i]) { ix = clamp(pos[i][0], 0, L - 1); iy = clamp(pos[i][1], 0, L - 1); }
      var cx = xs[ix], cy = ys[iy], sh = { kind: kind, cx: cx, cy: cy };
      if (kind === 'circle') sh.r = base * gaps[Math.floor(h(4) * gaps.length) % gaps.length];
      else if (kind === 'band') { // a ring: the outer radius from the larger gaps, its width from the smaller ones
        sh.r = base * gaps[Math.floor(gaps.length / 2 + h(4) * gaps.length / 2) % gaps.length];
        sh.th = Math.min(sh.r * 0.8, base * gaps[Math.floor(h(5) * Math.min(3, gaps.length))]);
      } else { // a bar between two division lines one way and two the other; slant leans it
        var ix2 = (ix + 1 + Math.floor(h(6) * (L - 1))) % L, iy2 = (iy + 1 + Math.floor(h(7) * (L - 1))) % L;
        sh.x0 = Math.min(xs[ix], xs[ix2]); sh.x1 = Math.max(xs[ix], xs[ix2]); sh.y0 = Math.min(ys[iy], ys[iy2]); sh.y1 = Math.max(ys[iy], ys[iy2]);
        sh.sl = kind === 'slant' ? sl : 0;
      }
      shapes.push(sh); anchors.push([cx, cy]);
    }
    // where each shape is ink along one horizontal line
    var spans = function (sh, y) {
      if (sh.kind === 'crescent') {
        var da = y - sh.cy, db = y - sh.cy2, inA = Math.abs(da) < sh.r, inB = Math.abs(db) < sh.r2;
        if (!inA && !inB) return [];
        if (!inA) { var wo2 = Math.sqrt(sh.r2 * sh.r2 - db * db); return [[sh.cx2 - wo2, sh.cx2 + wo2]]; }
        var wa = Math.sqrt(sh.r * sh.r - da * da), A0 = sh.cx - wa, A1 = sh.cx + wa;
        if (!inB) return [[A0, A1]];
        var wb = Math.sqrt(sh.r2 * sh.r2 - db * db), ps = [A0, A1, sh.cx2 - wb, sh.cx2 + wb].sort(function (q1, q2) { return q1 - q2; });
        return [[ps[0], ps[1]], [ps[2], ps[3]]].filter(function (q) { return q[1] - q[0] > 0.01; }); // inside one circle and not the other
      }
      if (sh.kind === 'circle' || sh.kind === 'band') {
        var dy = y - sh.cy; if (Math.abs(dy) >= sh.r) return [];
        var wo = Math.sqrt(sh.r * sh.r - dy * dy);
        if (sh.kind === 'circle') return [[sh.cx - wo, sh.cx + wo]];
        var ri = sh.r - sh.th; if (Math.abs(dy) >= ri) return [[sh.cx - wo, sh.cx + wo]];
        var wi = Math.sqrt(ri * ri - dy * dy); return [[sh.cx - wo, sh.cx - wi], [sh.cx + wi, sh.cx + wo]];
      }
      if (y < sh.y0 || y > sh.y1) return [];
      var lean = sh.sl * ((sh.y0 + sh.y1) / 2 - y); return [[sh.x0 + lean, sh.x1 + lean]];
    };
    var rowAt = function (y) { // the overlap rule, applied along one line
      var all = [], cuts = [], k, m;
      for (k = 0; k < shapes.length; k++) { var sp = spans(shapes[k], y); all.push(sp); for (m = 0; m < sp.length; m++) { cuts.push(sp[m][0]); cuts.push(sp[m][1]); } }
      cuts.sort(function (a, b) { return a - b; });
      var out = [];
      for (k = 0; k < cuts.length - 1; k++) {
        if (cuts[k + 1] - cuts[k] < 0.01) continue;
        var mid = (cuts[k] + cuts[k + 1]) / 2, cnt = 0, odd = false, even = false, state = false;
        for (m = 0; m < all.length; m++) for (var q = 0; q < all[m].length; q++) if (mid > all[m][q][0] && mid < all[m][q][1]) {
          cnt++; if (m % 2) even = true; else odd = true;
          state = shapes[m].op === '+' ? true : shapes[m].op === '-' ? false : !state; break;
        }
        var on = written ? state : comb === 'union' ? cnt > 0 : comb === 'overlap' ? cnt >= 2 : comb === 'subtract' ? odd && !even : cnt % 2 === 1;
        if (!on) continue;
        var lo = cuts[k], hi = cuts[k + 1];
        if (clip) { lo = Math.max(lo, -W / 2); hi = Math.min(hi, W / 2); if (hi - lo < 0.01) continue; }
        if (out.length && Math.abs(out[out.length - 1][1] - lo) < 0.011) out[out.length - 1][1] = hi; else out.push([lo, hi]);
      }
      return out;
    };
    // the mark: thin slices, each a quad from the line above to the line below, so curved edges stay smooth
    var d = '', y0 = clip ? -HT / 2 : -380, y1 = clip ? HT / 2 : 380, STEP = 2, y, prev, ev = [y0, y1], e;
    shapes.forEach(function (sh) {
      if (sh.kind === 'crescent') ev.push(sh.cy - sh.r, sh.cy + sh.r, sh.cy2 - sh.r2, sh.cy2 + sh.r2);
      else if (sh.kind === 'circle' || sh.kind === 'band') { ev.push(sh.cy - sh.r, sh.cy + sh.r); if (sh.kind === 'band') ev.push(sh.cy - sh.r + sh.th, sh.cy + sh.r - sh.th); }
      else ev.push(sh.y0, sh.y1);
    });
    ev = ev.filter(function (v) { return v >= y0 && v <= y1; }).sort(function (a, b) { return a - b; });
    for (e = 0; e < ev.length - 1; e++) {
      var ya = ev[e], yz = ev[e + 1];
      if (yz - ya < 0.02) continue;
      prev = rowAt(ya + 0.001);
      for (y = ya; y < yz - 0.001; y += STEP) {
        var yb = Math.min(yz, y + STEP), next = rowAt(yb - 0.001), a = prev, b = next;
        if (a.length !== b.length) { a = b = rowAt((y + yb) / 2); }
        for (i = 0; i < a.length; i++) d += 'M' + r2(a[i][0]) + ' ' + r2(y) + 'L' + r2(a[i][1]) + ' ' + r2(y) + 'L' + r2(b[i][1]) + ' ' + r2(yb) + 'L' + r2(b[i][0]) + ' ' + r2(yb) + 'Z';
        prev = next;
      }
    }
    // construction lines: the frame, every division, and each shape's full outline
    var g = '', ex = 26, ring = function (cx, cy, rr) { var o = '', sg = Math.min(480, Math.max(72, Math.ceil(rr / 3))); for (var k = 0; k <= sg; k++) o += (k ? 'L' : 'M') + r2(cx + rr * Math.cos(TAU * k / sg)) + ' ' + r2(cy + rr * Math.sin(TAU * k / sg)); return o; };
    var gd = '';
    for (i = 0; i < L; i++) { gd += 'M' + r2(xs[i]) + ' ' + r2(-HT / 2 - ex) + 'L' + r2(xs[i]) + ' ' + r2(HT / 2 + ex) + 'M' + r2(-W / 2 - ex) + ' ' + r2(ys[i]) + 'L' + r2(W / 2 + ex) + ' ' + r2(ys[i]); }
    g += 'M' + r2(-W / 2) + ' ' + r2(-HT / 2) + 'L' + r2(W / 2) + ' ' + r2(-HT / 2) + 'L' + r2(W / 2) + ' ' + r2(HT / 2) + 'L' + r2(-W / 2) + ' ' + r2(HT / 2) + 'Z'; // the frame itself
    var labels = [];
    for (i = 0; i < shapes.length; i++) {
      var s2 = shapes[i];
      if (s2.kind === 'crescent') { g += ring(s2.cx, s2.cy, s2.r) + ring(s2.cx2, s2.cy2, s2.r2); continue; }
      if (s2.kind === 'circle' || s2.kind === 'band') {
        g += ring(s2.cx, s2.cy, s2.r); if (s2.kind === 'band') g += ring(s2.cx, s2.cy, s2.r - s2.th);
        if (written) continue;
        g += 'M' + r2(s2.cx) + ' ' + r2(s2.cy) + 'L' + r2(s2.cx + s2.r) + ' ' + r2(s2.cy);
        labels.push({ x: r2(s2.cx + 8), y: r2(s2.cy - 8), t: 'r ' + (Math.round(s2.r / base * 1000) / 1000) });
      } else {
        var la = s2.sl * (s2.y1 - s2.y0) / 2 + s2.sl * ex, lb = -la, sh = s2.sl * (s2.y1 - s2.y0) / 2;
        if (written) { // a level bar shows its two long edges; a slanted one its whole outline
          g += 'M' + r2(s2.x0 + sh) + ' ' + r2(s2.y0) + 'L' + r2(s2.x1 + sh) + ' ' + r2(s2.y0) + (s2.sl ? 'L' : 'M') + r2(s2.x1 - sh) + ' ' + r2(s2.y1) + 'L' + r2(s2.x0 - sh) + ' ' + r2(s2.y1) + (s2.sl ? 'Z' : ''); continue; }
        g += 'M' + r2(s2.x0 + la) + ' ' + r2(s2.y0 - ex) + 'L' + r2(s2.x0 + lb) + ' ' + r2(s2.y1 + ex) + 'M' + r2(s2.x1 + la) + ' ' + r2(s2.y0 - ex) + 'L' + r2(s2.x1 + lb) + ' ' + r2(s2.y1 + ex);
        if (s2.sl) labels.push({ x: r2(s2.x1 + 8), y: r2(s2.y1 - 6), t: Math.round(90 - Math.atan(s2.sl) * 180 / Math.PI) + '°' });
      }
    }
    for (i = 0; i < L; i++) labels.push({ x: r2(xs[i] - 8), y: r2(-HT / 2 - ex - 8), t: D[i].t });
    labels.push({ x: r2(-W / 2), y: r2(HT / 2 + ex + 22), t: hname + (H0.r ? ', ' + H0.r[0] + ' : ' + H0.r[1] : '') });
    g += extraG;
    // the math: a bracket on every side of the frame with its measure, and a tick bracket wherever the divisions repeat, each step marked x
    var dm = extraD, dl = extraL.slice(), off = 62, tk = 9, cw = 7.8;
    var say = function (x, y, t, mid) { dl.push({ x: r2(mid ? x - t.length * cw / 2 : x), y: r2(y), t: t }); };
    var ratioT = H0.r ? '1 : ' + (Math.round(H0.r[1] / H0.r[0] * 1000) / 1000) : hname, cutX = -W / 2 + W * (H0.r ? H0.r[1] / (H0.r[0] + H0.r[1]) : 0.5);
    var brH = function (x0, x1, y, dir) { return 'M' + r2(x0) + ' ' + r2(y + dir * tk) + 'L' + r2(x0) + ' ' + r2(y) + 'L' + r2(x1) + ' ' + r2(y) + 'L' + r2(x1) + ' ' + r2(y + dir * tk); };
    var brV = function (y0, y1, x, dir) { return 'M' + r2(x + dir * tk) + ' ' + r2(y0) + 'L' + r2(x) + ' ' + r2(y0) + 'L' + r2(x) + ' ' + r2(y1) + 'L' + r2(x + dir * tk) + ' ' + r2(y1); };
    dm += brH(-W / 2, W / 2, -HT / 2 - off, 1); say(0, -HT / 2 - off - 10, '1', true);
    dm += brH(-W / 2, W / 2, HT / 2 + off, -1) + 'M' + r2(cutX) + ' ' + r2(HT / 2 + off) + 'L' + r2(cutX) + ' ' + r2(HT / 2 + off - tk); say(0, HT / 2 + off + 20, ratioT, true);
    dm += brV(-HT / 2, HT / 2, W / 2 + off, -1); say(W / 2 + off + 12, 4, '1', false);
    dm += brV(-HT / 2, HT / 2, -W / 2 - off, 1); say(-W / 2 - off - 14 - ratioT.length * cw, -HT / 2 + HT * 0.45, ratioT, false);
    for (i = ownSteps ? L : 0; i < L - 1; ) { // runs of equal steps down the left side
      j = i; while (j + 2 < L && Math.abs((D[j + 2].d - D[j + 1].d) - (D[i + 1].d - D[i].d)) < 0.004) j++;
      if (j > i) {
        var bx = -W / 2 - 30;
        dm += 'M' + r2(bx) + ' ' + r2(ys[i]) + 'L' + r2(bx) + ' ' + r2(ys[j + 1]);
        for (var q2 = i; q2 <= j + 1; q2++) dm += 'M' + r2(bx) + ' ' + r2(ys[q2]) + 'L' + r2(bx + tk) + ' ' + r2(ys[q2]);
        for (q2 = i; q2 <= j; q2++) say(bx - 14, (ys[q2] + ys[q2 + 1]) / 2 + 4, 'x', false);
        i = j + 1;
      } else i++;
    }
    var pal = PALETTES[p.palette] || PALETTES['ink on paper'], custom = p.palette === 'custom';
    return { d: d, guides: g, divs: gd, wedges: wedges, dims: dm, dimLabels: dl, labels: labels, anchors: anchors, grid: { xs: xs, ys: ys }, ink: custom ? (p.ink || pal[0]) : pal[0], ground: custom ? (p.ground || pal[1]) : pal[1], box: Math.max(W, HT) };
  }

  function constructSeeds(props) {
    var out = [], p = props || {};
    for (var n = 1; n <= 24; n++) {
      var q = {}; for (var k in p) q[k] = p[k]; q.seed = n;
      var v = construct(q, null);
      out.push({ label: 'seed ' + n, d: v.d, guides: p.construction === true || p.construction === 'true' ? v.divs + v.guides : '', rot: 'translate(240 160) scale(0.52)', ink: v.ink, ground: v.ground });
    }
    return out;
  }

  // ---------- reference studies: the 28 collected marks, as far as the four effects reach ----------
  function sw(base, o) {
    var s = ext(MASTER[base], o); s.darkAreas = undefined;
    return { d: buildPath(s, null), rot: 'translate(600 400) rotate(' + s.angle + ')', ink: s.ink, ground: s.ground };
  }
  var STUDIES = [
    ['ref-01, Swell, blinds broken up', function () { return sw('blinds', { angle: 90, count: 15, thick: 0.4, ends: 'round', breakUp: 0.4, pattern: 3, size: 0.95 }); }],
    ['ref-02, Swell, keys', function () { return sw('keys', {}); }],
    ['ref-03, Swell, steps', function () { return sw('steps', { count: 3 }); }],
    ['ref-04, Swell, steps on a peak', function () { return sw('steps', { shape: 'peak', size: 0.8, count: 6, thin: 0.45, thick: 0.45, shift: -0.4, transition: 0, ink: '#e5303f', ground: '#111111' }); }],
    ['ref-05, Swell, glyph', function () { return sw('glyph', {}); }],
    ['ref-06, Swell, hex', function () { return sw('hex', {}); }],
    ['ref-07, Swell, taper', function () { return sw('taper', { angle: 155, count: 18, thick: 0.75 }); }],
    ['ref-09, Swell, sun', function () { return sw('sun', {}); }],
    ['ref-11, Swell, sun full width', function () { return sw('sun', { length: 'frame', count: 9, thin: 0.06, thick: 0.6, pattern: 9, size: 0.8, ink: '#e30613', ground: '#f6f6f6' }); }],
    ['ref-12, Warp, wave with swell', function () { return warp({ shape: 'split', count: 4, weight: 0.5, bend: 0, wave: 0.7, wavelength: 620, swell: 0.5, softness: 6, palette: 'paper on ink' }); }],
    ['ref-13, Pinch', function () { return pinch({}); }],
    ['ref-14, Swell, blinds', function () { return sw('blinds', {}); }],
    ['ref-16, Swell, telescope on a diamond', function () { return sw('telescope', { angle: 90, shape: 'diamond', size: 0.8, length: 'shape', levels: 2, depth: 0.55, thin: 0.3, thick: 0.85, count: 15, ink: '#111111', ground: '#ffffff' }); }],
    ['ref-17, Swell, ridge with soft bumps', function () { return sw('ridge', { count: 12, thin: 0.14, thick: 0.6, transition: 36, curve: 'swell', breakUp: 0.6, pattern: 4, ink: '#ffffff', ground: '#0a1fff' }); }],
    ['ref-18, Warp, wave', function () { return warp({ count: 3, weight: 0.5, bend: 0, wave: 0.3, wavelength: 560, palette: 'ink on paper' }); }],
    ['ref-19, Swell, ridge', function () { return sw('ridge', {}); }],
    ['ref-20, Swell, sun reversed', function () { return sw('sun', { count: 8, thin: 0.06, thick: 0.6, pattern: 11, ink: '#ffffff', ground: '#000000' }); }],
    ['ref-21, Swell, telescope on a peak', function () { return sw('telescope', { angle: 90, shape: 'peak', size: 0.8, length: 'shape', levels: 3, depth: 0.5, thin: 0.12, thick: 0.7, count: 11 }); }],
    ['ref-22, Swell, steps, two bars', function () { return sw('steps', { count: 2, angle: 160, transition: 170 }); }],
    ['ref-23, Swell, ridge in a circle', function () { return sw('ridge', { breakUp: 0, size: 0.72, count: 7, thin: 0.05, thick: 0.75, length: 'shape', overhang: 70, transition: 40, ink: '#111111', ground: '#e8e0d6' }); }],
    ['ref-24, Swell, blinds with a shifted core', function () { return sw('blinds', { levels: 2, depth: 0.45, count: 9, thin: 0.5, thick: 0.5, shift: 0.9, transition: 22 }); }],
    ['ref-25, Swell, bars with hairlines', function () { return sw('blinds', { shape: 'hexagon', size: 0.8, length: 'frame', thin: 0.1, thick: 0.78, transition: 14, count: 14, ink: '#0a1fff', ground: '#f1f1f1' }); }],
    ['ref-27, Swell, telescope upright', function () { return sw('telescope', { angle: 90, size: 1, depth: 0.8, levels: 4, thin: 0.12, thick: 0.95, count: 20, ink: '#f4f1e8', ground: '#000000' }); }],
    ['ref-28, Swell, telescope on a diamond, dark on light', function () { return sw('telescope', { angle: 90, shape: 'diamond', size: 1, depth: 0.7, levels: 3, thin: 0.25, thick: 0.9, count: 20, ink: '#111111', ground: '#f1ede2' }); }]
  ];
  var studyCache = null;
  function studies() { // each mark at 0.4 scale for a 480 × 320 tile
    if (studyCache) return studyCache;
    studyCache = STUDIES.map(function (st) {
      var v; try { v = st[1](); } catch (e) { v = { d: '', rot: 'translate(600 400)', ink: '#ffffff', ground: '#000000' }; }
      return { label: st[0], d: v.d, rot: v.rot.replace('translate(600 400)', 'translate(240 160) scale(0.4)'), ink: v.ink, ground: v.ground };
    });
    return studyCache;
  }

  // ---------- vortex: level lines on a sheet that sinks into a hole and turns as it sinks, seen from an angle ----------
  function vortex(props) {
    props = roll('vortex', props);
    var p = props || {};
    var num = numOf(p);
    var clamp = function (v, a, b) { return v < a ? a : v > b ? b : v; };
    var count = clamp(Math.round(num('count', 21)), 2, 80), BOX = 560, H = BOX / 2, pitch = BOX / count, w = clamp(num('weight', 0.25), 0.02, 1) * pitch, e = clamp(num('effect', 1), 0, 1);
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
    for (i = 0; i < count; i++) {
      var b = -H + (i + 0.5) * pitch, span = round ? Math.sqrt(Math.max(0, H * H - b * b)) : H;
      for (a = -span; a <= span + 0.01; a += 4) {
        var dx = a * co - b * si - cx, dy = a * si + b * co - cy, r = Math.sqrt(dx * dx + dy * dy);
        if (r < hole) { flush(); continue; }
        var f = funnel ? rad / (r + rad) : 1 / (1 + (r / rad) * (r / rad)), ph = twist * f, c = Math.cos(ph), s = Math.sin(ph);
        var X = cx + dx * c - dy * s, Y = (cy + dx * s + dy * c) * ct + D * f * st;
        if (X < x0) x0 = X; if (X > x1) x1 = X; if (Y < y0) y0 = Y; if (Y > y1) y1 = Y;
        run.push([X, Y, Math.max(0.4, w / 2 * (1 - fade * f))]);
      }
      flush();
    }
    var k = Math.min(2.5, 640 / Math.max(1, y1 - y0), 1000 / Math.max(1, x1 - x0)); // the sheet always fills the board, however it is tilted
    return { d: d, rot: 'translate(600 400) scale(' + r2(k) + ') translate(' + r2(-(x0 + x1) / 2) + ' ' + r2(-(y0 + y1) / 2) + ')', ink: custom ? (p.ink || pal[0]) : pal[0], ground: custom ? (p.ground || pal[1]) : pal[1], src: '', showOriginal: false };
  }

  // ---------- system: a mark built from a few measures. Circles on one axis whose radii grow by the harmony and whose edges step by x, a bar x thick, a foot cut by a circle sized from y ----------
  function systemMeasures(props) {
    var p = props || {}, num = numOf(p), clamp = function (v, a, b) { return v < a ? a : v > b ? b : v; }, on = function (k, d) { return p[k] === undefined || p[k] === null || p[k] === '' ? d : !(p[k] === false || p[k] === 'false'); };
    var m = { harmony: HARMONY[p.harmony] ? p.harmony : 'golden', y: clamp(num('y', 0.302), 0.03, 0.8), x: clamp(num('x', 0.058), 0.005, 0.3), steps: clamp(Math.round(num('steps', 4)), 1, 8), angle: num('angle', -72),
      circles: clamp(Math.round(num('circles', 6)), 1, 12), axisAt: clamp(num('axisAt', 0), 0, 1), invert: on('invert', false), bar: on('bar', true), foot: on('foot', true),
      footAt: clamp(num('footAt', 0.47), 0, 1), footSize: clamp(num('footSize', 0.5), 0.05, 2), join: p.join === 'flip' ? 'flip' : 'union', mirror: on('mirror', false), flip: on('flip', false) };
    var n = Math.round(+p.random || 0);
    if (n > 0) { // a roll picks every measure from a short list that keeps the parts in proportion
      var h = function (j) { return hash(n, j, 71); }, pick = function (list, j) { return list[Math.floor(h(j) * list.length) % list.length]; };
      m.harmony = pick(Object.keys(HARMONY), 1); m.y = pick([0.25, 0.302, 0.35, 0.4, 0.45], 2); m.x = pick([0.03, 0.045, 0.058, 0.07, 0.09], 3); m.steps = 2 + Math.floor(h(4) * 4);
      m.axisAt = pick([0, 0, 0.5, 0.382, 1], 6); m.invert = false;
      var edge = m.axisAt === 0 || m.axisAt === 1, Hh = HARMONY[m.harmony], gap = Infinity, kq;
      m.circles = Math.min(pick([2, 4, 4, 6, 6, 3], 5), m.steps + (edge ? 2 : 0)); // circles only turn back on themselves where the frame's edge hides the crossing
      for (kq = 0; kq < m.circles - 1; kq++) gap = Math.min(gap, m.y * (systemGrow(Hh, kq + 1) - systemGrow(Hh, kq)));
      if (gap < Infinity) m.x = Math.round(Math.min(m.x, gap * 0.6) * 1000) / 1000; // one step never outgrows the thinnest band m.bar = h(8) < 0.75; m.foot = h(9) < 0.6;
      m.footAt = pick([0.3, 0.47, 0.618, 0.7], 10); m.footSize = pick([0.5, 0.5, 0.75, 0.382], 11); m.mirror = h(12) < 0.5; m.flip = h(13) < 0.35; m.angle = pick([-72, -60, -45, -30, -108], 14);
    }
    if (p.over) for (var ko in p.over) m[ko] = p.over[ko]; // a drag on the board wins over the slider and over a roll
    return m;
  }
  function systemParts(m) { var rf = m.footSize * m.y, base = m.foot ? 1 - rf : 1; return { rf: rf, base: base, cy0: base - m.steps * m.x - m.y }; }
  function systemDrag(props, key, px, py) { // where the pointer is, as the value of the measure being dragged
    var p = props || {}, m = systemMeasures(p), q = systemParts(m), sz = +p.size, W = 480 * Math.max(0.4, Math.min(1.4, isNaN(sz) || !sz ? 1 : sz));
    var u = (px + W / 2) / W, w = (py + W / 2) / W, cl = function (v, a, b) { return v < a ? a : v > b ? b : v; }, r3 = function (v) { return Math.round(v * 1000) / 1000; };
    if (m.mirror) u = 1 - u;
    if (m.flip) w = 1 - w;
    if (key === 'y') return r3(cl(u - m.axisAt, 0.03, 0.8));
    if (key === 'axisAt' || key === 'footAt') return r3(cl(u, 0, 1));
    if (key === 'x') return r3(cl((q.base - w) / m.steps, 0.005, 0.3));
    if (key === 'footSize') return Math.round(cl(Math.abs(u - m.footAt) / m.y, 0.05, 2) * 100) / 100;
    var a = Math.atan2(-(w - q.cy0), u - m.axisAt) * 180 / Math.PI; // the ray, read in the unturned frame
    return Math.round(((a % 360) + 540) % 360 - 180);
  }
  function systemGrow(H0, k) { // a ratio multiplies every time; a scale climbs its chord: root, third, fifth, octave, and on
    if (H0.r) return Math.pow(H0.r[1] / H0.r[0], k);
    var ch = [H0.s[0], H0.s[2], H0.s[4]], q = ch[k % 3];
    return q[0] / q[1] * Math.pow(2, Math.floor(k / 3));
  }
  function systemRecipe(m) {
    var H0 = HARMONY[m.harmony], f = function (v) { return (Math.round(v * 10000) / 10000).toString(); }, tx = function (v) { return m.mirror ? 1 - v : v; }, ty = function (v) { return m.flip ? 1 - v : v; };
    var rf = m.footSize * m.y, base = m.foot ? 1 - rf : 1, top = base - m.x, out = [], i, cy0 = base - m.steps * m.x - m.y, cw = 7.8 / 480;
    var grow = function (k) { return systemGrow(H0, k); };
    var flipJoin = m.join === 'flip', cirs = [];
    if (m.invert) out.push((flipJoin ? 'x' : '+') + ' bar 0 ' + f(ty(0)) + ' 1 ' + f(ty(top)));
    for (i = 0; i < m.circles; i++) {
      var R = m.y * grow(i), st = i < m.steps ? m.steps - i : (i - m.steps) % 2 === 0 ? 2 : 1;
      cirs.push(f(tx(m.axisAt)) + ' ' + f(ty(base - st * m.x - R)) + ' ' + f(R));
    }
    if (flipJoin) cirs.forEach(function (c) { out.push('x circle ' + c); }); // every circle flips what is under it: clean while they nest, a cut where they cross
    else { // union: the same bands flip draws, counted from the outside in, each one solid, so a crossing stays filled
      for (i = cirs.length - 1; i >= 1; i -= 2) out.push((m.invert ? '- ' : '+ ') + 'crescent ' + cirs[i] + ' ' + cirs[i - 1]);
      if (cirs.length % 2) out.push((m.invert ? '- ' : '+ ') + 'circle ' + cirs[0]); // an odd count leaves the first circle as a disc
    }
    if (m.bar) out.push('+ bar 0 ' + f(ty(top)) + ' 1 ' + f(ty(base)));
    if (m.foot) { out.push('+ bar ' + f(tx(m.footAt)) + ' ' + f(ty(base)) + ' ' + f(tx(1)) + ' ' + f(ty(1))); out.push('- circle ' + f(tx(m.footAt)) + ' ' + f(ty(1)) + ' ' + f(rf)); }
    var ang = m.angle, ref = 0;
    if (m.mirror) { ang = 180 - ang; ref = 180; }
    if (m.flip) { ang = -ang; ref = -ref; }
    out.push('angle ' + f(tx(m.axisAt)) + ' ' + f(ty(cy0)) + ' ' + f(ang) + ' ' + f(ref));
    out.push('line ' + f(tx(m.axisAt)) + ' ' + f(ty(cy0)) + ' ' + f(tx(m.axisAt + m.y)) + ' ' + f(ty(cy0)));
    out.push('steps ' + f(tx(-0.2)) + ' ' + f(ty(base - m.steps * m.x)) + ' ' + f(ty(base)) + ' ' + m.steps + ' x');
    out.push('label ' + f(m.mirror ? tx(m.axisAt) + 0.02 : m.axisAt - 0.035) + ' ' + f(ty(cy0) + (m.flip ? 0.035 : -0.005)) + ' y');
    if (m.foot) out.push('label ' + f(tx(m.footAt) - 0.035) + ' ' + f(ty(1) + 0.01) + ' ' + m.footSize.toFixed(2) + 'y');
    return out.join('; ');
  }
  function system(props) {
    var p = props || {}, m = systemMeasures(p), rec = systemRecipe(m), v = construct(ext(p, { harmony: m.harmony, recipe: rec, frame: 'square', clip: true }), null);
    v.recipe = rec; v.measures = m;
    var q = systemParts(m), W = v.box, pt = function (u, w) { return [r2(-W / 2 + W * (m.mirror ? 1 - u : u)), r2(-W / 2 + W * (m.flip ? 1 - w : w))]; };
    var ar = m.angle * Math.PI / 180, rl = 100 / W;
    v.handlePts = [{ k: 'y', p: pt(m.axisAt + m.y, q.cy0) }, { k: 'axisAt', p: pt(m.axisAt, q.cy0) }, { k: 'x', p: pt(-0.2, q.base - m.steps * m.x) }, { k: 'angle', p: pt(m.axisAt + rl * Math.cos(ar), q.cy0 - rl * Math.sin(ar)) }];
    if (m.foot) v.handlePts.push({ k: 'footAt', p: pt(m.footAt, 1) }, { k: 'footSize', p: pt(m.footAt + q.rf, 1) });
    return v;
  }
  function systemSeeds(props) {
    var out = [], p = props || {}, show = p.construction === true || p.construction === 'true';
    for (var n = 1; n <= 24; n++) {
      var v = system(ext(p, { random: n, size: 1 })), m = v.measures;
      var grey = p.fill !== 'ink', math = !(p.math === false || p.math === 'false'), K = 0.5333;
      show = !(p.construction === false || p.construction === 'false');
      out.push({ fill: grey ? '#b3b3b3' : v.ink, wedges: math ? v.wedges : '', strokes: (show ? v.guides : '') + (math ? v.dims : ''), alpha: grey ? 0.85 : 0.5,
        texts: (math ? v.dimLabels : []).map(function (l) { return { t: l.t, c: v.ink, left: r2((600 + l.x) * K) + 'px', top: r2((400 + l.y) * K - 8) + 'px' }; }),
        label: 'random ' + n + ': ' + m.harmony + ', y ' + m.y + ', x ' + m.x + ', steps ' + m.steps + ', circles ' + m.circles + ', axisAt ' + m.axisAt + (m.join === 'flip' ? ', join flip' : '') + (m.invert ? ', invert' : '') + (m.bar ? ', bar' : '') +
        (m.foot ? ', foot at ' + m.footAt + ' size ' + m.footSize : '') + (m.mirror ? ', mirror' : '') + (m.flip ? ', flip' : ''),
        d: v.d, ink: v.ink, ground: v.ground });
    }
    return out;
  }

  // ---------- tuner: read a form, rebuild its outline from circles and lines, then pull the radii onto one ladder ----------
  var TN = 512, tunerCache = { key: '', fit: null }, tunerCanvas = null;
  function tunerMask(p, img, R) { // 1 where the form is, on an R by R raster. Lengths are written for the 512 working square and scaled by q.
    var m = new Uint8Array(R * R), x, y, i, q = R / TN;
    if (!img && p.sample !== 'letter') { // the built-in form, a crescent and a dot, needs no canvas
      for (y = 0; y < R; y++) for (x = 0; x < R; x++) {
        var wx = (x + 0.5) / q, wy = (y + 0.5) / q;
        var a = (wx - 240) * (wx - 240) + (wy - 270) * (wy - 270) < 183 * 183, b = (wx - 322) * (wx - 322) + (wy - 204) * (wy - 204) < 157 * 157, c = (wx - 358) * (wx - 358) + (wy - 172) * (wy - 172) < 47 * 47;
        m[y * R + x] = (a && !b) || c ? 1 : 0;
      }
      return m;
    }
    try {
      if (!tunerCanvas) tunerCanvas = document.createElement('canvas');
      if (tunerCanvas.width !== R) tunerCanvas.width = tunerCanvas.height = R;
      var c2 = tunerCanvas.getContext('2d', { willReadFrequently: true });
      c2.clearRect(0, 0, R, R);
      var gx = 0, gy = 0;
      if (img) {
        var iw = img.naturalWidth || img.width || 1, ih = img.naturalHeight || img.height || 1, k = Math.min(430 * q / iw, 430 * q / ih);
        c2.drawImage(img, (R - iw * k) / 2, (R - ih * k) / 2, iw * k, ih * k);
        gx = Math.ceil((R - iw * k) / 2) + 1; gy = Math.ceil((R - ih * k) / 2) + 1; // the image's own corner, not the empty canvas around it
      } else {
        var ch = (p.letter ? String(p.letter) : 'S').slice(0, 2), fam = (p.letterFont ? String(p.letterFont) + ', ' : '') + 'Helvetica, Arial, sans-serif', fs = 400 * q, mt;
        c2.fillStyle = '#000'; c2.textAlign = 'left'; c2.textBaseline = 'alphabetic';
        c2.font = '900 ' + fs + 'px ' + fam; mt = c2.measureText(ch);
        fs = fs * Math.min(410 * q / Math.max(1, mt.actualBoundingBoxAscent + mt.actualBoundingBoxDescent), 410 * q / Math.max(1, mt.actualBoundingBoxRight + mt.actualBoundingBoxLeft));
        c2.font = '900 ' + fs + 'px ' + fam; mt = c2.measureText(ch);
        c2.fillText(ch, R / 2 - (mt.actualBoundingBoxRight - mt.actualBoundingBoxLeft) / 2, R / 2 + (mt.actualBoundingBoxAscent - mt.actualBoundingBoxDescent) / 2);
      }
      var px = c2.getImageData(0, 0, R, R).data, bi = (gy * R + gx) * 4, b0 = px[bi], b1 = px[bi + 1], b2 = px[bi + 2], b3 = px[bi + 3]; // the corner is the ground; the form is whatever differs from it
      for (i = 0; i < R * R; i++) m[i] = (!img || (i % R >= gx && i % R < R - gx && i >= gy * R && i < (R - gy) * R)) && Math.abs(px[i * 4] - b0) + Math.abs(px[i * 4 + 1] - b1) + Math.abs(px[i * 4 + 2] - b2) + Math.abs(px[i * 4 + 3] - b3) > 190 ? 1 : 0;
      if (img) {
        var bx0 = R, bx1 = 0, by0 = R, by1 = 0;
        for (i = 0; i < R * R; i++) if (m[i]) { var qx = i % R, qy = (i - qx) / R; if (qx < bx0) bx0 = qx; if (qx > bx1) bx1 = qx; if (qy < by0) by0 = qy; if (qy > by1) by1 = qy; }
        var grow = bx1 > bx0 && by1 > by0 ? 430 * q / Math.max(bx1 - bx0 + 1, by1 - by0 + 1) : 1;
        if (grow > 1.15) { // draw it again, larger, with the form's own bounds centered
          var k2 = k * grow, ox = R / 2 - ((bx0 + bx1) / 2 - (R - iw * k) / 2) * grow, oy = R / 2 - ((by0 + by1) / 2 - (R - ih * k) / 2) * grow;
          c2.clearRect(0, 0, R, R); c2.fillStyle = 'rgba(' + b0 + ',' + b1 + ',' + b2 + ',' + (b3 / 255) + ')'; c2.fillRect(0, 0, R, R);
          c2.drawImage(img, ox, oy, iw * k2, ih * k2);
          px = c2.getImageData(0, 0, R, R).data;
          for (i = 0; i < R * R; i++) m[i] = Math.abs(px[i * 4] - b0) + Math.abs(px[i * 4 + 1] - b1) + Math.abs(px[i * 4 + 2] - b2) + Math.abs(px[i * 4 + 3] - b3) > 190 ? 1 : 0;
        }
      }
      for (i = 0; i < R; i++) m[i] = m[(R - 1) * R + i] = m[i * R] = m[i * R + R - 1] = 0;
    } catch (e) {}
    return m;
  }
  function tunerTrace(m, R) { // closed outlines traced on the raster, smoothed just enough to lose the pixel stairs, handed back in working-square units
    var sc = R / TN, V = R + 1, nx1 = new Int32Array(V * V).fill(-1), nx2 = new Int32Array(V * V).fill(-1), x, y, s, loops = [];
    var add = function (a, b) { if (nx1[a] < 0) nx1[a] = b; else nx2[a] = b; };
    var at = function (xx, yy) { return xx >= 0 && yy >= 0 && xx < R && yy < R && m[yy * R + xx]; };
    for (y = 0; y < R; y++) for (x = 0; x < R; x++) if (m[y * R + x]) {
      if (!at(x, y - 1)) add(y * V + x, y * V + x + 1);
      if (!at(x + 1, y)) add(y * V + x + 1, (y + 1) * V + x + 1);
      if (!at(x, y + 1)) add((y + 1) * V + x + 1, (y + 1) * V + x);
      if (!at(x - 1, y)) add((y + 1) * V + x, y * V + x);
    }
    for (s = 0; s < V * V; s++) while (nx1[s] >= 0) {
      var raw = [], cur = s, guard = 0;
      do { var nx = nx1[cur]; if (nx < 0) break; nx1[cur] = nx2[cur]; nx2[cur] = -1; raw.push([cur % V, Math.floor(cur / V)]); cur = nx; } while (cur !== s && ++guard < 4000000);
      var n = raw.length; if (n < 16 * sc) continue;
      var mid = [], i, j;
      for (i = 0; i < n; i++) mid.push([(raw[i][0] + raw[(i + 1) % n][0]) / 2, (raw[i][1] + raw[(i + 1) % n][1]) / 2]);
      var sm = [], hw = Math.max(2, Math.round(2 * sc)), stepN = Math.max(1, Math.floor(sc / 2)), wsum = (hw + 1) * (hw + 1); // a tent 2 working units to each side, whatever the raster
      for (i = 0; i < n; i += stepN) { var sx = 0, sy = 0; for (j = -hw; j <= hw; j++) { var q = mid[(i + j + n) % n], wq = hw + 1 - Math.abs(j); sx += q[0] * wq; sy += q[1] * wq; } sm.push([sx / wsum / sc, sy / wsum / sc]); }
      var rs = tunerResample(sm);
      if (!rs) continue;
      loops.push(rs);
    }
    return loops;
  }
  function tunerResample(sm) { // a closed outline at an even step of 2.5 working units, with its signed area
    var n = sm.length, len = 0, cum = [0], i;
    for (i = 0; i < n; i++) { var a2 = sm[i], b2 = sm[(i + 1) % n]; len += Math.sqrt((b2[0] - a2[0]) * (b2[0] - a2[0]) + (b2[1] - a2[1]) * (b2[1] - a2[1])); cum.push(len); }
    var cnt = Math.max(16, Math.round(len / 2.5)), pts = [], seg = 0, area = 0;
    for (i = 0; i < cnt; i++) {
      var want = len * i / cnt; while (seg < n - 1 && cum[seg + 1] < want) seg++;
      var t = (want - cum[seg]) / Math.max(1e-9, cum[seg + 1] - cum[seg]), p0 = sm[seg], p1 = sm[(seg + 1) % n];
      pts.push([p0[0] + (p1[0] - p0[0]) * t, p0[1] + (p1[1] - p0[1]) * t]);
    }
    for (i = 0; i < cnt; i++) area += pts[i][0] * pts[(i + 1) % cnt][1] - pts[(i + 1) % cnt][0] * pts[i][1];
    return Math.abs(area / 2) < 40 ? null : { pts: pts, area: area / 2 };
  }
  // An SVG's own outlines, read from its shapes instead of from pixels: every filled path, circle, ellipse, rect and polygon, sampled along its true curve.
  function tunerVectors(text) {
    var host = null;
    try {
      var doc = new DOMParser().parseFromString(String(text), 'image/svg+xml'), root = doc.documentElement;
      if (!root || String(root.nodeName).toLowerCase() !== 'svg') return null;
      [].slice.call(root.querySelectorAll('script, foreignObject, image, a, iframe, object, embed, audio, video, animate, set')).forEach(function (nd) { nd.parentNode.removeChild(nd); });
      [].slice.call(root.querySelectorAll('*')).concat([root]).forEach(function (nd) { // nothing in the file may run or load anything
        [].slice.call(nd.attributes).forEach(function (at) { if (/^on/i.test(at.name) || (/href$/i.test(at.name) && !/^#/.test(at.value))) nd.removeAttribute(at.name); });
      });
      host = document.importNode(root, true);
      if (!host.getAttribute('width') || /%/.test(host.getAttribute('width'))) host.setAttribute('width', '1000');
      if (!host.getAttribute('height') || /%/.test(host.getAttribute('height'))) host.setAttribute('height', '1000');
      host.setAttribute('style', 'position:absolute;left:-99999px;top:0;pointer-events:none');
      document.body.appendChild(host);
      var bb = host.getBBox(), step = Math.max(bb.width, bb.height) * 0.0005, out = [], first = true;
      if (!(step > 0)) return null;
      [].slice.call(host.querySelectorAll('path, circle, ellipse, rect, polygon')).forEach(function (el) {
        if (el.closest('defs, clipPath, mask, symbol, pattern, marker')) return;
        var cs = window.getComputedStyle(el); if (cs.fill === 'none' || cs.display === 'none') return;
        var mt = el.getCTM(); if (!mt) return;
        if (cs.fillOpacity === '0' || cs.opacity === '0') return;
        if (first) { first = false; var eb = el.getBBox(); if (eb.width * eb.height >= bb.width * bb.height * 0.98 && el.nodeName.toLowerCase() === 'rect') return; }
        var isPath = el.nodeName.toLowerCase() === 'path', subs = isPath ? String(el.getAttribute('d') || '').split(/(?=[Mm])/).filter(function (q) { return q.trim(); }) : [null];
        var probe = isPath ? el.cloneNode(false) : el, acc = '', prev = 0, ls = step / (Math.sqrt(Math.abs(mt.a * mt.d - mt.b * mt.c)) || 1); // the step in the shape's own units, before its transform
        if (isPath) el.parentNode.insertBefore(probe, el);
        subs.forEach(function (sub) {
          if (sub !== null) { acc += sub; probe.setAttribute('d', acc); }
          var len = probe.getTotalLength(), span = len - prev;
          if (span > ls * 8) {
            var cnt = Math.max(24, Math.min(8000, Math.ceil(span / ls))), pts = [], i;
            for (i = 0; i < cnt; i++) { var pt = probe.getPointAtLength(prev + span * i / cnt); pts.push([pt.x * mt.a + pt.y * mt.c + mt.e, pt.x * mt.b + pt.y * mt.d + mt.f]); }
            out.push(pts);
          }
          prev = len;
        });
        if (isPath) probe.parentNode.removeChild(probe);
      });
      return out.length ? out : null;
    } catch (e) { tunerVectors.error = String(e); return null; }
    finally { if (host && host.parentNode) host.parentNode.removeChild(host); }
  }
  function tunerCorners(pts, thr, open) { // places where the outline turns sharply; on an open run the ends are not corners
    var n = pts.length, k = 4, turn = new Float32Array(n), out = [], i, j;
    for (i = open ? k : 0; i < (open ? n - k : n); i++) {
      var a = pts[(i - k + n) % n], b = pts[i], c = pts[(i + k) % n], ux = b[0] - a[0], uy = b[1] - a[1], vx = c[0] - b[0], vy = c[1] - b[1];
      turn[i] = Math.abs(Math.atan2(ux * vy - uy * vx, ux * vx + uy * vy)) * 180 / Math.PI;
    }
    for (i = 0; i < n; i++) {
      if (turn[i] < thr) continue;
      var top = true; for (j = -k; j <= k; j++) { var q = turn[(i + j + n) % n]; if (q > turn[i] || (q === turn[i] && j < 0)) { top = false; break; } }
      if (top) out.push(i);
    }
    return out;
  }
  function tunerFitRange(pts, i, j) { // the circle, or the line, that best follows points i to j
    var n = pts.length, o = pts[i % n], Sx = 0, Sy = 0, Sxx = 0, Syy = 0, Sxy = 0, Sxz = 0, Syz = 0, Sz = 0, c = j - i + 1, q, x, y, z;
    for (q = i; q <= j; q++) { x = pts[q % n][0] - o[0]; y = pts[q % n][1] - o[1]; z = x * x + y * y; Sx += x; Sy += y; Sxx += x * x; Syy += y * y; Sxy += x * y; Sxz += x * z; Syz += y * z; Sz += z; }
    var det = Sxx * (Syy * c - Sy * Sy) - Sxy * (Sxy * c - Sy * Sx) + Sx * (Sxy * Sy - Syy * Sx), e = pts[j % n], lx = e[0] - o[0], ly = e[1] - o[1], ll = Math.sqrt(lx * lx + ly * ly) || 1, lineErr = 0, err = 0;
    for (q = i; q <= j; q++) { x = pts[q % n][0] - o[0]; y = pts[q % n][1] - o[1]; lineErr = Math.max(lineErr, Math.abs(x * ly - y * lx) / ll); }
    var res = { i0: i, i1: j, line: true, err: lineErr, cx: 0, cy: 0, r: 0, ang: 0, lineErr: lineErr };
    if (Math.abs(det) < 1e-7 * (1 + Sxx * Syy * c)) return res;
    var D = (-Sxz * (Syy * c - Sy * Sy) - Sxy * (-Syz * c + Sy * Sz) + Sx * (-Syz * Sy + Syy * Sz)) / det;
    var E = (Sxx * (-Syz * c + Sy * Sz) + Sxz * (Sxy * c - Sy * Sx) + Sx * (-Sxy * Sz + Syz * Sx)) / det;
    var F = (Sxx * (-Syy * Sz + Syz * Sy) - Sxy * (-Sxy * Sz + Syz * Sx) - Sxz * (Sxy * Sy - Syy * Sx)) / det;
    var cx = -D / 2, cy = -E / 2, rr = cx * cx + cy * cy - F;
    if (!(rr > 0)) return res;
    var r = Math.sqrt(rr), ang = 0, pa = null;
    if (!isFinite(r) || r > 3000) return res;
    for (q = i; q <= j; q++) {
      x = pts[q % n][0] - o[0] - cx; y = pts[q % n][1] - o[1] - cy; err = Math.max(err, Math.abs(Math.sqrt(x * x + y * y) - r));
      if (pa) ang += Math.atan2(pa[0] * y - pa[1] * x, pa[0] * x + pa[1] * y);
      pa = [x, y];
    }
    res.arcErr = err;
    if (lineErr <= err * 1.05 + 0.15) return res; // a line says it as well: keep the line
    return { i0: i, i1: j, line: false, err: err, cx: cx + o[0], cy: cy + o[1], r: r, ang: ang, lineErr: lineErr };
  }
  function tunerFitLoop(pts, corners, tol, open) { // greedy: each piece runs as far as it can inside the tolerance, and never across a corner
    var n = pts.length, chains = [], segs = [], c, i, j;
    if (open) { var bd = [0].concat(corners).concat([n - 1]); for (c = 0; c < bd.length - 1; c++) if (bd[c + 1] > bd[c]) chains.push([bd[c], bd[c + 1]]); }
    else if (!corners.length) chains.push([0, n]);
    else for (c = 0; c < corners.length; c++) chains.push([corners[c], c + 1 < corners.length ? corners[c + 1] : corners[0] + n]);
    chains.forEach(function (ch) {
      var own = []; i = ch[0];
      while (i < ch[1]) {
        j = Math.min(ch[1], i + 2); var best = tunerFitRange(pts, i, j), jj, miss = 0;
        for (jj = j + 1; jj <= ch[1]; jj++) { var f = tunerFitRange(pts, i, jj); if (!f.line && Math.abs(f.ang) > 3.8) break; if (f.err > tol) { if (++miss > 3) break; continue; } miss = 0; best = f; } // no piece turns more than about 220 degrees, so a whole circle is at least two
        own.push(best); i = best.i1;
      }
      for (var again = true; again && own.length > 1;) { // a stub of a few points is not a shape of its own: fold it into the piece beside it
        again = false;
        for (var q = 0; q < own.length; q++) if (own[q].i1 - own[q].i0 < 7) {
          var into = q > 0 ? q - 1 : 1, lo = Math.min(own[q].i0, own[into].i0), hi = Math.max(own[q].i1, own[into].i1);
          own.splice(Math.min(q, into), 2, tunerFitRange(pts, lo, hi)); again = true; break;
        }
      }
      for (var q5 = 1; q5 < own.length - 1; q5++) {
        var ln = own[q5], pa = own[q5 - 1], pb = own[q5 + 1];
        if (!ln.line || pa.line || pb.line || ln.i1 - ln.i0 >= 0.25 * (pa.i1 - pa.i0 + pb.i1 - pb.i0)) continue;
        var mid5 = Math.floor((ln.i0 + ln.i1) / 2), fa = tunerFitRange(pts, pa.i0, mid5), fb = tunerFitRange(pts, mid5, pb.i1);
        if (!fa.line && !fb.line && fa.err <= tol * 2 && fb.err <= tol * 2) { own.splice(q5 - 1, 3, fa, fb); q5--; }
      }
      segs = segs.concat(own);
    });
    return segs;
  }
  // one piece between two joints: a line, or an arc of a known circle that starts and ends where the joints fall on it
  function tunerArc(P, Q, seg, r, c) {
    var dx = Q[0] - P[0], dy = Q[1] - P[1], d = Math.sqrt(dx * dx + dy * dy) || 1e-6;
    if (seg.line) return { line: true, P: P, Q: Q, tx: dx / d, ty: dy / d, d: d };
    var a0 = Math.atan2(P[1] - c[1], P[0] - c[0]), a1 = Math.atan2(Q[1] - c[1], Q[0] - c[0]), o = seg.ang > 0 ? 1 : -1, sw = ((((a1 - a0) * o) % TAU) + TAU) % TAU * o;
    if (Math.abs(sw - o * TAU - seg.ang) < Math.abs(sw - seg.ang)) sw -= o * TAU; // the joints all but coincide: take the short way
    var g = sw >= 0 ? 1 : -1, ae = a0 + sw;
    return { line: false, r: r, cx: c[0], cy: c[1], a0: a0, sw: sw, d: d, P: [c[0] + r * Math.cos(a0), c[1] + r * Math.sin(a0)], Q: [c[0] + r * Math.cos(ae), c[1] + r * Math.sin(ae)],
      sx: -g * Math.sin(a0), sy: g * Math.cos(a0), ex: -g * Math.sin(ae), ey: g * Math.cos(ae) };
  }
  function tunerBreak(a, b) { // how sharply the outline turns where piece a hands over to piece b, in radians, signed
    var ax = a.line ? a.tx : a.ex, ay = a.line ? a.ty : a.ey, bx = b.line ? b.tx : b.sx, by = b.line ? b.ty : b.sy;
    return Math.atan2(ax * by - ay * bx, ax * bx + ay * by);
  }
  function tunerLadder(H0, unit, minR, r) { // the step of the ladder nearest r that can still span its two joints
    var best = null, bd = Infinity, n, v;
    for (n = -10; n <= 24; n++) {
      v = unit * (n >= 0 ? systemGrow(H0, n) : 1 / systemGrow(H0, -n));
      if (v < minR) continue;
      var dd = Math.abs(Math.log(v / r)); if (dd < bd) { bd = dd; best = { r: v, n: n }; }
    }
    return best || { r: Math.max(minR, r), n: 99 };
  }
  function tunerTune(L, H0, unit, strength, size) {
    var segs = L.segs, K = segs.length, n = L.pts.length, V0 = segs.map(function (s) { return L.pts[s.i0 % n].slice(); }), k, i;
    var open = !!L.open, Vend = open && K ? L.pts[segs[K - 1].i1 % n].slice() : null, nextV = function (q) { return open && q === K - 1 ? Vend : V0[(q + 1) % K]; };
    var r0 = [], rT = [], rungs = [];
    for (k = 0; k < K; k++) {
      var P = V0[k], Q = nextV(k), half = Math.sqrt((Q[0] - P[0]) * (Q[0] - P[0]) + (Q[1] - P[1]) * (Q[1] - P[1])) / 2;
      if (segs[k].line) { r0.push(0); rT.push(0); rungs.push(null); continue; }
      var base = segs[k].r, lad = tunerLadder(H0, unit, 0, base);
      r0.push(base); rT.push(lad.r); rungs.push(lad.n);
    }
    var fit = [];
    for (k = 0; k < K; k++) fit.push(tunerArc(V0[k], nextV(k), segs[k], r0[k], [segs[k].cx, segs[k].cy]));
    if (!(strength > 0) || K < 2) return { fit: fit, tuned: fit, rungs: rungs, rT: rT };
    // The tuned form is a chain of circles that touch. Each keeps its snapped radius; the centers settle where neighbors are tangent and the arc still follows the traced outline.
    var Rk = rT.slice(), o = segs.map(function (sg) { return sg.ang > 0 ? 1 : -1; }), gid = [], G = [], g;
    var twins = function (j) { var a = (j - 1 + K) % K; return !L.cornerAt[j] && !fit[a].line && !fit[j].line && o[a] === o[j] && rungs[a] === rungs[j]; };
    for (k = 0; k < K; k++) { if (fit[k].line) { gid.push(-1); continue; } if (k > 0 && twins(k)) gid.push(gid[k - 1]); else { gid.push(G.length); G.push({ c: [0, 0], R: 0, n: 0, data: [] }); } }
    if (K > 1 && twins(0) && gid[0] !== gid[K - 1]) { var from = gid[0], to = gid[K - 1]; for (k = 0; k < K && gid[k] === from; k++) gid[k] = to; } // the loop closes on the same circle
    for (k = 0; k < K; k++) { if (gid[k] < 0) continue; g = G[gid[k]]; g.c[0] += fit[k].cx; g.c[1] += fit[k].cy; g.R += Rk[k]; g.n++;
      var stp = Math.max(1, Math.floor((segs[k].i1 - segs[k].i0) / 24)), q3; for (q3 = segs[k].i0; q3 <= segs[k].i1; q3 += stp) g.data.push(L.pts[q3 % n]); }
    G.forEach(function (gg) { if (gg.n) { gg.c[0] /= gg.n; gg.c[1] /= gg.n; gg.R /= gg.n; } });
    var C = gid.map(function (q) { return q < 0 ? null : G[q].c; }), R = gid.map(function (q) { return q < 0 ? 0 : G[q].R; }), side = fit.map(function () { return 0; });
    var sdist = function (c, ln) { return (c[0] - ln.P[0]) * ln.ty - (c[1] - ln.P[1]) * ln.tx; }; // which side of a line a center sits, and how far
    for (k = 0; k < K; k++) { var pa = fit[(k - 1 + K) % K], pb = fit[k]; if (pa.line !== pb.line) side[k] = sdist(pa.line ? C[k] : C[(k - 1 + K) % K], pa.line ? pa : pb) >= 0 ? 1 : -1; }
    var touch = function () { // pull every smooth joint to tangent
      for (var j = 0; j < K; j++) {
        var a = (j - 1 + K) % K;
        if (L.cornerAt[j] || (fit[a].line && fit[j].line) || (gid[a] >= 0 && gid[a] === gid[j])) continue;
        if (fit[a].line || fit[j].line) { var ci = fit[a].line ? j : a, ln = fit[a].line ? fit[a] : fit[j], e = side[j] * R[ci] - sdist(C[ci], ln); C[ci][0] += e * ln.ty; C[ci][1] -= e * ln.tx; continue; }
        var dx = C[j][0] - C[a][0], dy = C[j][1] - C[a][1], dl = Math.sqrt(dx * dx + dy * dy);
        if (dl < 1e-9) continue;
        var e2 = (dl - (o[a] === o[j] ? Math.abs(R[a] - R[j]) : R[a] + R[j])) / 2;
        C[a][0] += dx / dl * e2; C[a][1] += dy / dl * e2; C[j][0] -= dx / dl * e2; C[j][1] -= dy / dl * e2;
      }
    };
    var it, pass;
    for (it = 0; it < 240; it++) {
      var al = 1 - it / 240;
      G.forEach(function (gg) { // lean each circle toward the outline it stands for
        var sx = 0, sy = 0, dd = gg.data, q;
        for (q = 0; q < dd.length; q++) { var ex = dd[q][0] - gg.c[0], ey = dd[q][1] - gg.c[1], el = Math.sqrt(ex * ex + ey * ey) || 1, t = el - gg.R; sx += t * ex / el; sy += t * ey / el; }
        if (dd.length) { gg.c[0] += al * sx / dd.length; gg.c[1] += al * sy / dd.length; }
      });
      for (pass = 0; pass < 4; pass++) touch();
    }
    for (pass = 0; pass < 60; pass++) touch();
    var gap = function () { return 0; };
    var onto = function (v, q) { var dx = v[0] - C[q][0], dy = v[1] - C[q][1], dl = Math.sqrt(dx * dx + dy * dy) || 1; return [C[q][0] + dx / dl * R[q], C[q][1] + dy / dl * R[q]]; };
    var foot = function (v, ln) { var t = (v[0] - ln.P[0]) * ln.tx + (v[1] - ln.P[1]) * ln.ty; return [ln.P[0] + ln.tx * t, ln.P[1] + ln.ty * t]; };
    var near = function (list, v) { var best = null, bd = Infinity; list.forEach(function (q) { var dq = (q[0] - v[0]) * (q[0] - v[0]) + (q[1] - v[1]) * (q[1] - v[1]); if (dq < bd) { bd = dq; best = q; } }); return best; };
    var J = [];
    for (k = 0; k < K; k++) {
      if (open && k === 0) { J.push(fit[0].line ? V0[0].slice() : onto(V0[0], 0)); continue; } // a free end stays where the line began
      var a = (k - 1 + K) % K, la = fit[a].line, lb = fit[k].line, v0 = V0[k], pt2 = null;
      if (la && lb) { // two lines: where they cross, or where they already met if they run alongside
        var den = fit[a].tx * fit[k].ty - fit[a].ty * fit[k].tx;
        if (Math.abs(den) > 0.05) { var tt = ((fit[k].P[0] - fit[a].P[0]) * fit[k].ty - (fit[k].P[1] - fit[a].P[1]) * fit[k].tx) / den; pt2 = [fit[a].P[0] + fit[a].tx * tt, fit[a].P[1] + fit[a].ty * tt]; }
        else pt2 = v0;
      } else if (la || lb) {
        var ci = la ? k : a, ln = la ? fit[a] : fit[k], f = foot(C[ci], ln);
        if (!L.cornerAt[k]) pt2 = f; // tangent: the foot of the center on the line
        else { var off2 = Math.sqrt((f[0] - C[ci][0]) * (f[0] - C[ci][0]) + (f[1] - C[ci][1]) * (f[1] - C[ci][1])), hh = R[ci] * R[ci] - off2 * off2;
          pt2 = hh > 0 ? near([[f[0] + ln.tx * Math.sqrt(hh), f[1] + ln.ty * Math.sqrt(hh)], [f[0] - ln.tx * Math.sqrt(hh), f[1] - ln.ty * Math.sqrt(hh)]], v0) : f; }
      } else {
        var dx = C[k][0] - C[a][0], dy = C[k][1] - C[a][1], dl = Math.sqrt(dx * dx + dy * dy);
        if (L.cornerAt[k]) { // a corner sits where the two circles cross
          var a1 = dl > 1e-6 ? (R[a] * R[a] - R[k] * R[k] + dl * dl) / (2 * dl) : 0, h2 = R[a] * R[a] - a1 * a1;
          if (dl > 1e-6 && h2 > 0) { var mx = C[a][0] + dx / dl * a1, my = C[a][1] + dy / dl * a1, hq = Math.sqrt(h2); pt2 = near([[mx - dy / dl * hq, my + dx / dl * hq], [mx + dy / dl * hq, my - dx / dl * hq]], v0); }
          else { var q1 = onto(v0, a), q2 = onto(v0, k); pt2 = [(q1[0] + q2[0]) / 2, (q1[1] + q2[1]) / 2]; }
        } else if (o[a] === o[k] && Math.abs(R[a] - R[k]) < 0.2 * Math.min(R[a], R[k])) { var w1 = onto(v0, a), w2 = onto(v0, k); pt2 = [(w1[0] + w2[0]) / 2, (w1[1] + w2[1]) / 2]; } // near twins: the touching point is ill defined, and they all but coincide here anyway
        else if (dl < 1e-6) pt2 = onto(v0, a);
        else { // tangent: the touching point lies on the line through both centers
          var ux = dx / dl, uy = dy / dl, same = o[a] === o[k], sa = same && R[a] < R[k] ? -1 : 1, sb = same ? sa : -1;
          var ja = [C[a][0] + sa * R[a] * ux, C[a][1] + sa * R[a] * uy], jb = [C[k][0] + sb * R[k] * ux, C[k][1] + sb * R[k] * uy];
          pt2 = [(ja[0] + jb[0]) / 2, (ja[1] + jb[1]) / 2];
        }
      }
      J.push(pt2);
    }
    var tuned = [];
    var Jend = open ? (fit[K - 1].line ? Vend : onto(Vend, K - 1)) : null, mixP = function (a2, b2) { return [a2[0] + (b2[0] - a2[0]) * strength, a2[1] + (b2[1] - a2[1]) * strength]; };
    for (k = 0; k < K; k++) {
      var Jq = open && k === K - 1 ? Jend : J[(k + 1) % K];
      if (strength >= 1) { tuned.push(tunerArc(J[k], Jq, segs[k], R[k], C[k])); continue; }
      tuned.push(tunerArc(mixP(fit[k].P, J[k]), mixP(fit[k].Q, Jq), segs[k], fit[k].line ? 0 : r0[k] + (R[k] - r0[k]) * strength, fit[k].line ? null : mixP([fit[k].cx, fit[k].cy], C[k])));
    }
    return { fit: fit, tuned: tuned, rungs: rungs, rT: rT, dbg: { C: C, R: R, J: J, G: G.length } };
  }
  function tunerStats(L, arcs) { // how far the pieces sit from the traced outline, and the sharpest joint that is not a corner
    var n = L.pts.length, K = arcs.length, dev = 0, join = 0, k, q;
    for (k = 0; k < K; k++) {
      var a = arcs[k], s = L.segs[k];
      for (q = s.i0; q <= s.i1; q++) {
        var p = L.pts[q % n], dd = a.line ? Math.abs((p[0] - a.P[0]) * a.ty - (p[1] - a.P[1]) * a.tx) : Math.abs(Math.sqrt((p[0] - a.cx) * (p[0] - a.cx) + (p[1] - a.cy) * (p[1] - a.cy)) - a.r);
        if (dd > dev) dev = dd;
      }
      if (!L.cornerAt[k]) join = Math.max(join, Math.abs(tunerBreak(arcs[(k - 1 + K) % K], a)) * 180 / Math.PI);
    }
    return { dev: dev, join: join };
  }

  // ---------- tuner, bezier mode: the same pieces and joints as cubic curves, then curvature made equal across every smooth joint ----------
  // Method: Grey Harmony (mekkablue) after Simon Cozens' algorithm, in the form that needs no intersection: t = 1 / (1 + sqrt(hL / hR)).
  function tunerBezier(arcs, cornerAt) {
    var segs = [], smooth = [], K = arcs.length, k, q, err = 0;
    for (k = 0; k < K; k++) {
      var a = arcs[k];
      if (a.line) {
        segs.push({ p0: a.P.slice(), c1: [a.P[0] + (a.Q[0] - a.P[0]) / 3, a.P[1] + (a.Q[1] - a.P[1]) / 3], c2: [a.P[0] + (a.Q[0] - a.P[0]) * 2 / 3, a.P[1] + (a.Q[1] - a.P[1]) * 2 / 3], p3: a.Q.slice(), line: true });
        smooth.push(false); continue;
      }
      var n = Math.max(1, Math.ceil(Math.abs(a.sw) / (Math.PI / 4) - 1e-9)), th = a.sw / n, h = 4 / 3 * Math.tan(th / 4) * a.r; // handles of (4/3) tan(angle/4) r; no cubic turns more than 45 degrees, so it sits on its circle to a few millionths of r
      for (q = 0; q < n; q++) {
        var t0 = a.a0 + th * q, t1 = t0 + th, c0 = Math.cos(t0), s0 = Math.sin(t0), c1 = Math.cos(t1), s1 = Math.sin(t1);
        var p0 = [a.cx + a.r * c0, a.cy + a.r * s0], p3 = [a.cx + a.r * c1, a.cy + a.r * s1];
        var sgn = { p0: p0, c1: [p0[0] - h * s0, p0[1] + h * c0], c2: [p3[0] + h * s1, p3[1] - h * c1], p3: p3, line: false };
        for (var e = 1; e < 20; e++) { var w = cubicAt(sgn, e / 20), dv = Math.abs(Math.sqrt((w[0] - a.cx) * (w[0] - a.cx) + (w[1] - a.cy) * (w[1] - a.cy)) - a.r); if (dv > err) err = dv; }
        segs.push(sgn);
        smooth.push(q > 0 ? true : !cornerAt[k] && !arcs[(k - 1 + K) % K].line);
      }
    }
    for (k = 0; k < segs.length; k++) { // one point per joint: a piece starts exactly where the last one ended
      var pv = segs[(k - 1 + segs.length) % segs.length], sg = segs[k], dx = pv.p3[0] - sg.p0[0], dy = pv.p3[1] - sg.p0[1];
      sg.p0 = pv.p3; if (!sg.line) { sg.c1[0] += dx; sg.c1[1] += dy; }
    }
    return { segs: segs, smooth: smooth, err: err };
  }
  function cubicAt(s, t) { var u = 1 - t, a = u * u * u, b = 3 * u * u * t, c = 3 * u * t * t, d = t * t * t; return [a * s.p0[0] + b * s.c1[0] + c * s.c2[0] + d * s.p3[0], a * s.p0[1] + b * s.c1[1] + c * s.c2[1] + d * s.p3[1]]; }
  function cubicCurv(s, t) { // signed curvature and unit tangent at t
    var u = 1 - t, x1 = 3 * (u * u * (s.c1[0] - s.p0[0]) + 2 * u * t * (s.c2[0] - s.c1[0]) + t * t * (s.p3[0] - s.c2[0])), y1 = 3 * (u * u * (s.c1[1] - s.p0[1]) + 2 * u * t * (s.c2[1] - s.c1[1]) + t * t * (s.p3[1] - s.c2[1]));
    var x2 = 6 * (u * (s.c2[0] - 2 * s.c1[0] + s.p0[0]) + t * (s.p3[0] - 2 * s.c2[0] + s.c1[0])), y2 = 6 * (u * (s.c2[1] - 2 * s.c1[1] + s.p0[1]) + t * (s.p3[1] - 2 * s.c2[1] + s.c1[1])), sp = Math.sqrt(x1 * x1 + y1 * y1) || 1e-9;
    return { k: (x1 * y2 - y1 * x2) / (sp * sp * sp), tx: x1 / sp, ty: y1 / sp };
  }
  function tunerHarmonize(B, limit, blend) {
    var S = B.segs, n = S.length, frozen = new Uint8Array(n), state = new Uint8Array(n), k, i; // state: 1 harmonized, 2 left alone, 3 refused
    var orig = S.map(function (s) { return { c1: s.c1.slice(), c2: s.c2.slice() }; });
    var ends = function (j) {
      var A = S[(j - 1 + n) % n], C = S[j], O = C.p0, P = A.c2, N = C.c1, ux = N[0] - P[0], uy = N[1] - P[1], ul = Math.sqrt(ux * ux + uy * uy);
      if (A.line || C.line || ul < 1e-9) return null;
      ux /= ul; uy /= ul;
      var hL = (A.c1[0] - O[0]) * uy - (A.c1[1] - O[1]) * ux, hR = (C.c2[0] - O[0]) * uy - (C.c2[1] - O[1]) * ux;
      var a = Math.sqrt((O[0] - P[0]) * (O[0] - P[0]) + (O[1] - P[1]) * (O[1] - P[1])), b = Math.sqrt((N[0] - O[0]) * (N[0] - O[0]) + (N[1] - O[1]) * (N[1] - O[1]));
      if (hL * hR <= 0 || Math.abs(hL) < 1e-6 || Math.abs(hR) < 1e-6 || a < 1e-6 || b < 1e-6) return null; // an inflection, or one side straight: equal curvature cannot be reached here
      return { P: P, N: N, O: O, hL: hL, hR: hR, kL: Math.abs(hL) / (a * a), kR: Math.abs(hR) / (b * b) };
    };
    for (k = 0; k < n; k++) { // decided once, on the form as it comes in: what is left alone
      if (!B.smooth[k]) continue;
      var e0 = ends(k);
      if (!e0 || Math.max(e0.kL, e0.kR) / Math.min(e0.kL, e0.kR) > 4) { frozen[k] = 1; state[k] = 2; } // a change in curvature this abrupt is taken as meant
    }
    var pass = function () {
      var worst = 0;
      for (var j = 0; j < n; j++) {
        if (!B.smooth[j] || frozen[j]) continue;
        var e = ends(j); if (!e) continue;
        var t = 1 / (1 + Math.sqrt(e.hL / e.hR)), dx = e.O[0] - (e.N[0] + t * (e.P[0] - e.N[0])), dy = e.O[1] - (e.N[1] + t * (e.P[1] - e.N[1]));
        e.P[0] += dx; e.P[1] += dy; e.N[0] += dx; e.N[1] += dy; state[j] = 1;
        var mv = Math.sqrt(dx * dx + dy * dy); if (mv > worst) worst = mv;
      }
      return worst;
    };
    var settle = function () { for (var it = 0; it < 400; it++) if (pass() < 0.002) break; };
    var drift = function (j) { var o = { p0: S[j].p0, c1: orig[j].c1, c2: orig[j].c2, p3: S[j].p3 }, w = 0; for (var q = 1; q < 20; q++) { var u = cubicAt(o, q / 20), v = cubicAt(S[j], q / 20), dd = Math.sqrt((u[0] - v[0]) * (u[0] - v[0]) + (u[1] - v[1]) * (u[1] - v[1])); if (dd > w) w = dd; } return w; };
    var put = function (j) { // a joint goes back to how it came in, and stays there
      if (!B.smooth[j] || state[j] === 2) return;
      var A = S[(j - 1 + n) % n]; A.c2 = orig[(j - 1 + n) % n].c2.slice(); S[j].c1 = orig[j].c1.slice(); frozen[j] = 1; state[j] = 3;
    };
    settle();
    for (var round = 0; round < 12; round++) {
      var bad = []; for (k = 0; k < n; k++) if (!S[k].line && drift(k) > limit) bad.push(k);
      if (!bad.length) break;
      bad.forEach(function (j) { put(j); put((j + 1) % n); });
      for (k = 0; k < n; k++) if (!frozen[k] && B.smooth[k]) { S[(k - 1 + n) % n].c2 = orig[(k - 1 + n) % n].c2.slice(); S[k].c1 = orig[k].c1.slice(); } // the rest start again from the form as it came in
      settle();
    }
    var res = { harmonized: 0, left: 0, refused: 0, mismatch: 0, drift: 0, second: 0, state: state };
    for (k = 0; k < n; k++) {
      if (state[k] === 1) { res.harmonized++; var e1 = ends(k); if (e1) res.mismatch = Math.max(res.mismatch, Math.abs(e1.kL - e1.kR) / Math.max(e1.kL, e1.kR)); }
      else if (state[k] === 2) res.left++; else if (state[k] === 3) res.refused++;
      if (!S[k].line) res.drift = Math.max(res.drift, drift(k));
    }
    res.second = pass(); // run once more: nothing should move
    if (blend < 1) for (k = 0; k < n; k++) { for (i = 0; i < 2; i++) { S[k].c1[i] = orig[k].c1[i] + (S[k].c1[i] - orig[k].c1[i]) * blend; S[k].c2[i] = orig[k].c2[i] + (S[k].c2[i] - orig[k].c2[i]) * blend; } } // the master slider: part of the way from the curves as they came in
    return res;
  }
  // Curvature along a run of pieces, as samples a comb can be drawn from. Works on arcs and lines, or on cubic segments.
  function tunerSamples(pieces, cubic) {
    var out = [], k, q, N = 40;
    for (k = 0; k < pieces.length; k++) {
      var pc = pieces[k], row = [];
      for (q = 0; q <= N; q++) {
        var t = q / N;
        if (cubic) { var cv = pc.line ? { k: 0, tx: 0, ty: 0 } : cubicCurv(pc, t), pt = pc.line ? [pc.p0[0] + (pc.p3[0] - pc.p0[0]) * t, pc.p0[1] + (pc.p3[1] - pc.p0[1]) * t] : cubicAt(pc, t); row.push({ x: pt[0], y: pt[1], k: cv.k, nx: cv.ty, ny: -cv.tx }); }
        else if (pc.line) row.push({ x: pc.P[0] + (pc.Q[0] - pc.P[0]) * t, y: pc.P[1] + (pc.Q[1] - pc.P[1]) * t, k: 0, nx: 0, ny: 0 });
        else { var an = pc.a0 + pc.sw * t, g = pc.sw >= 0 ? 1 : -1; row.push({ x: pc.cx + pc.r * Math.cos(an), y: pc.cy + pc.r * Math.sin(an), k: g / pc.r, nx: g * Math.cos(an), ny: g * Math.sin(an) }); }
      }
      out.push(row);
    }
    return out;
  }
  // ---------- grids: guides a form may sit on ----------
  var GRIDS = { square: [0, 90], diagonal: [45, 135], isometric: [30, 90, 150], hexagonal: [30, 90, 150] };
  function grid(kind, step, turn) { // lines `step` apart, centered on the board, out to its corners
    var dirs = GRIDS[kind], d = '', R = 760, i, j;
    if (!dirs || !(step > 2)) return '';
    if (kind === 'hexagonal') { // cells whose corners sit on the isometric grid's crossings
      var s = step / Math.sin(Math.PI / 3) , tr = (turn || 0) * Math.PI / 180, ct = Math.cos(tr), st = Math.sin(tr), w = s * Math.sqrt(3), rows = Math.ceil(R / (1.5 * s)) + 1, cols = Math.ceil(R / w) + 1;
      var P = function (x, y) { return r2(x * ct - y * st) + ' ' + r2(x * st + y * ct); };
      for (j = -rows; j <= rows; j++) for (i = -cols; i <= cols; i++) {
        var cx = i * w + (j & 1 ? w / 2 : 0), cy = j * 1.5 * s;
        d += 'M' + P(cx - w / 2, cy - s / 2) + 'L' + P(cx, cy - s) + 'L' + P(cx + w / 2, cy - s / 2) + 'L' + P(cx + w / 2, cy + s / 2); // three sides per cell: every edge is drawn once
      }
      return d;
    }
    dirs.forEach(function (deg) {
      var a = (deg + (turn || 0)) * Math.PI / 180, cx = Math.cos(a), sy = Math.sin(a), n = Math.ceil(R / step);
      for (i = -n; i <= n; i++) { var ox = -sy * i * step, oy = cx * i * step; d += 'M' + r2(ox - cx * R) + ' ' + r2(oy - sy * R) + 'L' + r2(ox + cx * R) + ' ' + r2(oy + sy * R); }
    });
    return d;
  }
  function gridScore(edges, corners, kind, step, size, turn) { // how much of a form sits on a grid at a given turn: its straight edges along the grid's directions, its corners on the crossings
    var dirs = GRIDS[kind], total = 0, on = 0, best = { edges: 0, turn: +turn || 0, corners: 0 }, i;
    if (!dirs) return best;
    edges.forEach(function (e) {
      total += e.len;
      for (i = 0; i < dirs.length; i++) { var df = Math.abs((((e.deg - dirs[i] - best.turn) % 180) + 270) % 180 - 90); if (df <= 2) { on += e.len; break; } }
    });
    best.edges = total ? on / total : 0;
    if (corners.length && step > 0) { // crossings: where two of the grid's lines meet
      var hit = 0, tol = 0.01 * size;
      corners.forEach(function (c) {
        var ds = dirs.map(function (deg) { var a = (deg + best.turn) * Math.PI / 180, off = -Math.sin(a) * c[0] + Math.cos(a) * c[1]; return Math.abs(off - Math.round(off / step) * step); }).sort(function (a, b) { return a - b; });
        if (ds[0] <= tol && ds[1] <= tol) hit++;
      });
      best.corners = hit / corners.length;
    }
    return best;
  }
  var TUNER_PRESETS = { // each is a full starting point, corners included
    faithful: { detail: 0.8, corners: 40, harmony: 'major scale', unit: 0, strength: 0.5, curves: 'circles', corner: 'sharp', cornerSize: -2 },
    golden: { detail: 0.5, corners: 40, harmony: 'golden', unit: 0, strength: 1, curves: 'circles', corner: 'round', cornerSize: -2 },
    fifth: { detail: 0.5, corners: 40, harmony: 'fifth 2:3', unit: 0, strength: 1, curves: 'circles', corner: 'round', cornerSize: -3 },
    bold: { detail: 0.15, corners: 50, harmony: 'octave 1:2', unit: 0, strength: 1, curves: 'circles', corner: 'round', cornerSize: -1 },
    smooth: { detail: 0.5, corners: 40, harmony: 'major scale', unit: 0, strength: 0.5, curves: 'bezier', harmonize: true, drift: 0.5, corner: 'round', cornerSize: -4 }
  };

  // ---------- tuner, strokes: a mark made of lines is read as centerlines with a weight, not as outlines ----------
  function tunerEDT(m, R) { // for every ink pixel, the squared distance to the nearest ground pixel (Felzenszwalb and Huttenlocher)
    var INF = 1e20, f = new Float64Array(R), dd = new Float64Array(R), v = new Int32Array(R), z = new Float64Array(R + 1), out = new Float32Array(R * R), x, y;
    var pass = function () {
      var k = 0, q, s; v[0] = 0; z[0] = -INF; z[1] = INF;
      for (q = 1; q < R; q++) {
        s = ((f[q] + q * q) - (f[v[k]] + v[k] * v[k])) / (2 * q - 2 * v[k]);
        while (s <= z[k]) { k--; s = ((f[q] + q * q) - (f[v[k]] + v[k] * v[k])) / (2 * q - 2 * v[k]); }
        k++; v[k] = q; z[k] = s; z[k + 1] = INF;
      }
      for (q = 0, k = 0; q < R; q++) { while (z[k + 1] < q) k++; dd[q] = (q - v[k]) * (q - v[k]) + f[v[k]]; }
    };
    for (x = 0; x < R; x++) { for (y = 0; y < R; y++) f[y] = m[y * R + x] ? INF : 0; pass(); for (y = 0; y < R; y++) out[y * R + x] = dd[y]; }
    for (y = 0; y < R; y++) { for (x = 0; x < R; x++) f[x] = out[y * R + x]; pass(); for (x = 0; x < R; x++) out[y * R + x] = dd[x]; }
    return out;
  }
  function tunerThin(m, R) { // Zhang and Suen thinning: ink is peeled from both sides until one pixel is left along the middle
    var sk = new Uint8Array(m), list = [], i, changed = true, pass, q;
    for (i = 0; i < R * R; i++) if (sk[i]) list.push(i);
    while (changed) {
      changed = false;
      for (pass = 0; pass < 2; pass++) {
        var del = [], keep = [];
        for (q = 0; q < list.length; q++) {
          i = list[q];
          var p2 = sk[i - R], p3 = sk[i - R + 1], p4 = sk[i + 1], p5 = sk[i + R + 1], p6 = sk[i + R], p7 = sk[i + R - 1], p8 = sk[i - 1], p9 = sk[i - R - 1], B = p2 + p3 + p4 + p5 + p6 + p7 + p8 + p9;
          if (B === 8) { keep.push(i); continue; }
          if (B < 2 || B > 6) { keep.push(i); continue; }
          var A = (!p2 && p3 ? 1 : 0) + (!p3 && p4 ? 1 : 0) + (!p4 && p5 ? 1 : 0) + (!p5 && p6 ? 1 : 0) + (!p6 && p7 ? 1 : 0) + (!p7 && p8 ? 1 : 0) + (!p8 && p9 ? 1 : 0) + (!p9 && p2 ? 1 : 0);
          if (A === 1 && (pass === 0 ? p2 * p4 * p6 === 0 && p4 * p6 * p8 === 0 : p2 * p4 * p8 === 0 && p2 * p6 * p8 === 0)) del.push(i); else keep.push(i);
        }
        for (q = 0; q < del.length; q++) sk[del[q]] = 0;
        if (del.length) changed = true;
        list = keep;
      }
    }
    return { sk: sk, list: list };
  }
  function tunerStrokes(m, R) { // every line of the mark as a run of points along its middle, each with the line's width there
    var sc = R / TN, d2 = tunerEDT(m, R), th = tunerThin(m, R), sk = th.sk, N8 = [-R, -R + 1, 1, R + 1, R, R - 1, -1, -R - 1], order = [0, 2, 4, 6, 1, 3, 5, 7], cn = new Uint8Array(R * R), seen = new Uint8Array(R * R), paths = [], k;
    th.list.forEach(function (i) { var c = 0; for (k = 0; k < 8; k++) if (!sk[i + N8[k]] && sk[i + N8[(k + 1) % 8]]) c++; cn[i] = c; }); // 1 at a line's end, 2 along it, 3 or more where lines meet
    var walk = function (start, first) {
      var path = [start], cur = first, prev = start;
      if (cn[start] < 3) seen[start] = 1;
      for (var guard = 0; guard < 400000; guard++) {
        path.push(cur);
        if (cn[cur] >= 3) break;
        seen[cur] = 1;
        var nxt = -1, c;
        for (k = 0; k < 8; k++) { c = cur + N8[order[k]]; if (sk[c] && c !== prev && !seen[c]) { nxt = c; break; } }
        if (nxt < 0) break;
        prev = cur; cur = nxt;
      }
      return path;
    };
    var from = function (i) { for (var q = 0; q < 8; q++) { var c = i + N8[order[q]]; if (sk[c] && !seen[c] && cn[c] < 3) paths.push(walk(i, c)); } };
    th.list.forEach(function (i) { if (cn[i] === 1 && !seen[i]) { var c0 = -1; for (k = 0; k < 8; k++) if (sk[i + N8[order[k]]]) { c0 = i + N8[order[k]]; break; } if (c0 >= 0) paths.push(walk(i, c0)); else { seen[i] = 1; paths.push([i]); } } });
    th.list.forEach(function (i) { if (cn[i] >= 3) from(i); });
    th.list.forEach(function (i) { if (cn[i] === 0 && !seen[i]) { seen[i] = 1; paths.push([i]); } });
    th.list.forEach(function (i) { if (cn[i] === 2 && !seen[i]) { var c0 = -1; for (k = 0; k < 8; k++) if (sk[i + N8[order[k]]]) { c0 = i + N8[order[k]]; break; } if (c0 >= 0) { var pl = walk(i, c0); pl.closed = true; paths.push(pl); } } });
    var out = [], length = 0, inkAt = function (x, y) { x = Math.round(x * sc - 0.5); y = Math.round(y * sc - 0.5); return x >= 0 && y >= 0 && x < R && y < R && m[y * R + x] === 1; };
    paths.forEach(function (pl) {
      var n = pl.length, raw = pl.map(function (i) { var x = i % R; return [(x + 0.5) / sc, ((i - x) / R + 0.5) / sc, 2 * Math.sqrt(d2[i]) / sc]; }), i, j;
      var endA = cn[pl[0]] === 1 || n === 1, endB = cn[pl[n - 1]] === 1 || n === 1, wm = 0;
      raw.forEach(function (q) { wm += q[2]; }); wm /= n;
      if (n < 4) { if (endA && endB && !pl.closed) out.push({ dot: true, pts: [[raw[0][0], raw[0][1]]], w: [wm], segs: [], cornerAt: [] }); return; } // a dot: nothing left of it but its middle
      var hw = Math.max(2, Math.round(2 * sc)), sm = [];
      for (i = 0; i < n; i++) { var sx = 0, sy = 0, sw = 0, ws = 0; for (j = -hw; j <= hw; j++) { var q = pl.closed ? raw[(i + j + n) % n] : raw[Math.max(0, Math.min(n - 1, i + j))], wq = hw + 1 - Math.abs(j); sx += q[0] * wq; sy += q[1] * wq; sw += q[2] * wq; ws += wq; } sm.push([sx / ws, sy / ws, sw / ws]); }
      var cum = [0]; for (i = 1; i < n; i++) cum.push(cum[i - 1] + Math.sqrt((sm[i][0] - sm[i - 1][0]) * (sm[i][0] - sm[i - 1][0]) + (sm[i][1] - sm[i - 1][1]) * (sm[i][1] - sm[i - 1][1])));
      var len = cum[n - 1];
      if (!pl.closed && (endA || endB) && !(endA && endB) && len < Math.max(8, 1.5 * wm)) return; // a short spur off a junction is the thinning's own, not a line
      var cnt = Math.max(4, Math.round(len / 2.5)), pts = [], w = [], seg = 0;
      for (i = 0; i <= cnt; i++) { var want = len * i / cnt; while (seg < n - 2 && cum[seg + 1] < want) seg++; var t = (want - cum[seg]) / Math.max(1e-9, cum[seg + 1] - cum[seg]), a = sm[seg], b = sm[seg + 1]; pts.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); w.push(a[2] + (b[2] - a[2]) * t); }
      if (pl.closed) { pts.pop(); w.pop(); }
      var cap = function (atStart) { // a real end. The middle line is unsure of itself within half a width of an end, so the end is judged from a point that far back:
        // how far the ink runs on from there, and whether it is square at its end (ink fills the corners) or round
        var mm = pts.length, med = w.slice().sort(function (a3, b3) { return a3 - b3; })[Math.floor(mm / 2)] / 2, ix = function (q3) { return atStart ? q3 : mm - 1 - q3; }, i3 = 0, acc = 0;
        while (i3 < Math.floor(mm / 3) && acc < 1.2 * med) { i3++; var pa = pts[ix(i3)], pb = pts[ix(i3 - 1)]; acc += Math.sqrt((pa[0] - pb[0]) * (pa[0] - pb[0]) + (pa[1] - pb[1]) * (pa[1] - pb[1])); }
        var e = pts[ix(i3)], o = pts[ix(Math.min(mm - 1, i3 + 3))], tx = e[0] - o[0], ty = e[1] - o[1], tl = Math.sqrt(tx * tx + ty * ty) || 1, hwid = w[ix(i3)] / 2, run = 0;
        tx /= tl; ty /= tl;
        while (run < 4 * hwid + 12 && inkAt(e[0] + tx * (run + 0.5), e[1] + ty * (run + 0.5))) run += 0.5;
        var square = inkAt(e[0] + tx * run * 0.9 - ty * hwid * 0.8, e[1] + ty * run * 0.9 + tx * hwid * 0.8) && inkAt(e[0] + tx * run * 0.9 + ty * hwid * 0.8, e[1] + ty * run * 0.9 - tx * hwid * 0.8);
        return { kind: square ? 'butt' : 'round', ext: run, cut: i3 };
      };
      var cA = pl.closed ? null : endA ? cap(true) : { kind: 'joint', ext: 0, cut: 0 }, cB = pl.closed ? null : endB ? cap(false) : { kind: 'joint', ext: 0, cut: 0 };
      if (cA && cA.cut + cB.cut < pts.length - 4) { pts = pts.slice(cA.cut, pts.length - cB.cut); w = w.slice(cA.cut, w.length - cB.cut); }
      else if (cA) { cA.ext = Math.max(0, cA.ext - 1.2 * w[0] / 2); cB.ext = Math.max(0, cB.ext - 1.2 * w[w.length - 1] / 2); } // too short to cut back: keep the whole line
      length += len;
      out.push({ stroke: true, open: !pl.closed, pts: pts, w: w, capA: cA ? cA.kind : '', capB: cB ? cB.kind : '', extA: cA ? cA.ext : 0, extB: cB ? cB.ext : 0, len: len });
    });
    return { list: out, length: length };
  }
  // A tuned centerline given its weight back: the outline of the stroke, with its ends.
  function strokeOutline(arcs, L, scale, ends, X, Y, S) {
    var pts = [], k, q, total = 0;
    for (k = 0; k < arcs.length; k++) {
      var pc = arcs[k], N = pc.line ? 1 : Math.max(2, Math.ceil(Math.abs(pc.sw) * pc.r / 2.5));
      for (q = k ? 1 : 0; q <= N; q++) {
        var t = q / N;
        if (pc.line) pts.push([pc.P[0] + (pc.Q[0] - pc.P[0]) * t, pc.P[1] + (pc.Q[1] - pc.P[1]) * t, pc.tx, pc.ty, 1]);
        else { var an = pc.a0 + pc.sw * t, g = pc.sw >= 0 ? 1 : -1; pts.push([pc.cx + pc.r * Math.cos(an), pc.cy + pc.r * Math.sin(an), -g * Math.sin(an), g * Math.cos(an), 1]); }
      }
      if (k < arcs.length - 1 || !L.open) { // where this piece hands over to the next: the two sides meet at a miter, capped at four half-widths
        var nx = arcs[(k + 1) % arcs.length], e5 = pts[pts.length - 1], ox = nx.line ? nx.tx : nx.sx, oy = nx.line ? nx.ty : nx.sy, mx = e5[2] + ox, my = e5[3] + oy, ml = Math.sqrt(mx * mx + my * my);
        if (ml > 0.5) { var ch = ml / 2; e5[2] = mx / ml; e5[3] = my / ml; e5[4] = Math.min(4, 1 / Math.max(0.05, ch)); }
      }
    }
    var n = pts.length; if (n < 2) return '';
    var cum = [0]; for (k = 1; k < n; k++) cum.push(cum[k - 1] + Math.sqrt((pts[k][0] - pts[k - 1][0]) * (pts[k][0] - pts[k - 1][0]) + (pts[k][1] - pts[k - 1][1]) * (pts[k][1] - pts[k - 1][1])));
    total = cum[n - 1] || 1;
    var wAt = function (f) { var x = f * (L.w.length - 1), i0 = Math.floor(x), i1 = Math.min(L.w.length - 1, i0 + 1); return (L.w[i0] + (L.w[i1] - L.w[i0]) * (x - i0)) * scale; };
    var left = [], right = [], P = function (x, y) { return X(x) + ' ' + Y(y); };
    for (k = 0; k < n; k++) { var hw = wAt(cum[k] / total) / 2 * pts[k][4]; left.push(P(pts[k][0] - pts[k][3] * hw, pts[k][1] + pts[k][2] * hw)); right.push(P(pts[k][0] + pts[k][3] * hw, pts[k][1] - pts[k][2] * hw)); }
    if (!L.open) return 'M' + left.join('L') + 'ZM' + right.reverse().join('L') + 'Z';
    var capPts = function (atStart) { // the points that close one end, walking from one side of the stroke round to the other
      var e = atStart ? pts[0] : pts[n - 1], kind = atStart ? L.capA : L.capB, ext = (atStart ? L.extA : L.extB) || 0, hw = wAt(atStart ? 0 : 1) / 2, dir = atStart ? -1 : 1, tx = e[2] * dir, ty = e[3] * dir, out = [], steps = 10, s;
      if (kind !== 'joint' && ends !== 'auto') kind = ends;
      if (kind === 'butt') { // square: the end is put back where the ink stopped
        out.push([e[0] + tx * ext - ty * hw, e[1] + ty * ext + tx * hw], [e[0] + tx * ext + ty * hw, e[1] + ty * ext - tx * hw]);
      } else {
        var back = kind === 'joint' ? 0 : Math.max(0, ext - hw), cx = e[0] + tx * back, cy = e[1] + ty * back; // round: a half circle whose tip is where the ink stopped
        for (s = 0; s <= steps; s++) { var an = Math.PI * s / steps, c = Math.cos(an), sn = Math.sin(an); out.push([cx + (-ty * c + tx * sn) * hw, cy + (tx * c + ty * sn) * hw]); }
      }
      return out.map(function (q2) { return P(q2[0], q2[1]); });
    };
    return 'M' + left.join('L') + 'L' + capPts(false).join('L') + 'L' + right.reverse().join('L') + 'L' + capPts(true).join('L') + 'Z';
  }
  // A corner eased by an arc that touches both pieces. The arc's radius is a step of the ladder; a corner too tight for it is left sharp.
  function tunerFillet(arcs, cornerAt, rc) {
    var K = arcs.length, plan = [], made = 0, skipped = 0, k;
    var tanEnd = function (a) { return a.line ? [a.tx, a.ty] : [a.ex, a.ey]; }, tanStart = function (a) { return a.line ? [a.tx, a.ty] : [a.sx, a.sy]; };
    var lenOf = function (a) { return a.line ? a.d : Math.abs(a.sw) * a.r; };
    for (k = 0; k < K; k++) {
      plan.push(null);
      if (!cornerAt[k] || !(rc > 0.05)) continue;
      var a = arcs[(k - 1 + K) % K], b = arcs[k], V = b.P, ta = tanEnd(a), tb = tanStart(b), turn = ta[0] * tb[1] - ta[1] * tb[0], dot = ta[0] * tb[0] + ta[1] * tb[1];
      if (Math.abs(turn) < 0.08) { skipped++; continue; }
      var sg = turn > 0 ? 1 : -1, off = function (pc, t) { // the piece moved rc toward the inside of the turn: a line shifted sideways, or a circle grown or shrunk
        var nx = -t[1] * sg, ny = t[0] * sg;
        if (pc.line) return { line: true, px: pc.P[0] + nx * rc, py: pc.P[1] + ny * rc, tx: pc.tx, ty: pc.ty };
        var away = nx * (V[0] - pc.cx) + ny * (V[1] - pc.cy) > 0; return { line: false, cx: pc.cx, cy: pc.cy, r: pc.r + (away ? rc : -rc) };
      }, oa = off(a, ta), ob = off(b, tb), cand = [];
      if (oa.line && ob.line) { var den = oa.tx * ob.ty - oa.ty * ob.tx; if (Math.abs(den) > 1e-6) { var tt = ((ob.px - oa.px) * ob.ty - (ob.py - oa.py) * ob.tx) / den; cand.push([oa.px + oa.tx * tt, oa.py + oa.ty * tt]); } }
      else if (oa.line !== ob.line) { var ln = oa.line ? oa : ob, ci = oa.line ? ob : oa; if (ci.r > 0) { var fx0 = (ci.cx - ln.px) * ln.tx + (ci.cy - ln.py) * ln.ty, qx = ln.px + ln.tx * fx0, qy = ln.py + ln.ty * fx0, dd = (qx - ci.cx) * (qx - ci.cx) + (qy - ci.cy) * (qy - ci.cy), hh = ci.r * ci.r - dd; if (hh >= 0) { var hq = Math.sqrt(hh); cand.push([qx + ln.tx * hq, qy + ln.ty * hq], [qx - ln.tx * hq, qy - ln.ty * hq]); } } }
      else if (oa.r > 0 && ob.r > 0) { var dx = ob.cx - oa.cx, dy = ob.cy - oa.cy, dl = Math.sqrt(dx * dx + dy * dy); if (dl > 1e-6) { var a1 = (oa.r * oa.r - ob.r * ob.r + dl * dl) / (2 * dl), h2 = oa.r * oa.r - a1 * a1; if (h2 >= 0) { var hq2 = Math.sqrt(h2), mx = oa.cx + dx / dl * a1, my = oa.cy + dy / dl * a1; cand.push([mx - dy / dl * hq2, my + dx / dl * hq2], [mx + dy / dl * hq2, my - dx / dl * hq2]); } } }
      if (!cand.length) { skipped++; continue; }
      cand.sort(function (q1, q2) { return (q1[0] - V[0]) * (q1[0] - V[0]) + (q1[1] - V[1]) * (q1[1] - V[1]) - (q2[0] - V[0]) * (q2[0] - V[0]) - (q2[1] - V[1]) * (q2[1] - V[1]); });
      var Fc = cand[0], touch = function (pc) { if (pc.line) { var f = (Fc[0] - pc.P[0]) * pc.tx + (Fc[1] - pc.P[1]) * pc.ty; return [pc.P[0] + pc.tx * f, pc.P[1] + pc.ty * f]; } var ex = Fc[0] - pc.cx, ey = Fc[1] - pc.cy, el = Math.sqrt(ex * ex + ey * ey) || 1; return [pc.cx + ex / el * pc.r, pc.cy + ey / el * pc.r]; };
      var Ta = touch(a), Tb = touch(b), cutA = Math.sqrt((Ta[0] - V[0]) * (Ta[0] - V[0]) + (Ta[1] - V[1]) * (Ta[1] - V[1])), cutB = Math.sqrt((Tb[0] - V[0]) * (Tb[0] - V[0]) + (Tb[1] - V[1]) * (Tb[1] - V[1]));
      if (cutA > 0.45 * lenOf(a) || cutB > 0.45 * lenOf(b)) { skipped++; continue; } // the pieces are too short to give that much away
      plan[k] = { Ta: Ta, Tb: Tb, F: Fc, ang: sg * Math.acos(Math.max(-1, Math.min(1, dot))) };
    }
    var out = [], oc = [], fillets = [];
    for (k = 0; k < K; k++) {
      var pc = arcs[k], st = plan[k], en = plan[(k + 1) % K], P = st ? st.Tb : pc.P, Q = en ? en.Ta : pc.Q;
      if (st) { var fa = tunerArc(st.Ta, st.Tb, { line: false, ang: st.ang }, rc, st.F); out.push(fa); oc.push(false); fillets.push(fa); made++; }
      out.push(pc.line ? tunerArc(P, Q, { line: true }) : tunerArc(P, Q, { line: false, ang: pc.sw }, pc.r, [pc.cx, pc.cy])); oc.push(st ? false : cornerAt[k]);
    }
    return { arcs: out, cornerAt: oc, fillets: fillets, made: made, skipped: skipped };
  }
  var TUNER_DEFAULTS = { detail: 0.5, corners: 40, harmony: 'golden', unit: 0, strength: 1, curves: 'circles', harmonize: true, drift: 0.5, corner: 'sharp', cornerSize: -2 };
  var TUNER_TUNING = ['preset', 'detail', 'corners', 'harmony', 'unit', 'strength', 'curves', 'harmonize', 'drift', 'corner', 'cornerSize', 'read', 'ends', 'effect', 'view'];
  var tunerLast = null;
  function tuner(props, img) { // whatever is asked, the board gets a form or a line saying why not
    try { var v = tunerCore(props, img); tunerLast = { v: v, img: img }; return v; }
    catch (e) {
      var msg = { x: -584, y: -330, t: 'The Tuner could not draw this combination (' + String(e && e.message || e).slice(0, 90) + '). Showing the last form that worked.' };
      if (tunerLast && tunerLast.img === img) { var keep = ext(tunerLast.v); keep.labels = tunerLast.v.labels.concat([msg]); keep.failed = true; return keep; }
      msg.t = msg.t.replace(' Showing the last form that worked.', '');
      return { d: '', orig: '', circles: '', guides: '', dots: '', labels: [msg], comb0: '', comb1: '', comb2: '', gridD: '', fillRule: 'evenodd', ink: '#111111', ground: '#f4f4f4', failed: true, stats: {} };
    }
  }
  function tunerCore(props, img) {
    var r3 = function (v) { return Math.round(v * 1000) / 1000; }, p = props || {}, isSet = function (v) { return !(v === undefined || v === null || v === ''); }, wasReset = p.reset === true || p.reset === 'true';
    if (wasReset) { var bare = {}; for (var kk in p) if (TUNER_TUNING.indexOf(kk) < 0) bare[kk] = p[kk]; p = bare; } // reset: every tuning setting is ignored while it is on
    var presetName = TUNER_PRESETS[p.preset] ? p.preset : 'custom', own = [], CHOICES = { harmony: 1, curves: 1, corner: 1 }, cleaned = ext(p);
    for (var ck in CHOICES) if (cleaned[ck] === 'preset') delete cleaned[ck]; // a choice left on "preset" is the preset's to make
    p = cleaned;
    if (presetName !== 'custom') { // a preset is a starting point. A choice he made, or a slider moved off its plain default, is his and wins
      var pv0 = TUNER_PRESETS[presetName], merged = ext(p);
      for (var pk in pv0) { if (!isSet(p[pk]) || (!CHOICES[pk] && String(p[pk]) === String(TUNER_DEFAULTS[pk]))) merged[pk] = pv0[pk]; else own.push(pk + ' ' + p[pk]); }
      p = merged;
    }
    var num = numOf(p), clamp = function (v, a, b) { return v < a ? a : v > b ? b : v; }, yes = function (k2, dflt) { return p[k2] === undefined || p[k2] === null || p[k2] === '' ? dflt : !(p[k2] === false || p[k2] === 'false'); };
    var fx = clamp(num('effect', 100), 0, 100) / 100; // the master: how much of everything below is applied
    var reading = p.read === 'strokes' || p.read === 'auto' ? p.read : 'outline', endsKind = p.ends === 'butt' || p.ends === 'round' ? p.ends : 'auto', weights = {};
    var detail = clamp(num('detail', 0.5), 0, 1), tol = Math.round((4 - 3.4 * detail) * 100) / 100, thr = clamp(num('corners', 40), 10, 120);
    var srcKey = img ? 'img' + (img.__tn || (img.__tn = ++seq)) : p.sample === 'letter' ? 'L' + (p.letter || 'S') + '|' + (p.letterFont || '') : 'crescent';
    var R = [512, 1024, 2048].indexOf(+p.raster) >= 0 ? +p.raster : 2048, qr = R / TN;
    var traceKey = srcKey + '|' + R, key = traceKey + '|' + tol + '|' + thr, i, k;
    if (tunerCache.traceKey !== traceKey) { // read the form once; only a new file or a new raster reads it again
      var ink = 0, x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9, area = 0, loops = null, source = img ? 'traced from pixels at ' + R : 'built in, traced at ' + R;
      var vec = img && img.__svg ? tunerVectors(img.__svg) : null;
      if (vec) { // the file's own curves: fit them into the working square and step along them evenly
        vec.forEach(function (pl) { pl.forEach(function (q) { if (q[0] < x0) x0 = q[0]; if (q[0] > x1) x1 = q[0]; if (q[1] < y0) y0 = q[1]; if (q[1] > y1) y1 = q[1]; }); });
        var vs = 430 / Math.max(1e-9, x1 - x0, y1 - y0), vcx = (x0 + x1) / 2, vcy = (y0 + y1) / 2;
        loops = vec.map(function (pl) { return tunerResample(pl.map(function (q) { return [TN / 2 + (q[0] - vcx) * vs, TN / 2 + (q[1] - vcy) * vs]; })); }).filter(Boolean);
        if (loops.length) { x0 = TN / 2 + (x0 - vcx) * vs; x1 = TN / 2 + (x1 - vcx) * vs; y0 = TN / 2 + (y0 - vcy) * vs; y1 = TN / 2 + (y1 - vcy) * vs; x1 -= 1; y1 -= 1; source = 'read as vectors'; } else loops = null;
      }
      if (!loops) {
        var mask = tunerMask(p, img, R); x0 = R; x1 = 0; y0 = R; y1 = 0;
        for (i = 0; i < R * R; i++) if (mask[i]) { ink++; var mx = i % R, my = (i - mx) / R; if (mx < x0) x0 = mx; if (mx > x1) x1 = mx; if (my < y0) y0 = my; if (my > y1) y1 = my; }
        ink /= qr * qr; x0 /= qr; y0 /= qr; x1 = (x1 + 1) / qr - 1; y1 = (y1 + 1) / qr - 1;
        loops = tunerTrace(mask, R);
      }
      loops.forEach(function (L) { area += L.area; });
      if (!ink) ink = Math.abs(area);
      tunerCache = { traceKey: traceKey, fitKey: '', fit: { loops: loops, source: source, ink: ink, area: Math.abs(area), size: Math.max(1, x1 - x0 + 1, y1 - y0 + 1), cx: (x0 + x1 + 1) / 2, cy: (y0 + y1 + 1) / 2 } };
    }
    if (tunerCache.fitKey !== key) { // the fit is cheap, so detail and corners redraw without reading the form again
      tunerCache.fit.loops.forEach(function (L) { var cs = tunerCorners(L.pts, thr); L.segs = tunerFitLoop(L.pts, cs, tol); L.corners = cs; L.cornerAt = L.segs.map(function (sg) { return cs.indexOf(sg.i0 % L.pts.length) >= 0; }); });
      tunerCache.fitKey = key;
    }
    if (reading !== 'outline') { // the same form, read along its middle lines
      var Rs = Math.min(R, 1024), skKey = srcKey + '|' + Rs;
      if (tunerCache.skKey !== skKey) { tunerCache.strokes = tunerStrokes(tunerMask(p, img, Rs), Rs); tunerCache.skKey = skKey; tunerCache.skFit = ''; }
      if (tunerCache.skFit !== key) {
        tunerCache.strokes.list.forEach(function (L) { if (L.dot) return; var cs2 = tunerCorners(L.pts, thr, L.open); L.segs = tunerFitLoop(L.pts, cs2, tol, L.open); L.corners = cs2; L.cornerAt = L.segs.map(function (sg, q) { return (L.open && q === 0) || cs2.indexOf(sg.i0 % L.pts.length) >= 0; }); });
        tunerCache.skFit = key;
      }
    }
    var F = tunerCache.fit;
    if (reading === 'auto') reading = tunerCache.strokes.length > 0 && F.ink / (tunerCache.strokes.length * F.size) < 0.08 ? 'strokes' : 'outline'; // thin on average: a mark made of lines
    var units = reading === 'strokes' ? tunerCache.strokes.list : F.loops;
    var hname = HARMONY[p.harmony] ? p.harmony : 'golden', H0 = HARMONY[hname], unitIn = clamp(num('unit', 0), 0, 1), unit = unitIn * F.size, st = clamp(num('strength', 1), 0, 1) * fx;
    if (!(unitIn > 0)) { // no unit given: try a spread of them over one step of the ladder and keep the one that moves the radii least
      var span = H0.r ? H0.r[1] / H0.r[0] : 2, bestU = 0.08 * F.size, bestE = Infinity, ui;
      for (ui = 0; ui < 48; ui++) {
        var cand = 0.06 * F.size * Math.pow(span, ui / 48), err = 0;
        units.forEach(function (L) { L.segs.forEach(function (sg) { if (!sg.line) err += Math.abs(Math.log(tunerLadder(H0, cand, 0, sg.r).r / sg.r)) * Math.abs(sg.ang) * sg.r; }); });
        if (err < bestE) { bestE = err; bestU = cand; }
      }
      unit = bestU;
    }
    var S = 1.25 * clamp(num('size', 1), 0.4, 1.6), X = function (v) { return r3((v - F.cx) * S); }, Y = function (v) { return r3((v - F.cy) * S); };
    var curves = p.curves === 'bezier' ? 'bezier' : 'circles', harmonize = yes('harmonize', true), driftShare = clamp(num('drift', 0.5), 0, 10) / 100, combOn = yes('comb', false), combScale = clamp(num('combScale', 1), 0.1, 8);
    var dbx0 = 1e9, dbx1 = -1e9, dby0 = 1e9, dby1 = -1e9, cornerKind = p.corner === 'round' ? 'round' : 'sharp', cornerStep = Math.round(clamp(num('cornerSize', -2), -8, 6)), rounded = 0, unrounded = 0, roundJoin = 0;
    var bz = { harmonized: 0, left: 0, refused: 0, mismatch: 0, drift: 0, second: 0, joints: 0 }, combRows = [], edges = [], cornerPts = [];
    var view = p.view || 'tuned', d = '', orig = '', circles = '', dots = '', labels = [], fitDev = 0, tunedDev = 0, join = 0, arcsN = 0, linesN = 0, cornersN = 0, off = 0, used = {}, untuned = 0;
    units.forEach(function (L) {
      if (L.dot) { var dr = L.w[0] / 2, dp = []; for (var dq = 0; dq < 24; dq++) dp.push(X(L.pts[0][0] + dr * Math.cos(TAU * dq / 24)) + ' ' + Y(L.pts[0][1] + dr * Math.sin(TAU * dq / 24))); d += 'M' + dp.join('L') + 'Z'; return; }
      var T = tunerTune(L, H0, unit, st, F.size); if (p.debug && T.dbg) (window.__tn = window.__tn || []).push({ T: T, L: L }); var sf = tunerStats(L, T.fit), stt = tunerStats(L, T.tuned);
      if (T.tuned !== T.fit && (stt.join > 30 || T.tuned.some(function (a, q) { var f = T.fit[q], sg = L.segs[q]; return a.line ? a.tx * f.tx + a.ty * f.ty < 0 : a.sw * sg.ang < 0 || Math.abs(a.sw) > Math.abs(sg.ang) + 2.5; }))) {
        T.why = 'tuned joint ' + stt.join.toFixed(1) + ', fit joint ' + sf.join.toFixed(1); T.tuned = T.fit; stt = sf; untuned++; // a piece turned back on itself: this outline will not close cleanly on the ladder, so it stays as fitted
      }
      var arcs = view === 'fitted' ? T.fit : T.tuned, K = arcs.length, n = L.pts.length, drawn = arcs, drawnCorner = L.cornerAt;
      if (cornerKind === 'round' && fx > 0 && view !== 'original' && !L.stroke && K > 1) { // corners eased by an arc off the same ladder
        var crr = unit * (cornerStep >= 0 ? systemGrow(H0, cornerStep) : 1 / systemGrow(H0, -cornerStep)) * fx, fl = tunerFillet(arcs, L.cornerAt, crr);
        drawn = fl.arcs; drawnCorner = fl.cornerAt; rounded += fl.made; unrounded += fl.skipped;
        fl.arcs.forEach(function (pc8, q8) { if (!fl.cornerAt[q8]) roundJoin = Math.max(roundJoin, Math.abs(tunerBreak(fl.arcs[(q8 - 1 + fl.arcs.length) % fl.arcs.length], pc8)) * 180 / Math.PI); });
        fl.fillets.forEach(function (f8) { var rs8 = f8.r * S, cx8 = X(f8.cx), cy8 = Y(f8.cy); circles += 'M' + r3(cx8 - rs8) + ' ' + cy8 + 'A' + r3(rs8) + ' ' + r3(rs8) + ' 0 1 0 ' + r3(cx8 + rs8) + ' ' + cy8 + 'A' + r3(rs8) + ' ' + r3(rs8) + ' 0 1 0 ' + r3(cx8 - rs8) + ' ' + cy8; });
      }
      fitDev = Math.max(fitDev, sf.dev); tunedDev = Math.max(tunedDev, stt.dev); join = Math.max(join, view === 'fitted' ? sf.join : stt.join);
      orig += 'M' + L.pts.map(function (q) { return X(q[0]) + ' ' + Y(q[1]); }).join('L') + (L.open ? '' : 'Z');
      if (L.stroke) { // the middle line, tuned, gets its weight back; the weight itself goes onto the ladder
        var wm = L.w.slice().sort(function (a2, b2) { return a2 - b2; })[Math.floor(L.w.length / 2)], wl = tunerLadder(H0, unit, 0, wm), wsc = view === 'original' ? 1 : 1 + st * (wl.r / wm - 1);
        d += strokeOutline(view === 'original' ? T.fit : arcs, L, wsc, endsKind, X, Y, S); if (view !== 'original') weights[wl.n] = (weights[wl.n] || 0) + 1;
      } else
      if (view === 'original') d += 'M' + L.pts.map(function (q) { return X(q[0]) + ' ' + Y(q[1]); }).join('L') + 'Z';
      var bez = null;
      if (curves === 'bezier' && view !== 'original' && K && !L.stroke) {
        bez = tunerBezier(drawn, drawnCorner); bz.arcErr = Math.max(bz.arcErr || 0, bez.err);
        if (harmonize) { var hs = tunerHarmonize(bez, driftShare * F.size, fx); bz.harmonized += hs.harmonized; bz.left += hs.left; bz.refused += hs.refused; bz.mismatch = Math.max(bz.mismatch, hs.mismatch); bz.drift = Math.max(bz.drift, hs.drift); bz.second = Math.max(bz.second, hs.second);
          bez.segs.forEach(function (sg, q) { if (hs.state[q] === 3) labels.push({ x: r3(X(sg.p0[0]) + 8), y: r3(Y(sg.p0[1]) + 16), t: 'refused' }); }); }
        bez.segs.forEach(function (sg, q) {
          d += (q ? '' : 'M' + X(sg.p0[0]) + ' ' + Y(sg.p0[1])) + (sg.line ? 'L' + X(sg.p3[0]) + ' ' + Y(sg.p3[1]) : 'C' + X(sg.c1[0]) + ' ' + Y(sg.c1[1]) + ' ' + X(sg.c2[0]) + ' ' + Y(sg.c2[1]) + ' ' + X(sg.p3[0]) + ' ' + Y(sg.p3[1]));
          dots += 'M' + r3(X(sg.p0[0]) - 2.5) + ' ' + r3(Y(sg.p0[1]) - 2.5) + 'h5v5h-5Z';
          if (!sg.line) { circles += 'M' + X(sg.p0[0]) + ' ' + Y(sg.p0[1]) + 'L' + X(sg.c1[0]) + ' ' + Y(sg.c1[1]) + 'M' + X(sg.p3[0]) + ' ' + Y(sg.p3[1]) + 'L' + X(sg.c2[0]) + ' ' + Y(sg.c2[1]);
            dots += 'M' + r3(X(sg.c1[0]) - 1.5) + ' ' + r3(Y(sg.c1[1]) - 1.5) + 'h3v3h-3ZM' + r3(X(sg.c2[0]) - 1.5) + ' ' + r3(Y(sg.c2[1]) - 1.5) + 'h3v3h-3Z'; }
        });
        d += 'Z'; bz.joints += bez.segs.length;
      } else if (K && !L.stroke) {
        for (k = 0; k < drawn.length; k++) {
          var pc2 = drawn[k]; d += (k ? 'L' : 'M') + X(pc2.P[0]) + ' ' + Y(pc2.P[1]);
          if (pc2.line) { d += 'L' + X(pc2.Q[0]) + ' ' + Y(pc2.Q[1]); continue; }
          var parts = Math.max(1, Math.ceil(Math.abs(pc2.sw) / 1.6)), qq; // short arcs only, so the drawn circle is exactly the measured one
          for (qq = 1; qq <= parts; qq++) { var aq = pc2.a0 + pc2.sw * qq / parts; d += 'A' + r3(pc2.r * S) + ' ' + r3(pc2.r * S) + ' 0 0 ' + (pc2.sw > 0 ? 1 : 0) + ' ' + X(pc2.cx + pc2.r * Math.cos(aq)) + ' ' + Y(pc2.cy + pc2.r * Math.sin(aq)); }
        }
        d += 'Z';
      }
      (view === 'original' ? [] : tunerSamples(bez ? bez.segs : drawn, !!bez)).forEach(function (row) { for (var q8 = 0; q8 < row.length; q8++) { var w8 = row[q8]; if (w8.x < dbx0) dbx0 = w8.x; if (w8.x > dbx1) dbx1 = w8.x; if (w8.y < dby0) dby0 = w8.y; if (w8.y > dby1) dby1 = w8.y; } });
      if (combOn && view !== 'original' && K) combRows = combRows.concat(tunerSamples(bez ? bez.segs : drawn, !!bez));
      for (k = 0; k < K; k++) {
        var a = arcs[k], vx = X(a.P[0]), vy = Y(a.P[1]);
        if (!bez) dots += 'M' + r3(vx - 2.5) + ' ' + r3(vy - 2.5) + 'h5v5h-5Z';
        if (L.cornerAt[k]) cornerPts.push([a.P[0] - F.cx, a.P[1] - F.cy]);
        if (a.line) edges.push({ deg: Math.atan2(a.ty, a.tx) * 180 / Math.PI, len: a.d });
        if (L.cornerAt[k]) { cornersN++; labels.push({ x: r3(vx + 8), y: r3(vy - 6), t: Math.round(180 - Math.abs(tunerBreak(arcs[(k - 1 + K) % K], a)) * 180 / Math.PI) + '°' }); }
        if (a.line) { linesN++; continue; }
        arcsN++;
        var rs = a.r * S, cxs = X(a.cx), cys = Y(a.cy);
        if (!bez && rs < 2400) circles += 'M' + r3(cxs - rs) + ' ' + cys + 'A' + r3(rs) + ' ' + r3(rs) + ' 0 1 0 ' + r3(cxs + rs) + ' ' + cys + 'A' + r3(rs) + ' ' + r3(rs) + ' 0 1 0 ' + r3(cxs - rs) + ' ' + cys;
        if (Math.abs(T.tuned[k].r / T.rT[k] - 1) > 0.005) { off++; continue; }
        var rung = T.rungs[k]; used[rung] = (used[rung] || 0) + 1;
      }
    });
    var comb = ['', '', ''], kmax = 0;
    combRows.forEach(function (row) { row.forEach(function (q) { if (Math.abs(q.k) > kmax) kmax = Math.abs(q.k); }); });
    combRows.forEach(function (row) { // a fin off the outline, as tall as the curvature; three tones from flat to tight
      var hgt = function (q) { var h = q.k * F.size * F.size * 0.02 * combScale, cap = 0.3 * F.size; return h > cap ? cap : h < -cap ? -cap : h; };
      for (var q = 0; q < row.length - 1; q++) {
        var a = row[q], b = row[q + 1], ha = hgt(a), hb = hgt(b); if (Math.abs(ha) + Math.abs(hb) < 0.02) continue;
        var band = Math.min(2, Math.floor(3 * Math.sqrt((Math.abs(a.k) + Math.abs(b.k)) / 2 / (kmax || 1))));
        comb[band] += 'M' + X(a.x) + ' ' + Y(a.y) + 'L' + X(b.x) + ' ' + Y(b.y) + 'L' + X(b.x + b.nx * hb) + ' ' + Y(b.y + b.ny * hb) + 'L' + X(a.x + a.nx * ha) + ' ' + Y(a.y + a.ny * ha) + 'Z';
      }
    });
    var gridKind = GRIDS[p.grid] || p.grid === 'auto' ? p.grid : 'off', gridStep = clamp(num('gridStep', 1), 0.1, 16) * unit, gridTurn = num('gridTurn', 0), scores = {}, gridD = '';
    Object.keys(GRIDS).forEach(function (g2) { scores[g2] = gridScore(edges, cornerPts, g2, gridStep, F.size, gridTurn); });
    if (gridKind === 'auto') { var bestG = 'off', bestS = 0.1; Object.keys(GRIDS).forEach(function (g2) { if (scores[g2].edges > bestS + 1e-9) { bestS = scores[g2].edges; bestG = g2; } }); gridKind = bestG; }
    if (gridKind !== 'off') gridD = grid(gridKind, gridStep * S, gridTurn);
    var pcs = function (v) { return Math.round(v * 100) + '%'; };
    if (p.grid && p.grid !== 'off') {
      labels.push({ x: -584, y: 250, t: 'straight edges along a grid turned ' + Math.round(gridTurn) + '\u00b0: ' + Object.keys(GRIDS).map(function (g2) { return g2 + ' ' + pcs(scores[g2].edges); }).join(', ') });
      labels.push({ x: -584, y: 270, t: gridKind === 'off' ? 'no grid fits this form' : gridKind + ' grid, turned ' + Math.round(gridTurn) + '\u00b0, corners on its crossings ' + pcs(gridScore(edges, cornerPts, gridKind, gridStep, F.size, gridTurn).corners) });
    }
    if (wasReset) labels.push({ x: -584, y: -370, t: 'reset is on: every tuning setting is ignored and the plain defaults are drawn. Switch it off to get your settings back.' });
    else if (presetName !== 'custom') labels.push({ x: -584, y: -370, t: 'preset ' + presetName + ': detail ' + detail + ', corners ' + thr + '\u00b0, ' + hname + ', strength ' + clamp(num('strength', 1), 0, 1) + ', ' + curves + ', corner ' + cornerKind + (own.length ? '. Yours, kept: ' + own.join(', ') : '') });
    if (cornerKind === 'round' && view !== 'original') labels.push({ x: -584, y: 210, t: rounded + ' corners rounded on the ladder' + (unrounded ? ', ' + unrounded + ' too tight and left sharp' : '') });
    if (yes('help', false)) { // one line for every setting that is not at its plain default: what it is doing to this form
      var hl = [], dflt = function (k3) { return !isSet(p[k3]) || String(p[k3]) === String(TUNER_DEFAULTS[k3]); };
      if (fx < 1) hl.push('effect ' + Math.round(fx * 100) + '%: everything below is applied at that share');
      if (p.read && p.read !== 'outline') hl.push('read ' + p.read + ': the form is read as ' + (reading === 'strokes' ? 'lines with a weight' : 'an outline'));
      if (view !== 'tuned') hl.push('view ' + view + ': ' + (view === 'fitted' ? 'the pieces as fitted, before any tuning' : 'the form as read, nothing rebuilt'));
      if (!dflt('detail')) hl.push('detail ' + detail + ': the pieces follow the form to within ' + (Math.round(tol / F.size * 1000) / 10) + '% of its size');
      if (!dflt('corners')) hl.push('corners ' + thr + '\u00b0: a turn sharper than this counts as a corner');
      if (!dflt('harmony')) hl.push('harmony ' + hname + ': the ladder every radius is pulled onto');
      if (unitIn > 0) hl.push('unit ' + unitIn + ': x is set by hand at that share of the form; 0 lets it choose');
      if (!dflt('strength')) hl.push('strength ' + clamp(num('strength', 1), 0, 1) + ': radii go that share of the way to the ladder');
      if (curves === 'bezier') hl.push('curves bezier: the pieces are Bezier curves' + (harmonize ? ', curvature evened at smooth joints' : ', curvature left as it falls'));
      if (curves === 'bezier' && harmonize && !dflt('drift')) hl.push('drift ' + (driftShare * 100) + '%: harmony may move the outline that far');
      if (cornerKind === 'round') hl.push('corner round: corners get an arc ' + (Math.round((cornerStep >= 0 ? systemGrow(H0, cornerStep) : 1 / systemGrow(H0, -cornerStep)) * 1000) / 1000) + 'x in radius');
      if (endsKind !== 'auto') hl.push('ends ' + endsKind + ': every line end is drawn that way');
      if (!hl.length) hl.push('every setting is at its plain default');
      hl.forEach(function (tx8, q8) { labels.push({ x: -584, y: -345 + q8 * 18, t: tx8 }); });
    }
    if (curves === 'bezier' && harmonize && view !== 'original') labels.push({ x: -584, y: 310, t: 'bezier: ' + bz.harmonized + ' joints harmonized, ' + bz.left + ' left alone, ' + bz.refused + ' refused; outline moved ' + (Math.round(bz.drift / F.size * 10000) / 100) + '%' });
    if (curves === 'bezier' && harmonize && view !== 'original' && bz.refused >= 3 && bz.refused > bz.harmonized) labels.push({ x: -584, y: 230, t: 'Most joints were refused: this ladder moves the form too far to harmonize. Try a scale for harmony, a lower strength, or a higher drift.' });
    // the ladder, written out: the unit as a bracket, then every step in use and how many arcs sit on it
    var lx = 330, ly = -300, ux = unit * S, guides = 'M' + lx + ' ' + (ly + 9) + 'L' + lx + ' ' + ly + 'L' + r3(lx + ux) + ' ' + ly + 'L' + r3(lx + ux) + ' ' + (ly + 9);
    labels.push({ x: lx, y: ly - 10, t: 'x = ' + (Math.round(unit / F.size * 1000) / 1000) });
    labels.push({ x: lx, y: ly + 34, t: hname + (H0.r ? ', 1 : ' + Math.round(H0.r[1] / H0.r[0] * 1000) / 1000 : '') });
    Object.keys(used).map(Number).sort(function (a, b) { return a - b; }).forEach(function (n2, q) {
      var mult = n2 >= 0 ? systemGrow(H0, n2) : 1 / systemGrow(H0, -n2);
      labels.push({ x: lx, y: ly + 58 + q * 20, t: (n2 === 99 ? 'off the ladder' : (Math.round(mult * 1000) / 1000) + 'x') + '   ' + used[n2] });
    });
    var pc = function (v) { return (Math.round(v / F.size * 1000) / 10) + '%'; };
    var stats = { arcs: arcsN, lines: linesN, corners: cornersN, traceArea: F.area, inkArea: F.ink, areaOff: F.ink ? Math.abs(F.area - F.ink) / F.ink : 0, fitDev: fitDev / F.size, tunedDev: tunedDev / F.size, join: join, offLadder: off, size: F.size, untuned: untuned, outlines: units.length, read: reading, bez: { harmonized: bz.harmonized, left: bz.left, refused: bz.refused, mismatch: bz.mismatch, drift: bz.drift / F.size, second: bz.second, segs: bz.joints, arcErr: (bz.arcErr || 0) / F.size }, grid: scores, gridKind: gridKind, gridTurn: gridTurn, rounded: rounded, unrounded: unrounded, roundJoin: roundJoin, effect: fx, reset: wasReset };
    var wk = Object.keys(weights).map(Number).sort(function (a2, b2) { return a2 - b2; });
    labels.push({ x: -584, y: 290, t: F.source + (reading === 'strokes' ? '; read as ' + units.length + ' lines' + (wk.length ? ', weights on the ladder: ' + wk.map(function (n2) { return (Math.round((n2 >= 0 ? systemGrow(H0, n2) : 1 / systemGrow(H0, -n2)) * 1000) / 1000) + 'x (' + weights[n2] + ')'; }).join(', ') : '') : '') });
    labels.push({ x: -584, y: 330, t: arcsN + ' arcs, ' + linesN + ' lines, ' + cornersN + ' corners' });
    labels.push({ x: -584, y: 350, t: 'fit strays ' + pc(fitDev) + ', tuned form moved ' + pc(tunedDev) });
    labels.push({ x: -584, y: 370, t: 'sharpest joint that is not a corner ' + (Math.round(join * 10) / 10) + '°' });
    if (untuned) labels.push({ x: -584, y: 310, t: untuned + ' of ' + units.length + ' outlines would not close on the ladder and stay as fitted' });
    var pal = PALETTES[p.palette] || PALETTES['ink on paper'], custom = p.palette === 'custom';
    return { d: d, orig: orig, circles: circles, guides: guides, dots: dots, labels: labels, stats: stats, comb0: comb[0], comb1: comb[1], comb2: comb[2], fillRule: reading === 'strokes' ? 'nonzero' : 'evenodd', read: reading, gridD: gridD, unitPx: r3(unit * S), preset: presetName, source: F.source, outline: F.loops.map(function (L) { return L.pts; }), box: dbx1 > dbx0 ? r3(Math.max(dbx1 - dbx0, dby1 - dby0) * S) : r3(F.size * S), boxX: dbx1 > dbx0 ? X((dbx0 + dbx1) / 2) : 0, boxY: dby1 > dby0 ? Y((dby0 + dby1) / 2) : 0, ink: custom ? (p.ink || pal[0]) : pal[0], ground: custom ? (p.ground || pal[1]) : pal[1] };
  }

  // ---------- keylines: the 24-unit keyline grid from kol-component atoms/IconPlate.jsx (KeylineGuide), scaled to a box ----------
  // Dashed diagonals in teal; the three keyline rectangles 16x20, 18x18, 20x16 with radius 1 and the center circle r4 in magenta on a light ground, yellow on a dark one.
  function keylines(box, ground, ox, oy) { // centered on (ox, oy)
    ox = +ox || 0; oy = +oy || 0;
    var u = box / 24, X = function (v) { return r2((v - 12) * u + ox); }, Y = function (v) { return r2((v - 12) * u + oy); }, rr = r2(u), key = '';
    [[4, 2, 16, 20], [3, 3, 18, 18], [2, 4, 20, 16]].forEach(function (q) {
      var x0 = q[0], y0 = q[1], x1 = q[0] + q[2], y1 = q[1] + q[3];
      key += 'M' + X(x0 + 1) + ' ' + Y(y0) + 'L' + X(x1 - 1) + ' ' + Y(y0) + 'A' + rr + ' ' + rr + ' 0 0 1 ' + X(x1) + ' ' + Y(y0 + 1) + 'L' + X(x1) + ' ' + Y(y1 - 1) + 'A' + rr + ' ' + rr + ' 0 0 1 ' + X(x1 - 1) + ' ' + Y(y1) +
        'L' + X(x0 + 1) + ' ' + Y(y1) + 'A' + rr + ' ' + rr + ' 0 0 1 ' + X(x0) + ' ' + Y(y1 - 1) + 'L' + X(x0) + ' ' + Y(y0 + 1) + 'A' + rr + ' ' + rr + ' 0 0 1 ' + X(x0 + 1) + ' ' + Y(y0) + 'Z';
    });
    var c4 = r2(4 * u); key += 'M' + X(8) + ' ' + Y(12) + 'A' + c4 + ' ' + c4 + ' 0 1 0 ' + X(16) + ' ' + Y(12) + 'A' + c4 + ' ' + c4 + ' 0 1 0 ' + X(8) + ' ' + Y(12);
    var g = String(ground || '#f4f4f4').replace('#', ''), lum = g.length === 6 ? (parseInt(g.slice(0, 2), 16) * 0.299 + parseInt(g.slice(2, 4), 16) * 0.587 + parseInt(g.slice(4, 6), 16) * 0.114) : 255;
    return { key: key, diag: 'M' + X(0) + ' ' + Y(0) + 'L' + X(24) + ' ' + Y(24) + 'M' + X(24) + ' ' + Y(0) + 'L' + X(0) + ' ' + Y(24),
      keyColor: lum > 128 ? '#CA3ABC' : '#F2D24B', diagColor: '#0A8DA4', width: r2(0.1 * u) + 'px', dash: r2(0.4 * u) + ' ' + r2(0.6 * u) };
  }

  // ---------- randomise: random 0 leaves the settings alone; any other number rolls a set of values near a few starting points that look good ----------
  var ROLLS = {"master":[{"preset":"sun","variant":0,"density":0,"angle":0,"thin":0,"thick":0,"taper":0,"shift":0,"transition":0},{"preset":"blinds","variant":0,"density":0,"angle":0,"thin":0,"thick":0,"taper":0,"shift":0,"transition":0},{"preset":"steps","variant":0,"density":0,"angle":0,"thin":0,"thick":0,"taper":0,"shift":0,"transition":0},{"preset":"keys","variant":0,"density":0,"angle":0,"thin":0,"thick":0,"taper":0,"shift":0,"transition":0},{"preset":"hex","variant":0,"density":0,"angle":0,"thin":0,"thick":0,"taper":0,"shift":0,"transition":0},{"preset":"ridge","variant":0,"density":0,"angle":0,"thin":0,"thick":0,"taper":0,"shift":0,"transition":0},{"preset":"glyph","variant":0,"density":0,"angle":0,"thin":0,"thick":0,"taper":0,"shift":0,"transition":0},{"preset":"pulse","variant":0,"density":0,"angle":0,"thin":0,"thick":0,"taper":0,"shift":0,"transition":0},{"preset":"telescope","variant":0,"density":0,"angle":0,"thin":0,"thick":0,"taper":0,"shift":0,"transition":0},{"preset":"taper","variant":0,"density":0,"angle":0,"thin":0,"thick":0,"taper":0,"shift":0,"transition":0},{"preset":"dash","variant":0,"density":0,"angle":0,"thin":0,"thick":0,"taper":0,"shift":0,"transition":0},{"preset":"half","variant":2,"density":0,"angle":0,"thin":0,"thick":0,"taper":0,"shift":0,"transition":0},{"preset":"half","variant":9,"density":0,"angle":0,"thin":0,"thick":0,"taper":0,"shift":0,"transition":0},{"preset":"half","variant":15,"density":0,"angle":0,"thin":0,"thick":0,"taper":0,"shift":0,"transition":0},{"preset":"half","variant":22,"density":0,"angle":0,"thin":0,"thick":0,"taper":0,"shift":0,"transition":0},{"preset":"piano","variant":4,"density":0,"angle":0,"thin":0,"thick":0,"taper":0,"shift":0,"transition":0},{"preset":"piano","variant":11,"density":0,"angle":0,"thin":0,"thick":0,"taper":0,"shift":0,"transition":0},{"preset":"piano","variant":19,"density":0,"angle":0,"thin":0,"thick":0,"taper":0,"shift":0,"transition":0}],"warp":[{"shape":"circle","size":1.04,"depth":0.7,"levels":"8","count":12,"angle":0,"weight":0.46,"bend":2,"softness":4,"swell":0.63,"wave":1.8,"wavelength":590,"phase":0},{"shape":"circle","size":0.9,"depth":0,"levels":"smooth","count":24,"angle":0,"weight":0.4,"bend":1.5,"softness":5,"swell":0.5,"wave":0,"wavelength":400,"phase":0},{"shape":"ring","size":1,"depth":0,"levels":"smooth","count":18,"angle":0,"weight":0.45,"bend":-1.5,"softness":4,"swell":0.6,"wave":0,"wavelength":400,"phase":0},{"shape":"hexagon","size":1,"depth":0.5,"levels":"4","count":16,"angle":30,"weight":0.4,"bend":2.5,"softness":3,"swell":0.4,"wave":0.6,"wavelength":300,"phase":0.3},{"shape":"peak","size":1,"depth":0,"levels":"smooth","count":20,"angle":0,"weight":0.35,"bend":1.2,"softness":6,"swell":0.7,"wave":1,"wavelength":800,"phase":0.5},{"shape":"split","size":1,"depth":0.3,"levels":"3","count":14,"angle":90,"weight":0.5,"bend":-2,"softness":4,"swell":0.5,"wave":0.4,"wavelength":500,"phase":0}],"radial":[{"shape":"split","size":1,"depth":0,"levels":"smooth","mode":"rings","count":14,"angle":0,"hole":0.1,"thin":0.08,"thick":0.7,"transition":40,"curve":"swell"},{"shape":"circle","size":0.9,"depth":0,"levels":"smooth","mode":"spokes","count":36,"angle":0,"hole":0.2,"thin":0.1,"thick":0.7,"transition":60,"curve":"swell"},{"shape":"hexagon","size":1,"depth":0.5,"levels":"3","mode":"rings","count":20,"angle":0,"hole":0,"thin":0.1,"thick":0.8,"transition":10,"curve":"bevel"},{"shape":"ring","size":1,"depth":0,"levels":"smooth","mode":"spokes","count":60,"angle":0,"hole":0.3,"thin":0.05,"thick":0.6,"transition":30,"curve":"swell"},{"shape":"peak","size":1,"depth":0,"levels":"smooth","mode":"rings","count":10,"angle":45,"hole":0.15,"thin":0.15,"thick":0.75,"transition":80,"curve":"swell"},{"shape":"circle","size":1,"depth":0.6,"levels":"4","mode":"spokes","count":24,"angle":90,"hole":0.1,"thin":0.1,"thick":0.8,"transition":20,"curve":"bevel"}],"moire":[{"shape":"circle","size":0.8,"depth":0,"levels":"smooth","count":48,"angle":0,"weight":0.3,"spread":0,"ratio":1.06,"push":0.6,"transition":60,"curve":"swell"},{"shape":"circle","size":1,"depth":0,"levels":"smooth","count":60,"angle":0,"weight":0.25,"spread":4,"ratio":1,"push":0.8,"transition":80,"curve":"swell"},{"shape":"ring","size":1,"depth":0,"levels":"smooth","count":40,"angle":45,"weight":0.3,"spread":-6,"ratio":1.03,"push":0.5,"transition":40,"curve":"swell"},{"shape":"hexagon","size":0.9,"depth":0.4,"levels":"3","count":36,"angle":0,"weight":0.35,"spread":2,"ratio":1.1,"push":1,"transition":20,"curve":"bevel"},{"shape":"split","size":1,"depth":0,"levels":"smooth","count":54,"angle":90,"weight":0.28,"spread":8,"ratio":0.95,"push":-0.6,"transition":60,"curve":"swell"},{"shape":"peak","size":1,"depth":0,"levels":"smooth","count":44,"angle":0,"weight":0.3,"spread":-3,"ratio":1.08,"push":0.9,"transition":100,"curve":"swell"}],"pinch":[{"count":17,"weight":0.3,"poles":2,"position":-0.3,"strength":1,"gather":0.3,"release":0.9,"fan":1.8},{"count":17,"weight":0.2,"poles":4,"position":-0.3,"strength":1,"gather":0.18,"release":0.34,"fan":3.4},{"count":9,"weight":0.35,"poles":1,"position":0,"strength":1,"gather":0.5,"release":0.5,"fan":2.5},{"count":24,"weight":0.25,"poles":1,"position":-0.6,"strength":1,"gather":0.25,"release":1.4,"fan":3},{"count":12,"weight":0.3,"poles":3,"position":0.3,"strength":1,"gather":0.6,"release":0.3,"fan":1},{"count":20,"weight":0.2,"poles":2,"position":0,"strength":0.8,"gather":0.4,"release":0.4,"fan":2.2},{"count":31,"weight":0.3,"poles":1,"position":-0.2,"strength":1,"gather":0.2,"release":1,"fan":4}],"rotor":[{"unit":"sector","count":8,"rings":1,"inner":0.45,"outer":1,"width":0.6,"taper":0,"twist":40,"gap":0.15,"shift":0,"count2":8,"unit2":"petal","width2":0.5,"twist2":-40,"inner2":0.1,"outer2":0.4,"angle2":0,"ring":"off"},{"unit":"bar","count":24,"rings":1,"inner":0.5,"outer":1,"width":0.4,"taper":0,"twist":0,"gap":0.15,"shift":0,"count2":0,"ring":"zigzag","ringRadius":0.4,"ringWeight":1,"ringCount":12,"ringDepth":0.15,"ringColor":"ink"},{"unit":"petal","count":12,"rings":1,"inner":0.3,"outer":1,"width":0.7,"taper":0,"twist":60,"gap":0.15,"shift":0,"count2":0,"ring":"wave","ringRadius":0.25,"ringWeight":0.3,"ringCount":6,"ringDepth":0.2,"ringColor":"ink"},{"unit":"sector","count":6,"rings":1,"inner":0.05,"outer":1,"width":0.7,"taper":0.6,"twist":90,"gap":0.15,"shift":0,"count2":0,"ring":"plain","ringRadius":0.3,"ringWeight":1,"ringCount":8,"ringDepth":0,"ringColor":"ground"},{"unit":"dot","count":12,"rings":2,"inner":0.5,"outer":1,"width":0.6,"taper":0,"twist":0,"gap":0.15,"shift":0.5,"count2":6,"unit2":"sector","width2":0.6,"twist2":0,"inner2":0.1,"outer2":0.42,"angle2":0,"ring":"off"},{"unit":"sector","count":16,"rings":1,"inner":0.55,"outer":1,"width":0.5,"taper":0,"twist":-60,"gap":0.15,"shift":0,"count2":0,"ring":"zigzag","ringRadius":0.5,"ringWeight":0.25,"ringCount":16,"ringDepth":0.1,"ringColor":"ink"}],"wave":[{"amplitude":0.13,"wavelength":1.55,"speed":1,"direction":"right","fill":"center","amplitude2":0.24,"wavelength2":1,"speed2":1,"direction2":"right","offset":-0.37,"fill2":"center","sync":false,"harmonic":"2:1","combine":"between","band":0.76,"count":40,"thin":0,"thick":0.62,"taper":0.33},{"amplitude":0.96,"wavelength":1.4,"speed":1,"direction":"right","fill":"above","amplitude2":-0.39,"wavelength2":1.15,"speed2":1,"direction2":"left","offset":-0.16,"fill2":"above","sync":true,"harmonic":"1:1","combine":"exclude","band":0.66,"count":46,"thin":0.28,"thick":0.9,"taper":0.55},{"amplitude":0.85,"wavelength":0.78,"speed":1,"direction":"right","fill":"center","amplitude2":0,"wavelength2":1,"speed2":0,"direction2":"right","offset":0,"fill2":"off","sync":false,"harmonic":"2:1","combine":"union","band":0,"count":44,"thin":0.1,"thick":0.46,"taper":0},{"amplitude":0.7,"wavelength":1,"speed":1,"direction":"right","fill":"center","amplitude2":0,"wavelength2":1,"speed2":0,"direction2":"right","offset":0,"fill2":"off","sync":false,"harmonic":"2:1","combine":"union","band":0,"count":34,"thin":0.1,"thick":0.5,"taper":0}],"keys":[{"rows":6,"bars":10,"min":0.17,"max":0.55,"anchor":"left","gap":0.16,"angle":0,"shape":"hexagon","size":1.35,"spread":-0.39,"rowPhase":0.06,"stagger":0.8},{"rows":4,"bars":8,"min":0.1,"max":0.6,"anchor":"left","gap":0.2,"angle":0,"shape":"rectangle","size":1,"spread":0.2,"rowPhase":0.1,"stagger":0.5},{"rows":5,"bars":12,"min":0.15,"max":0.5,"anchor":"center","gap":0.15,"angle":0,"shape":"circle","size":1.3,"spread":-0.3,"rowPhase":0.15,"stagger":0.6},{"rows":3,"bars":6,"min":0.2,"max":0.7,"anchor":"left","gap":0.25,"angle":20,"shape":"rectangle","size":1,"spread":0.3,"rowPhase":0.2,"stagger":0},{"rows":6,"bars":16,"min":0.1,"max":0.45,"anchor":"right","gap":0.12,"angle":0,"shape":"diamond","size":1.4,"spread":0.4,"rowPhase":0.08,"stagger":1},{"rows":5,"bars":9,"min":0.2,"max":0.6,"anchor":"center","gap":0.18,"angle":-20,"shape":"triangle","size":1.4,"spread":-0.2,"rowPhase":0.12,"stagger":0.4}],"vortex":[{"count":21,"weight":0.25,"depth":1,"radius":0.35,"hole":0.06,"twist":120,"tilt":55,"turn":0,"x":0,"y":0,"fade":0.6,"well":"bowl","frame":"square"},{"count":31,"weight":0.2,"depth":1.4,"radius":0.3,"hole":0.05,"twist":0,"tilt":65,"turn":0,"x":0,"y":0,"fade":0.5,"well":"funnel","frame":"circle"},{"count":25,"weight":0.25,"depth":0,"radius":0.45,"hole":0.08,"twist":220,"tilt":0,"turn":0,"x":0,"y":0,"fade":0.7,"well":"bowl","frame":"circle"},{"count":17,"weight":0.3,"depth":1.2,"radius":0.4,"hole":0.1,"twist":90,"tilt":60,"turn":90,"x":-0.3,"y":0,"fade":0.6,"well":"funnel","frame":"square"},{"count":41,"weight":0.18,"depth":0.8,"radius":0.25,"hole":0.04,"twist":300,"tilt":45,"turn":0,"x":0,"y":0,"fade":0.8,"well":"bowl","frame":"circle"},{"count":21,"weight":0.25,"depth":1.6,"radius":0.5,"hole":0.12,"twist":-150,"tilt":70,"turn":45,"x":0.2,"y":0,"fade":0.4,"well":"funnel","frame":"square"}]}, ROLL_SPAN = {"master":{"density":0.8,"angle":180,"thin":0.3,"thick":0.4,"taper":0.5,"shift":0.8,"transition":80}}, rollCache = {};
  function rng(seed) { var a = seed >>> 0; return function () { a = (a + 0x6D2B79F5) | 0; var t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function rollRows(kind) {
    if (rollCache[kind]) return rollCache[kind];
    var rows = ROLLS[kind] || [], info = {};
    if (kind === 'flow') rows = flowVariants().map(function (v) { return v.q; });
    if (kind === 'rotor') rows = sheet('rotor').map(function (v) { return v.q; }).filter(Boolean).concat(rows);
    rows.forEach(function (row) {
      for (var k in row) {
        var v = row[k], o = info[k] || (info[k] = { num: true, int: true, lo: Infinity, hi: -Infinity });
        if (typeof v !== 'number') { o.num = false; continue; }
        if (v < o.lo) o.lo = v; if (v > o.hi) o.hi = v; if (v !== Math.round(v)) o.int = false;
      }
    });
    return rollCache[kind] = { rows: rows, info: info };
  }
  function roll(kind, props) {
    var p = props || {}, n = Math.round(+p.random || 0);
    if (!(n > 0)) return p;
    var R = rollRows(kind), len = R.rows.length;
    if (!len) return p;
    var sp = p.randomSpread === undefined || p.randomSpread === null || p.randomSpread === '' || isNaN(+p.randomSpread) ? 0.5 : Math.max(0, Math.min(2, +p.randomSpread));
    var r = rng(n * 2654435761 + kind.charCodeAt(0) * 97 + kind.length), a = R.rows[Math.floor(r() * len)], b = R.rows[Math.floor(r() * len)], mix = r() * Math.min(1, sp), o = ext(p), k;
    for (k in R.info) {
      var inf = R.info[k], u = r(), va = a[k], vb = b[k];
      if (va === undefined) continue;
      if (inf.num) {
        if (typeof vb !== 'number') vb = va;
        var span = (ROLL_SPAN[kind] && ROLL_SPAN[kind][k]) || (inf.hi - inf.lo) || Math.abs(inf.hi) * 0.5 || 1;
        var v = Math.max(inf.lo - span * sp * 0.5, Math.min(inf.hi + span * sp * 0.5, va + (vb - va) * mix + (u * 2 - 1) * span * sp * 0.3));
        o[k] = inf.int ? Math.round(v) : Math.round(v * 100) / 100;
      } else o[k] = vb !== undefined && u < mix * 0.5 ? vb : va;
    }
    return o;
  }

  window.LineSwell = { vals: vals, master: master, warp: warp, radial: radial, moire: moire, pinch: pinch, flow: flow, flowVariants: flowVariants, rotor: rotor, vortex: vortex, roll: roll, sheet: sheet, wave: wave, keys: keys, construct: construct, constructSeeds: constructSeeds, system: system, systemDrag: systemDrag, keylines: keylines, grid: grid, gridScore: gridScore, tunerPresets: TUNER_PRESETS, _vectors: tunerVectors, tuner: tuner, systemSeeds: systemSeeds, harmonies: Object.keys(HARMONY), studies: studies, presets: PRESETS };
})();
