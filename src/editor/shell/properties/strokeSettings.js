import { BRUSH_DEFAULT, DYNAMIC_DEFAULT, brushOf, canModeStroke, dynamicOf, joinOf, miterAngleOf, miterLimitOf, newSeed, pathEndsOf, strokeModeOf } from '../../compose/stroke.js'
import { flipWidths, profileKey, profileSamples, profileWidths } from '../../compose/vector/widthOutline.js'

/* THE STROKE SETTINGS WINDOW'S VALUES AND WRITES (plan 59 W2.2), read from and written to the layer's own fields so the
   window, the rail and the canvas tools never keep a second copy:
     style    the dash (and a round cap for dots), as the real Stroke panel stores it
     join     strokeLinejoin; miter the angle shown for strokeMiterlimit
     profile  the path's `widths`, the same the Variable width tool writes (null on a layer that draws no widths)
     ends     strokeStart / strokeEnd on an open path (null elsewhere)
     mode     strokeMode, the tab (plan 61 W5), null on a layer whose stroke is not drawn from a centre line; dynamic and
              brush the two modes' settings (strokeDynamic, strokeBrush), each given its own stored seed when first picked */
const DASH_FOR_STYLE = { Solid: '', Dashed: '8 6', Dotted: '2 6' }
const styleFromDash = (dash, cap) => (!dash ? 'Solid' : cap === 'round' && /^[0-2]\s+[3-9]/.test(dash) ? 'Dotted' : 'Dashed')
const isPath = (l) => l.type === 'path' && (l.nodes?.length ?? 0) >= 2

export function strokeWindowValue(l) {
  const sw = l.strokeWidth ?? 0
  const samples = isPath(l) ? profileSamples(l.nodes, !!l.closed, l.widths, sw) : null
  return {
    style: styleFromDash(l.strokeDasharray, l.strokeLinecap ?? 'butt'),
    join: joinOf(l),
    miter: miterAngleOf(l.strokeMiterlimit ?? 4),
    profile: samples && { key: profileKey(samples), samples },
    ends: isPath(l) && !l.closed ? pathEndsOf(l) : null,
    mode: canModeStroke(l) ? strokeModeOf(l) : null,
    dynamic: dynamicOf(l),
    brush: brushOf(l),
  }
}

export function strokeWindowPatch(l, { style, join, miter, profile, flip, ends, mode, dynamic, brush }) {
  if (mode) {
    return {
      strokeMode: mode,
      ...(mode === 'dynamic' && !l.strokeDynamic ? { strokeDynamic: { ...DYNAMIC_DEFAULT, seed: newSeed() } } : {}),
      ...(mode === 'brush' && !l.strokeBrush ? { strokeBrush: { ...BRUSH_DEFAULT, seed: newSeed() } } : {}),
    }
  }
  if (dynamic) return { strokeDynamic: { ...dynamicOf(l), ...dynamic } }
  if (brush) return { strokeBrush: { ...brushOf(l), ...brush } }
  if (style) {
    const cap = l.strokeLinecap ?? 'butt'
    return { strokeDasharray: DASH_FOR_STYLE[style], strokeLinecap: style === 'Dotted' ? 'round' : cap === 'round' ? 'butt' : cap }
  }
  if (join) return { strokeLinejoin: join }
  if (miter != null) return { strokeMiterlimit: Math.round(miterLimitOf(miter) * 1000) / 1000 }
  if (profile) return { widths: profileWidths(l.nodes, !!l.closed, profile, l.strokeWidth ?? 0) }
  if (flip) return { widths: flipWidths(l.nodes, !!l.closed, l.widths) }
  if (ends) return { strokeStart: ends[0], strokeEnd: ends[1] }
  return {}
}
