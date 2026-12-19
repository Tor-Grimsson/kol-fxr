/* LINE SWELL, THE SWELL FAMILY — parallel lines whose weight follows a shape (plan 76 W4.2): the gen effects (`vals` for
 * sun, blinds, steps, keys, hex, ridge, glyph, pulse and the three image effects; `swell` for telescope, taper, dash
 * and the two piano effects, on direct values), the gradient over any of the 13, the first canvas's `master` (the
 * Swell form fxr's saved files use), the variations and reference marks a sheet is made of, and the reference studies.
 * From the reorganized canvas's `line-swell.js`, verbatim, less its canvas workarounds: no sheet tile, reference mark or
 * gradient offset is resolved in here (`SHEET_BASE` and the offsets are gone; a tile's values are loaded by the caller,
 * `../tiles.js`), nothing is kept in the browser's storage, no control is renamed on the way in. */
/* eslint-disable */
import { C, PRESETS, INK, GROUND, STYLES, numOf, hash, buildPath, seat, ext, PALETTES, rnd2, colorOf, lastGradR } from './core.js'
import { roll } from './roll.js'
import { warp, pinch } from './line.js'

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
  function vals(props, name, img) {
    var base = PRESETS[name] || PRESETS.Sun, s = {}, k;
    props = props || {};
    for (k in base) { var p = props[k]; s[k] = p === undefined || p === null || p === '' ? base[k] : (typeof base[k] === 'number' ? +p : p); }
    // the port's: a reference mark's stepped field, which the canvas set from inside (a sheet tile's values carry it here)
    if (!('depth' in base) && props.depth !== undefined && props.depth !== '') s.depth = +props.depth;
    if (!('levels' in base) && props.levels !== undefined && props.levels !== '') s.levels = +props.levels;
    // the port's: a mark drawn from a picture (Labs' Source) brings the picture boards' contrast, which its own settings lack
    if (!('contrast' in base) && props.contrast !== undefined && props.contrast !== '') s.contrast = +props.contrast;
    // The image board's preset tweak: anything but custom overrides the style sliders. Effect, view, contrast, angle stay live.
    var style = s.shape === 'image' && props.preset && props.preset !== 'custom' ? STYLES[props.preset] : null;
    if (style) for (k in style) s[k] = style[k];
    s.amp = Math.min(40, Math.max(-40, +props.amplitude || 0)); // the image boards' amplitude slider: how many line spacings a line climbs where the image is darkest, on top of shift
    s.grad = props.grad;
    // one colour model (plan 76): a palette, or custom; a row saved before there was a palette keeps its own two colours
    var first = props.palette === undefined, c = first ? { ink: props.ink || base.ink, ground: props.ground || base.ground } : colorOf(props, { ink: INK, ground: GROUND }, base);
    s.ink = c.ink; s.ground = c.ground;
    if (s.darkAreas) s.thickPart = s.darkAreas === 'thin' ? 'outside' : 'inside';
    s.first = first;
    // the port's: motion (plan 104 3.2), the offset the other marks have (numOf), on the values drawn
    var mo = props.motion && props.motion !== 'off' ? props.motion : null;
    if (mo === 'amplitude') s.amp = numOf(props)('amplitude', 0);
    else if (mo && typeof s[mo] === 'number') {
      var q = {}; q[mo] = s[mo]; q.motion = mo; q.motionKind = props.motionKind; q.motionAmount = props.motionAmount; q.motionT = props.motionT;
      var mv = numOf(q)(mo, s[mo]);
      s[mo] = mo === 'thin' || mo === 'thick' || mo === 'effect' ? Math.min(1, Math.max(0, mv)) : mo === 'transition' ? Math.min(240, Math.max(0, mv)) : mo === 'contrast' ? Math.max(0, mv) : mv;
    }
    s.count = Math.max(1, Math.round(s.count));
    if (s.levels !== undefined) s.levels = Math.max(0, Math.round(s.levels));
    var d = '', src = '', original = s.view === 'original';
    try { d = buildPath(s, img); } catch (e) { d = ''; }
    var zoom = mo === 'scale' ? numOf(props)('scale', 1) : +props.scale; zoom = zoom > 0 && zoom !== 1 ? Math.min(4, Math.max(0.2, zoom)) : 1; // the image boards' scale slider: the whole mark, lines and all, drawn larger or smaller about the board's center
    return { d: d, rot: seat(!first && d && s.shape !== 'image' && !mo) + ' rotate(' + s.angle + ')' + (zoom !== 1 ? ' scale(' + zoom + ')' : ''), ink: s.ink, ground: s.ground, src: src, showOriginal: original };
  }
  function master(props, img, first) {
    props = roll('master', props);
    var p = props || {}, base = MASTER[p.preset] || MASTER.sun, vn = Math.round(+p.variant) || 0;
    if (vn > 0 && VARIANTS[p.preset]) base = ext(base, VARIANTS[p.preset][(vn - 1) % 24]); // a sheet tile as the base; offsets still apply
    var mrf = !first && vn > 12 && REFS[p.preset] ? REFS[p.preset][vn - 13] : null;
    if (mrf) base = ext(base, mrf[1]); // a reference mark as the base; the board's offsets still apply
    if (!first && !mrf && vn > 0 && MASTER_SHEET[p.preset]) { // a sheet tile here is a set of offsets; they add to the board's own
      var mq = masterVariant(p.preset, (vn - 1) % 12 + 1), raw = function (k, d) { var v = p[k]; return v === undefined || v === null || v === '' || isNaN(+v) ? d : +v; };
      p = ext(p);
      if (mq.shape && (!p.shape || p.shape === 'preset')) p.shape = mq.shape;
      if (mq.ends && (!p.ends || p.ends === 'preset')) p.ends = mq.ends;
      p.density = raw('density', 1) * (mq.density || 1);
      ['angle', 'thin', 'thick', 'dash'].forEach(function (k) { p[k] = raw(k, 0) + (mq[k] || 0); });
    }
    var s = ext(base);
    s.first = !!first;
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
    else if (first) { s.ink = base.ink; s.ground = base.ground; } // the first canvas: the preset's own colours
    else { s.ink = INK; s.ground = GROUND; } // palette preset
    s.grad = p.grad;
    var d = '', src = '', original = s.view === 'original';
    try { d = buildPath(s, img); } catch (e) { d = ''; }
    // where the solid cut sits on the board, for the two drag handles
    var cth = s.angle * Math.PI / 180, cph = s.solidTurn * Math.PI / 180, cR = 280 * s.size, clim = (s.solid * 2 - 1) * cR, cnx = Math.cos(cth + cph), cny = Math.sin(cth + cph);
    var cut = { on: s.solid > 0, nx: cnx, ny: cny, fx: cnx * clim, fy: cny * clim, R: cR, theta: s.angle, solid: s.solid, turn: s.solidTurn,
      presetSolid: base.solid || 0, presetTurn: base.solidTurn || 0, hx: 600 + cnx * clim, hy: 400 + cny * clim, tx: 600 + cnx * clim - cny * 110, ty: 400 + cny * clim + cnx * 110 };
    return { d: d, rot: seat(!first && d && s.shape !== 'image' && s.shape !== 'wave' && !(s.solid > 0) && !(p.motion && p.motion !== 'off')) + ' rotate(' + s.angle + ')', ink: s.ink, ground: s.ground, src: src, showOriginal: original, cut: cut };
  }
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
  var SHEET_OF = { sun: 'Sun', blinds: 'Blinds', steps: 'Steps', keys: 'Keys', hex: 'Hex', ridge: 'Ridge', glyph: 'Glyph', pulse: 'Pulse', lines: 'Image', relief: 'Relief', inverted: 'Inverted' };
  var KIND_OF = {}; (function () { for (var sk in SHEET_OF) KIND_OF[SHEET_OF[sk]] = sk; })();
  function presetVariant(kind, n, from) {
    var base = from, q = {}; // the effect's own settings, as they stand
    if (n === 1) return q;
    var seed = kind.charCodeAt(0) + kind.length * 7, h = function (j) { return hash(n, j, seed); };
    var pick = function (list, j) { return list[Math.floor(h(j) * list.length) % list.length]; };
    var lim = function (v, a, b) { return v < a ? a : v > b ? b : v; };
    var set = function (k, v) { if (v !== base[k]) q[k] = v; };
    var img = base.shape === 'image';
    if (base.shape === 'letter') set('letter', pick(['S', 'R', 'A', 'K', 'G', 'B', 'E', 'M'], 1));
    else if (!img) { var turn = ['circle', 'hexagon', 'ring', 'peak', 'split'], at = Math.max(0, turn.indexOf(base.shape)); set('shape', turn[(at + n - 1) % turn.length]); } // every shape in turn, starting from the board's own, so none piles up
    set('count', Math.max(2, Math.round(base.count * (0.6 + 0.9 * h(2)))));
    set('angle', (base.angle + pick([0, 0, 0, 45, 90, 135], 3)) % 180);
    var thin = lim(rnd2(base.thin + (h(4) - 0.5) * 0.2), 0, 1);
    set('thin', thin);
    set('thick', base.thin === base.thick ? thin : lim(rnd2(base.thick + (h(5) - 0.5) * 0.3), thin, 1)); // an even-weight preset stays even
    set('transition', base.transition > 0 ? Math.round(base.transition * (0.4 + 1.4 * h(6))) : h(6) < 0.3 ? Math.round(20 + 60 * h(7)) : 0);
    if (base.shift !== 0) set('shift', rnd2(base.shift * (0.5 + h(8))));
    if (h(9) < 0.25) set('ends', base.ends === 'round' ? 'square' : 'round');
    if (base.breakUp > 0) set('pattern', base.pattern + Math.floor(h(10) * 20));
    if (img) { set('contrast', lim(rnd2(base.contrast + (h(11) - 0.5) * 1.2), 0.5, 3)); set('levels', base.levels ? pick([base.levels, 2, 3, 4, 5], 12) : pick([0, 0, 3, 5], 12)); }
    return q;
  }
  var MASTER_SHEET = { telescope: 1, taper: 1, dash: 1 }, PIANO_NAME = { half: 'piano-shape-half', piano: 'piano-shape' };
  function masterVariant(kind, n) {
    var q = {};
    if (n === 1) return q;
    var seed = kind.charCodeAt(0) + kind.length * 7, h = function (j) { return hash(n, j, seed); };
    var pick = function (list, j) { return list[Math.floor(h(j) * list.length) % list.length]; };
    var set = function (k, v, off) { if (v !== off) q[k] = v; };
    set('shape', pick(['preset', 'preset', 'circle', 'hexagon', 'diamond', 'triangle', 'ring', 'peak'], 1), 'preset');
    set('density', Math.round((0.6 + 0.9 * h(2)) * 20) / 20, 1);
    set('angle', pick([0, 0, 45, 90, -45], 3), 0);
    set('thin', rnd2((h(4) - 0.5) * 0.2), 0);
    set('thick', rnd2((h(5) - 0.5) * 0.3), 0);
    if (kind === 'dash') set('dash', pick([0, -15, 15, 30, 60], 6), 0);
    if (h(7) < 0.25) q.ends = MASTER[kind].ends === 'round' ? 'square' : 'round';
    return q;
  }
  var REFS = { blinds: [['ref-01, Swell, blinds broken up', { angle: 90, count: 15, thick: 0.4, ends: 'round', breakUp: 0.4, pattern: 3, size: 0.95 }], ['ref-14, Swell, blinds', {}], ['ref-24, Swell, blinds with a shifted core', { levels: 2, depth: 0.45, count: 9, thin: 0.5, thick: 0.5, shift: 0.9, transition: 22 }], ['ref-25, Swell, bars with hairlines', { shape: 'hexagon', size: 0.8, length: 'frame', thin: 0.1, thick: 0.78, transition: 14, count: 14, ink: '#0a1fff', ground: '#f1f1f1' }]], keys: [['ref-02, Swell, keys', {}]], steps: [['ref-03, Swell, steps', { count: 3 }], ['ref-04, Swell, steps on a peak', { shape: 'peak', size: 0.8, count: 6, thin: 0.45, thick: 0.45, shift: -0.4, transition: 0, ink: '#e5303f', ground: '#111111' }], ['ref-22, Swell, steps, two bars', { count: 2, angle: 160, transition: 170 }]], glyph: [['ref-05, Swell, glyph', {}]], hex: [['ref-06, Swell, hex', {}]], taper: [['ref-07, Swell, taper', { angle: 155, count: 18, thick: 0.75 }]], sun: [['ref-09, Swell, sun', {}], ['ref-11, Swell, sun full width', { length: 'frame', count: 9, thin: 0.06, thick: 0.6, pattern: 9, size: 0.8, ink: '#e30613', ground: '#f6f6f6' }], ['ref-20, Swell, sun reversed', { count: 8, thin: 0.06, thick: 0.6, pattern: 11, ink: '#ffffff', ground: '#000000' }]], telescope: [['ref-16, Swell, telescope on a diamond', { angle: 90, shape: 'diamond', size: 0.8, length: 'shape', levels: 2, depth: 0.55, thin: 0.3, thick: 0.85, count: 15, ink: '#111111', ground: '#ffffff' }], ['ref-21, Swell, telescope on a peak', { angle: 90, shape: 'peak', size: 0.8, length: 'shape', levels: 3, depth: 0.5, thin: 0.12, thick: 0.7, count: 11 }], ['ref-27, Swell, telescope upright', { angle: 90, size: 1, depth: 0.8, levels: 4, thin: 0.12, thick: 0.95, count: 20, ink: '#f4f1e8', ground: '#000000' }], ['ref-28, Swell, telescope on a diamond, dark on light', { angle: 90, shape: 'diamond', size: 1, depth: 0.7, levels: 3, thin: 0.25, thick: 0.9, count: 20, ink: '#111111', ground: '#f1ede2' }]], ridge: [['ref-17, Swell, ridge with soft bumps', { count: 12, thin: 0.14, thick: 0.6, transition: 36, curve: 'swell', breakUp: 0.6, pattern: 4, ink: '#ffffff', ground: '#0a1fff' }], ['ref-19, Swell, ridge', {}], ['ref-23, Swell, ridge in a circle', { breakUp: 0, size: 0.72, count: 7, thin: 0.05, thick: 0.75, length: 'shape', overhang: 70, transition: 40, ink: '#111111', ground: '#e8e0d6' }]] };
  // The gradient (plan 76 4.3): any of the 13 gen effects on its own direct values, with a linear ramp laid over it from
  // the plain filled shape to the full effect. `preset` names the effect; its settings are the props themselves.
  function gradient(props, img) {
    var p = props || {}, name = p.preset || 'blinds', kind = name === 'piano-shape-half' ? 'half' : name === 'piano-shape' ? 'piano' : name;
    var lim = function (v, d) { v = +v; return isNaN(v) ? d : v < 0 ? 0 : v > 100 ? 100 : v; };
    var g = { angle: (p.gradientAngle !== undefined ? +p.gradientAngle : +p.direction) || 0, start: lim(p.start, 30) / 100, end: lim(p.end, 70) / 100 }, q = ext(p, { grad: g }), v;
    v = SHEET_OF[kind] ? vals(q, SHEET_OF[kind], img) : swell(q, MASTER[kind] ? kind : 'half', img);
    // where the two stops sit on the board, for its drag handles
    var gradR = lastGradR(), at = /translate\(([-\d.]+) ([-\d.]+)\)/.exec(v.rot || ''), cx = at ? +at[1] : 600, cy = at ? +at[2] : 400, th = g.angle * Math.PI / 180, ux = Math.cos(th), uy = Math.sin(th);
    v.gradAt = { cx: cx, cy: cy, R: gradR, x0: cx + ux * (2 * g.start - 1) * gradR, y0: cy + uy * (2 * g.start - 1) * gradR, x1: cx + ux * (2 * g.end - 1) * gradR, y1: cy + uy * (2 * g.end - 1) * gradR };
    return v;
  }
  // One effect of master()'s five (telescope, taper, dash, piano-shape-half, piano-shape) on DIRECT values (plan 76 4.2,
  // the ticket's recommendation, taken): every control is the value drawn, not an offset from a hidden preset, so the
  // shared controls take one range on every effect. The effect's own settings (MASTER[kind]) fill what is not set; at
  // those settings it draws what master() draws for that preset with every offset at zero, string for string.
  function swell(props, kind, img) {
    var p = props || {}, base = MASTER[kind] || MASTER.sun, s = ext(base), num = numOf(p);
    var clamp = function (v, a, b) { return v < a ? a : v > b ? b : v; };
    var pickOr = function (k) { return p[k] === undefined || p[k] === null || p[k] === '' || p[k] === 'preset' ? base[k] : p[k]; };
    s.darkAreas = undefined;
    s.shape = p.source === 'image' ? 'image' : p.source === 'wave' ? 'wave' : pickOr('shape');
    if (p.letter && String(p.letter).trim() && s.shape !== 'image' && s.shape !== 'wave') { s.letter = String(p.letter).trim(); s.shape = 'letter'; } // a typed letter is the shape
    s.size = clamp(num('size', base.size), 0.1, 1.6);
    s.font = p.letterFont; s.weight = num('letterWeight', 900); s.stretch = num('letterStretch', 1); s.lean = num('letterLean', 0); s.shiftX = num('letterX', 0); s.shiftY = num('letterY', 0);
    s.breakUp = clamp(num('breakUp', base.breakUp), 0, 0.8);
    s.pattern = Math.round(num('pattern', base.pattern));
    s.depth = clamp(num('depth', base.depth), 0, 1);
    s.levels = p.levels === undefined || p.levels === null || p.levels === '' || p.levels === 'preset' ? base.levels : p.levels === 'smooth' ? 0 : Math.max(0, Math.round(+p.levels) || 0);
    if (p.invert === true || p.invert === 'true') s.thickPart = base.thickPart === 'outside' ? 'inside' : 'outside';
    s.contrast = num('contrast', 1.4); s.effect = clamp(num('effect', 1), 0, 1); s.view = 'effect';
    if (s.shape === 'wave') s.waveAt = waveField(p, num, clamp, s.depth, s.levels);
    s.count = clamp(Math.round(num('count', base.count)), 1, 160);
    s.angle = ((num('angle', base.angle) % 180) + 180) % 180;
    s.thin = clamp(num('thin', base.thin), 0, 1);
    s.thick = clamp(num('thick', base.thick), 0, 1);
    s.length = pickOr('length'); s.ends = pickOr('ends'); s.curve = pickOr('curve'); s.growFrom = pickOr('growFrom');
    s.overhang = Math.max(0, Math.round(num('overhang', base.overhang)));
    s.transition = clamp(num('transition', base.transition), 0, 240);
    s.shift = num('shift', base.shift);
    s.taper = clamp(num('taper', base.taper || 0), -1, 1);
    s.dash = Math.max(0, Math.round(num('dash', base.dash || 0)));
    s.solid = clamp(num('solid', base.solid || 0), 0, 1);
    s.solidTurn = num('solidTurn', base.solidTurn || 0);
    s.solidGap = Math.max(0, Math.round(num('solidGap', base.solidGap || 0)));
    s.keys = clamp(num('keys', base.keys || 0), 0, 1);
    s.keysFrom = pickOr('keysFrom') || 'start';
    var c = colorOf(p, { ink: INK, ground: GROUND }, base);
    s.ink = c.ink; s.ground = c.ground;
    s.grad = p.grad;
    var d = '';
    try { d = buildPath(s, img); } catch (e) { d = ''; }
    // where the solid cut sits on the board, for its two drag handles (master's, on the direct values)
    var cth = s.angle * Math.PI / 180, cph = s.solidTurn * Math.PI / 180, cR = 280 * s.size, clim = (s.solid * 2 - 1) * cR, cnx = Math.cos(cth + cph), cny = Math.sin(cth + cph);
    var cut = { on: s.solid > 0, nx: cnx, ny: cny, fx: cnx * clim, fy: cny * clim, R: cR, theta: s.angle, solid: s.solid, turn: s.solidTurn,
      hx: 600 + cnx * clim, hy: 400 + cny * clim, tx: 600 + cnx * clim - cny * 110, ty: 400 + cny * clim + cnx * 110 };
    return { d: d, rot: seat(d && s.shape !== 'image' && s.shape !== 'wave' && !(s.solid > 0) && !(p.motion && p.motion !== 'off')) + ' rotate(' + s.angle + ')', ink: s.ink, ground: s.ground, cut: cut };
  }
  var GRAD_TILES = ['sun', 'blinds', 'steps', 'keys', 'hex', 'ridge', 'glyph', 'pulse', 'telescope', 'taper', 'dash', 'piano-shape-half', 'piano-shape'];
  var GRAD_DIRS = [0, 45, 90, 135, 180, 225, 270, 315], GRAD_STOPS = [[20, 60], [35, 65], [50, 90]];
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

export { MASTER, VARIANTS, SHEET_OF, KIND_OF, REFS, GRAD_TILES, vals, master, swell, gradient, presetVariant, masterVariant, sw, STUDIES, studies, waveField }
