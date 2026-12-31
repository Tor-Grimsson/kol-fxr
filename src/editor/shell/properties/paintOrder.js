/* THE ORDER OF A LAYER'S FILLS AND STROKES (plan 120, 2.2). A layer's own fill or stroke is the bottom row of its list
   and `fills` / `strokes` are the rows above it, bottom first (compose/paintSlot.js names the places). A drag moves a
   row anywhere in the list, the own place included, so the order is read and written here as one list of slots:
   'fill', 'fills:0', 'fills:1' for a fill, 'stroke', 'strokes:0' for a stroke. The stroke's weight, position and sides
   are the layer's and are not part of a row. */
const OWN = {
  fills: { slot: 'fill', color: 'color', opacity: 'fillOpacity', hidden: 'fillHidden', paint: 'fill', style: 'fillStyle' },
  strokes: { slot: 'stroke', color: 'stroke', opacity: 'strokeOpacity', hidden: 'strokeHidden', paint: 'strokePaint', style: 'strokeStyle' },
}

/* the list's slots, bottom first; a layer with no own fill (or stroke) has no list */
export function slotsOf(layer, list) {
  const own = OWN[list]
  if (!layer || (layer[own.color] == null && !layer[own.paint]?.type)) return []
  return [own.slot, ...(layer[list] ?? []).map((_, i) => `${list}:${i}`)]
}

/* `slots` with the one at `from` put at `to` */
export function movedSlots(slots, from, to) {
  const next = [...slots]
  next.splice(to, 0, ...next.splice(from, 1))
  return next
}

/* the patch that puts the layer's rows in the order of `slots` (bottom first, every slot of the list once); null when
   the order is the one it has or the slots are not the list's */
export function orderPatch(layer, list, slots) {
  const own = OWN[list], now = slotsOf(layer, list)
  if (slots.length !== now.length || now.some((s) => !slots.includes(s)) || slots.every((s, i) => s === now[i])) return null
  const row = (slot) => {
    if (slot !== own.slot) return layer[list][Number(slot.split(':')[1])]
    const r = { color: layer[own.color] ?? null, opacity: layer[own.opacity] ?? 1 }
    if (layer[own.hidden]) r.hidden = true
    if (layer[own.paint]) r.paint = layer[own.paint]
    /* a first fill's paint keeps its opacity on itself; in a row it is the row's (plan 126 1.2) */
    if (list === 'fills' && r.paint && typeof r.paint.opacity === 'number') { const { opacity, ...paint } = r.paint; r.opacity = opacity; r.paint = paint }
    if (layer[own.style]) r.style = layer[own.style]
    return r
  }
  const [bottom, ...rest] = slots.map(row)
  const patch = slots[0] === own.slot ? {} : {
    [own.color]: bottom.color ?? null, [own.opacity]: bottom.opacity ?? 1, [own.hidden]: !!bottom.hidden,
    /* a hidden row draws nothing; the own place draws its paint unless the paint itself is hidden */
    [own.paint]: bottom.paint ? { ...bottom.paint, ...(bottom.hidden ? { hidden: true } : null), ...(list === 'fills' && (bottom.opacity ?? 1) < 1 ? { opacity: bottom.opacity } : null) } : null, [own.style]: bottom.style,
  }
  return { ...patch, [list]: rest }
}
