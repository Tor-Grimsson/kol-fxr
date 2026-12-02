/* LINE SWELL, A MARK IN A FRAME (plan 76 W4.4): the export frame's `exportMark`, the mark fitted to one of 9 ratios
 * (short side 1080), `fit` of the short side, in `foreground` on `surface` or clear, as one SVG string. From the
 * reorganized canvas, verbatim, less how it found its mark: the frame read the master's last settings out of the
 * browser's storage (or its own copy of them); here the caller hands it the drawn mark, `{ d, rot }`. A path of straight
 * edges is boxed point by point; one with curves (vortex's dots) is measured by the browser. */
/* eslint-disable */
import { INK, GROUND, r2 } from './core.js'

  var RATIOS = { '1:1': [1080, 1080], '4:5': [1080, 1350], '3:5': [1080, 1800], '9:16': [1080, 1920], '2:3': [1080, 1620], '5:4': [1350, 1080], '3:2': [1620, 1080], '5:3': [1800, 1080], '16:9': [1920, 1080] }; // short side 1080, from the export size table
  function markBox(d, rot) { // the mark's own box on the board. Straight-edged paths are measured point by point, so a turned mark is boxed tightly; anything with curves is measured by the browser.
    var mt = /translate\(([-\d.]+)[ ,]+([-\d.]+)\)/.exec(rot || ''), mr = /rotate\(([-\d.]+)\)/.exec(rot || ''), tx = mt ? +mt[1] : 0, ty = mt ? +mt[2] : 0, a = (mr ? +mr[1] : 0) * Math.PI / 180, ca = Math.cos(a), sa = Math.sin(a);
    if (!/[^MLZ\d\s.\-]/.test(d)) {
      var re = /(-?\d*\.?\d+)\s+(-?\d*\.?\d+)/g, m, x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
      while ((m = re.exec(d))) { var x = tx + m[1] * ca - m[2] * sa, y = ty + m[1] * sa + m[2] * ca; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
      if (x1 >= x0) return { x: x0, y: y0, width: x1 - x0, height: y1 - y0 };
    }
    var NS = 'http://www.w3.org/2000/svg', host = document.createElementNS(NS, 'svg'), g = document.createElementNS(NS, 'g'), g2 = document.createElementNS(NS, 'g'), pa = document.createElementNS(NS, 'path');
    host.setAttribute('style', 'position:absolute;left:-99999px;top:0;width:10px;height:10px'); g2.setAttribute('transform', rot || ''); pa.setAttribute('d', d);
    g2.appendChild(pa); g.appendChild(g2); host.appendChild(g); document.body.appendChild(host);
    try { return g.getBBox(); } finally { document.body.removeChild(host); }
  }
  function exportMark(mark, o) {
    o = o || {};
    var R = RATIOS[o.ratio] || RATIOS['1:1'], W = R[0], H = R[1], v = mark, from = 'mark';
    var fg = o.foreground || INK, sf = o.surface || GROUND, clear = o.transparent === true || o.transparent === 'true';
    if (!v || !v.d || v.d.length < 8) return { ok: false, from: from, W: W, H: H, d: 'M0 0', rot: '', innerT: '', fg: fg, surface: sf, clear: clear, svg: '' };
    var rot = v.rot || 'translate(600 400)', bb = markBox(v.d, rot), fit = Math.max(0.05, Math.min(1, +o.fit || 0.7));
    var s = fit * Math.min(W, H) / Math.max(bb.width, bb.height, 1e-6), cx = bb.x + bb.width / 2, cy = bb.y + bb.height / 2;
    var innerT = 'translate(' + W / 2 + ' ' + H / 2 + ') scale(' + Math.round(s * 10000) / 10000 + ') translate(' + r2(-cx) + ' ' + r2(-cy) + ')';
    var svg = '<svg xmlns="http://www.w3.org/2000/svg" width="' + W + '" height="' + H + '" viewBox="0 0 ' + W + ' ' + H + '">' + (clear ? '' : '<rect width="' + W + '" height="' + H + '" fill="' + sf + '"/>') +
      '<g transform="' + innerT + '"><g transform="' + rot + '"><path d="' + v.d + '" fill="' + fg + '"/></g></g></svg>';
    return { ok: true, from: from, W: W, H: H, d: v.d, rot: rot, innerT: innerT, fg: fg, surface: sf, clear: clear, svg: svg, box: bb, scale: s };
  }

export { RATIOS, markBox, exportMark }
