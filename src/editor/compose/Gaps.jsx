/* HOW FAR APART TWO LAYERS ARE (plan 106 7.2, Figma's Option): a line across each gap between their edges with its
 * length in px. Apart on an axis, the one gap between them; overlapping on it, the distance of both edges. */
const spans = (a0, a1, b0, b1) => (b0 >= a1 ? [[a1, b0]] : b1 <= a0 ? [[b1, a0]] : [[Math.min(a0, b0), Math.max(a0, b0)], [Math.min(a1, b1), Math.max(a1, b1)]])
  .filter(([p, q]) => q - p > 0.5)
/* where the line across runs: the middle of what they share on the other axis, else the selected one's middle */
const across = (a0, a1, b0, b1) => { const p = Math.max(a0, b0), q = Math.min(a1, b1); return q > p ? (p + q) / 2 : (a0 + a1) / 2 }

export default function Gaps({ a, b, scale }) {
  const k = 1 / (scale || 1)
  const y = across(a.y, a.y + a.h, b.y, b.y + b.h), x = across(a.x, a.x + a.w, b.x, b.x + b.w)
  const lines = [
    ...spans(a.x, a.x + a.w, b.x, b.x + b.w).map(([p, q]) => ({ left: p, top: y - k / 2, width: q - p, height: k, n: q - p })),
    ...spans(a.y, a.y + a.h, b.y, b.y + b.h).map(([p, q]) => ({ left: x - k / 2, top: p, width: k, height: q - p, n: q - p })),
  ]
  return lines.map(({ n, ...box }, i) => (
    <div key={i} data-gap={Math.round(n)} className="pointer-events-none absolute z-100 flex items-center justify-center bg-accent-primary" style={box}>
      <span className="shrink-0 rounded-(--kol-radius-4) bg-accent-primary px-1 whitespace-nowrap" style={{ transform: `scale(${k})`, color: 'var(--kol-accent-on-primary)', fontFamily: 'var(--kol-font-family-sans)', fontSize: 10, lineHeight: '16px' }}>{Math.round(n)}</span>
    </div>
  ))
}
