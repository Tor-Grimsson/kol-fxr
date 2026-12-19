/* WHAT IS DRAWN OVER A GROUP'S LAYER (plan 106 2.1): the selection, its handles, path points and crop all speak the
 * layer's own coordinates, so for a layer inside groups they are drawn inside those groups' boxes, turned and mirrored
 * with them. `within` is tree.js containersOf; on the page it draws its children as they are. The box is the page's
 * size, so a drawing that fills it keeps its scale. `live`: it takes the presses (points, crop), else it lets them by. */
export default function InGroup({ within, live = false, children }) {
  return within.reduceRight((inner, c) => (
    <div style={{
      position: 'absolute', left: c.x ?? 0, top: c.y ?? 0, width: '100%', height: '100%', pointerEvents: live ? 'auto' : 'none',
      transformOrigin: `${(c.w ?? 0) / 2}px ${(c.h ?? 0) / 2}px`,
      transform: [c.rotation && `rotate(${c.rotation}deg)`, (c.flipX || c.flipY) && `scale(${c.flipX ? -1 : 1}, ${c.flipY ? -1 : 1})`].filter(Boolean).join(' ') || undefined,
    }}
    >
      {inner}
    </div>
  ), children)
}
