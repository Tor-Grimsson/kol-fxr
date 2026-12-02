/* LINE SWELL, THE OSCILLATOR FAMILY — the two marks that loop: Wave (two oscillators read as a field of lines) and
 * Keys (bars cut to a shape), t running 0 to 1 over one loop (plan 76 W4.2). The reorganized canvas's are the first
 * canvas's, unchanged, so these are the first port's: Keys takes the port's `img` for a letter's outline. Band and
 * Capsules are `../waveOrganism.js`. */
/* eslint-disable */
import { N, C, numOf, hash, getField, buildPath, keepPoints, ext, PALETTES, TAU, r2 } from './core.js'
import { roll } from './roll.js'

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
  function keys(props, t, img) { // the port's one change: a letter's outline comes in as `img.rings` (getField below)
    props = roll('keys', props);
    var m = motionBase(props, 'paper on ink'), num = m.num, clamp = m.clamp, p = m.p;
    var rows = clamp(Math.round(num('rows', 2)), 1, 6), bars = clamp(Math.round(num('bars', 5)), 1, 24), size = clamp(num('size', 1), 0.3, 2);
    var mn = clamp(num('min', 0.08), 0, 1), mx = clamp(num('max', 0.85), 0, 1), spread = num('spread', 0.12), rowPhase = num('rowPhase', 0.5);
    var stagger = rows > 1 ? num('stagger', 0.5) : 0, anchor = p.anchor || 'left', typed = p.letter ? String(p.letter).trim() : '', d = '', clip = null, bounds = null, ea, eb, i;
    var shape = typed ? 'letter' : (!p.shape || p.shape === 'letter' ? 'rectangle' : p.shape); // a typed letter is the shape; an empty box leaves it to the list
    var sl = Math.tan(clamp(num('angle', 0), -75, 75) * Math.PI / 180);
    if (shape === 'letter') {
      bounds = getField({ shape: 'letter', letter: typed, font: p.letterFont, weight: num('letterWeight', 900), stretch: num('letterStretch', 1), lean: num('letterLean', 0), shiftX: num('letterX', 0), shiftY: num('letterY', 0), size: 0.75 * size, breakUp: 0, pattern: 1, depth: 0, levels: 1, contrast: 1 }, img || null).bounds;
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

export { wave, keys, motionBase }
