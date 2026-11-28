// Atlas cube pattern — the engine behind "Pattern 06" on the Atlas Cube Motion canvas
// (https://claude.ai/artifact/G64pR5zu9ktkbtNQFSoD9x). Framework-free: pure math + one canvas draw.
//
//   const state = createState();
//   each frame: step(state, dtSeconds, params); draw(ctx, state, params, { width, height });
//
// Time model: three accumulators, all advanced by dt × speed, so any param can change mid-run without a jump.
//   t     — clock in seconds (breath + node pulse read it)
//   front — wave position, in grid rows (×1.6 rows/s, sign = direction)
//   shift — grid scroll, in grid rows (× scroll rows/s, + down, − up)
// Everything else is derived per frame from params, so the draw is a pure function of (state, params, size).

export const PARAMS = [
  { key: 'playing',   section: null,     type: 'boolean', default: true },
  { key: 'speed',     section: 'Motion', type: 'range', min: 0,    max: 2,   step: 0.05, default: 0.85 },
  { key: 'direction', section: 'Motion', type: 'enum',  options: ['down', 'up'], default: 'down' },
  { key: 'scroll',    section: 'Motion', type: 'range', min: -1.5, max: 1.5, step: 0.05, default: -0.3 },
  { key: 'cubes',     section: 'Shape',  type: 'range', min: 3,    max: 24,  step: 0.5,  default: 4.5 },
  { key: 'margin',    section: 'Shape',  type: 'range', min: 0,    max: 400, step: 4,    default: 148, unit: 'px' },
  { key: 'spin',      section: 'Shape',  type: 'range', min: 0,    max: 360, step: 15,   default: 0,   unit: '°' },
  { key: 'breath',    section: 'Shape',  type: 'range', min: 0,    max: 0.1, step: 0.005, default: 0.035 },
  { key: 'sweep',     section: 'Wave',   type: 'range', min: 0,    max: 4,   step: 0.1,  default: 3.5 },
  { key: 'spacing',   section: 'Wave',   type: 'range', min: 0,    max: 8,   step: 0.25, default: 0 },
  { key: 'nodes',     section: 'Nodes',  type: 'boolean', default: true },
  { key: 'nodeSize',  section: 'Nodes',  type: 'range', min: 4,    max: 40,  step: 1,    default: 14,  unit: 'px' },
  { key: 'pulse',     section: 'Nodes',  type: 'range', min: 0,    max: 1,   step: 0.05, default: 0.35 },
];

export const DEFAULTS = Object.fromEntries(PARAMS.map(p => [p.key, p.default]));

// Fixed constants of the look (not exposed in the canvas; expose them if fxr wants them).
const WAVE_ROWS_PER_S = 1.6;   // wave travel speed at speed 1
const GROW = 6;                // rows a cube takes to grow from point to full cell
const BREATH_PERIOD = 6;       // seconds per breath
const NODE_WAVE_RATE = 1.6;    // node pulse wave, radians/s
const NODE_WAVE_PITCH = 140;   // px per radian along x + y (the diagonal)
const LINE = 4;                // grid line weight, px
const INK = '#000000', GROUND = '#ffffff';

export function createState() { return { t: 0, front: 0, shift: 0 }; }

export function step(state, dt, params) {
  const p = { ...DEFAULTS, ...params };
  if (!p.playing) return state;
  const dir = p.direction === 'up' ? -1 : 1;
  state.t += dt * p.speed;
  state.front += dt * p.speed * WAVE_ROWS_PER_S * dir;
  state.shift += dt * p.speed * p.scroll;
  return state;
}

const ease = x => x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x);          // smoothstep
const easeOut = x => x <= 0 ? 0 : x >= 1 ? 1 : 1 - Math.pow(1 - x, 3);   // cubic out
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const mod = (a, n) => ((a % n) + n) % n;

// Pointy-top hexagon, half-width w, vertical radius a; vertices clockwise from the top.
const verts = (w, a) => [[0, -a], [w, -a / 2], [w, a / 2], [0, a], [-w, a / 2], [-w, -a / 2]];

function cube(ctx, cx, cy, w, a, rot) {
  const v = verts(w, a), c = Math.cos(rot), s = Math.sin(rot);
  const p = v.map(q => [cx + q[0] * c - q[1] * s, cy + q[0] * s + q[1] * c]);
  ctx.beginPath(); ctx.moveTo(p[0][0], p[0][1]);
  for (let i = 1; i < 6; i++) ctx.lineTo(p[i][0], p[i][1]);
  ctx.closePath();
  // The Y of the top face: centre to upper-right, upper-left and bottom.
  ctx.moveTo(cx, cy); ctx.lineTo(p[1][0], p[1][1]);
  ctx.moveTo(cx, cy); ctx.lineTo(p[5][0], p[5][1]);
  ctx.moveTo(cx, cy); ctx.lineTo(p[3][0], p[3][1]);
  ctx.stroke();
}

export function draw(ctx, state, params, { width = 1440, height = 2034 } = {}) {
  const p = { ...DEFAULTS, ...params };
  // Geometry: `cubes` whole cubes across the band between the margins.
  const M = p.margin, BAND = width - 2 * M;
  const W = BAND / (2 * p.cubes);          // hex half-width
  const A = 2 * W / Math.sqrt(3);          // hex vertical radius (= edge length)
  const ROW = 1.5 * A;                     // row pitch; the lattice repeats every 2 rows
  const SPIN = p.spin * Math.PI / 180;
  const PERIOD = GROW + p.spacing;         // wave train: a new wave every PERIOD rows

  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = GROUND; ctx.fillRect(0, 0, width, height);

  // Breath: uniform scale about the frame centre, 1 → 1 + breath → 1 over BREATH_PERIOD.
  const k = 1 + p.breath * (0.5 - 0.5 * Math.cos(state.t * Math.PI * 2 / BREATH_PERIOD));
  ctx.translate(width / 2, height / 2); ctx.scale(k, k); ctx.translate(-width / 2, -height / 2);
  ctx.strokeStyle = INK; ctx.lineJoin = 'round'; ctx.lineCap = 'round';

  // Scroll: draw rows on screen at r·ROW + (shift mod 2 rows); R = r − rowBase is the cell's grid identity,
  // so a cell keeps its wave phase while it moves. Seamless top to bottom because the lattice period is 2 rows.
  const shiftPx = state.shift * ROW;
  const shift = mod(shiftPx, 2 * ROW);
  const rowBase = Math.round((shiftPx - shift) / ROW);
  const rMin = Math.floor((-A * 2 - shift - height * p.breath) / ROW) - 1;
  const rMax = Math.ceil((height + A * 2 - shift + height * p.breath) / ROW) + 1;
  const up = p.direction === 'up';
  const nodes = new Map();

  for (let r = rMin; r <= rMax; r++) {
    const R = r - rowBase;
    const y = r * ROW + shift;
    const off = mod(r, 2) ? W : 0;                       // odd rows offset by half a cube
    for (let c = -1; c <= p.cubes + 1; c++) {
      const x = M + W + c * 2 * W + off;
      if (x - W < M - 0.5 || x + W > width - M + 0.5) continue;   // whole cubes only, inside the margins
      ctx.lineWidth = LINE;
      cube(ctx, x, y, W, A, 0);
      if (p.nodes) for (const v of verts(W, A).concat([[0, 0]])) {
        const nx = x + v[0], ny = y + v[1];
        nodes.set(Math.round(nx) + ',' + Math.round(ny), [nx, ny]);
      }
      // Sweep: the wave front bends across the row on an ease curve — left leads, right trails by up to `sweep` rows.
      const lag = p.sweep * ease(clamp((x - M) / BAND, 0, 1));
      const pos = up ? -R : R;
      // u = how far this cell is into its current wave, in rows; the train repeats every PERIOD rows.
      const u = mod(state.front - pos - lag, PERIOD);
      if (u <= 0 || u >= GROW) continue;                 // between waves (spacing > 0): cell rests as plain grid
      const grow = easeOut(u / GROW);                    // 0 → 1; at 1 the cube sits exactly on the grid cell
      const dot = 1 - ease(grow / 0.15);                 // the seed point shrinks away as the cube opens
      if (dot > 0) {
        ctx.globalAlpha = dot;
        ctx.beginPath(); ctx.arc(x, y, 6 * dot, 0, Math.PI * 2); ctx.fillStyle = INK; ctx.fill();
        ctx.globalAlpha = 1;
      }
      ctx.lineWidth = 2 + 2 * grow;                      // 2 px → the grid's 4 px as it lands
      cube(ctx, x, y, W * grow, A * grow, SPIN * (1 - grow));   // spin unwinds to 0 as it lands
    }
  }

  // Nodes (from Geo / BW 4, inverted for a white ground): a circle on every intersection, ground fill over the
  // lines, ink ring; a diagonal sine wave swells them by up to `pulse`, and a dot fades in past 60 % of the crest.
  if (p.nodes) {
    ctx.lineWidth = 2;
    for (const [nx, ny] of nodes.values()) {
      const wave = Math.max(0, Math.sin(state.t * NODE_WAVE_RATE - (nx + ny) / NODE_WAVE_PITCH));
      const rad = p.nodeSize * (1 + p.pulse * wave * wave);
      ctx.beginPath(); ctx.arc(nx, ny, rad, 0, Math.PI * 2);
      ctx.fillStyle = GROUND; ctx.fill(); ctx.strokeStyle = INK; ctx.stroke();
      if (wave > 0.6) {
        ctx.globalAlpha = (wave - 0.6) / 0.4;
        ctx.beginPath(); ctx.arc(nx, ny, p.nodeSize * 0.25, 0, Math.PI * 2); ctx.fillStyle = INK; ctx.fill();
        ctx.globalAlpha = 1;
      }
    }
  }
}
