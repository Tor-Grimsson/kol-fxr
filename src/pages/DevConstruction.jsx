import { useState } from 'react'
import { Button } from '@kolkrabbi/kol-component'
import { ConstructionAnchor as Anchor, ConstructionScale, ConstructionDimension as Dimension, ConstructionForm as Form, ConstructionFrameLine as FrameLine, ConstructionGuide as Guide, ConstructionUnitBlock as UnitBlock } from '@kolkrabbi/kol-component'

/* #/dev/construction: the Atlas lockup's own construction drawn with fxr's six construction marks (plan 73 1.1), from
   the coordinates of Figma node 1182:45214 (_tmp/2026-11-29-plan73/atlas-measures.md), on the sheet's 1280 by 467. The
   two forms are the sheet picture's ink traced by potrace (the sheet's paths are not in this repo), so they show the
   lockup but are not measured. Zoom draws the same drawing at 50, 100 and 200 percent. Dev server only. */
const W = 1280, H = 467
const ZOOMS = [0.5, 1, 2]
const BLOCKS = [[2, 14], [1167, 14], [2, 394], [1167, 394]]
const ROWS = [74, 134, 184, 331.5, 394]
const COLS = [62, 382, 462, 1167]
const GUIDES = [104, 186.5, 181.5, 286.5, 281.5, 366.5]
const ANCHORS = [[62, 74], [222, 74], [382, 74], [62, 394], [222, 394], [382, 394], [62, 104], [382, 104], [62, 186.5], [382, 186.5],
  [62, 181.5], [382, 181.5], [62, 286.5], [382, 286.5], [62, 281.5], [382, 281.5], [62, 366.5], [382, 366.5], [462, 134], [1167, 134],
  [462, 184], [1167, 184], [462, 331.5], [1167, 331.5]]
const DIMS = [[74, 134, 24], [134, 184, 20], [184, 331.5, 59], [331.5, 394, 25]]
/* the traced forms, in potrace's tenths with y up */
const TRACED = 'translate(0 467) scale(0.1 -0.1)'
const MARK = 'M2221 3329 l2 -312 51 -22 c82 -36 324 -111 433 -135 191 -41 278 -49 498 -46 238 4 339 18 508 72 l107 35 0 310 0 309 -77 -38 c-142 -71 -282 -108 -458 -121 -321 -24 -648 50 -998 226 l-68 34 2 -312z M1120 2844 c-182 -18 -473 -86 -491 -116 -10 -15 -12 -591 -3 -601 3 -3 29 7 58 23 68 38 200 83 311 106 71 15 133 19 295 19 234 0 327 -15 531 -84 125 -43 144 -50 304 -123 217 -99 510 -192 700 -221 156 -25 209 -29 353 -29 210 1 366 24 535 79 l107 35 0 309 0 309 -72 -36 c-150 -76 -285 -111 -478 -125 -201 -14 -383 5 -572 60 -78 23 -262 96 -433 174 -180 81 -237 102 -385 142 -198 53 -349 75 -545 79 -93 2 -190 2 -215 0z M1066 1840 c-146 -17 -409 -79 -432 -103 -3 -2 -7 -137 -11 -299 -4 -213 -3 -297 5 -302 6 -4 37 6 69 22 320 161 783 167 1188 15 39 -14 126 -52 194 -84 68 -33 128 -59 133 -59 4 0 8 137 8 305 l0 305 -57 29 c-109 54 -364 126 -558 156 -119 19 -428 27 -539 15z'
const WORDMARK = 'M7820 2598 c0 -953 1 -961 53 -1064 67 -131 224 -195 440 -180 79 5 229 44 249 64 4 4 12 54 18 112 6 58 13 124 16 147 l6 42 -33 -9 c-53 -15 -156 -12 -190 6 -66 34 -64 0 -67 927 l-3 837 -244 0 -245 0 0 -882z M5026 2522 c-154 -438 -308 -875 -341 -969 l-62 -173 253 0 252 0 47 148 c25 81 56 179 69 217 l23 70 336 3 336 2 40 -127 c22 -71 52 -170 68 -220 l28 -93 258 0 c242 0 258 1 253 18 -4 9 -156 445 -339 967 l-333 950 -304 2 -305 3 -279 -798z m704 23 c61 -199 110 -367 110 -373 0 -9 -64 -12 -241 -12 -208 0 -240 2 -235 15 3 8 42 135 86 282 152 503 152 501 161 474 5 -13 59 -186 119 -386z M6985 3251 l-240 -67 -3 -167 -2 -167 -125 0 -125 0 0 -175 0 -175 125 0 125 0 0 -372 c0 -403 6 -461 53 -555 31 -60 112 -137 172 -163 99 -42 165 -54 315 -54 155 0 233 13 335 59 91 41 87 30 58 195 -14 80 -26 146 -27 147 -1 1 -26 -10 -56 -25 -47 -23 -67 -27 -145 -27 -100 0 -139 15 -179 68 -20 27 -21 41 -24 378 l-3 349 221 0 220 0 0 175 0 175 -220 0 -220 0 0 235 c0 129 -3 235 -7 234 -5 0 -116 -31 -248 -68z M9188 2870 c-96 -15 -180 -40 -248 -73 -74 -37 -175 -126 -218 -195 -31 -48 -77 -170 -68 -179 5 -6 410 -103 411 -100 1 1 10 24 19 51 37 98 114 155 223 164 143 11 243 -81 243 -225 0 -36 -4 -43 -22 -48 -13 -3 -151 -32 -307 -65 -326 -68 -398 -95 -481 -180 -71 -73 -94 -138 -94 -270 -1 -95 2 -111 28 -167 64 -140 198 -215 411 -229 111 -8 212 7 320 49 67 25 91 41 146 97 l67 66 17 -38 c27 -62 106 -125 189 -150 92 -28 246 -30 323 -4 58 19 57 18 68 141 3 39 8 89 12 113 l5 42 -53 -5 c-66 -7 -97 7 -121 55 -16 31 -18 71 -18 365 0 264 -3 343 -15 390 -50 195 -187 321 -408 376 -93 23 -333 34 -429 19z m362 -928 c0 -89 -23 -155 -71 -203 -66 -66 -193 -88 -276 -48 -95 46 -100 172 -8 229 26 16 287 83 348 89 4 1 7 -30 7 -67z M10805 2869 c-338 -48 -552 -277 -507 -540 38 -220 172 -314 565 -394 247 -50 280 -65 293 -133 10 -48 -42 -96 -121 -112 -169 -35 -369 27 -506 157 l-56 53 -117 -137 -117 -138 43 -38 c112 -101 253 -171 421 -209 126 -29 394 -32 512 -5 120 28 238 88 307 158 168 167 178 439 23 594 -78 78 -156 108 -417 160 -270 53 -318 71 -337 126 -28 82 61 139 217 139 116 0 263 -57 350 -135 27 -25 52 -45 55 -45 8 0 227 250 227 260 0 15 -116 115 -166 142 -162 87 -446 129 -669 97z'

export default function DevConstruction() {
  const [zoom, setZoom] = useState(1)
  return (
    <div className="flex h-full min-h-0 flex-col" data-dev-construction>
      <div className="flex shrink-0 gap-2 p-4">
        {ZOOMS.map((z) => <Button key={z} variant={zoom === z ? 'secondary' : 'ghost'} aria-current={zoom === z || undefined} onClick={() => setZoom(z)}>{z * 100}%</Button>)}
      </div>
      <div className="min-h-0 flex-1 overflow-auto">
        <ConstructionScale value={zoom}>
          <svg data-construction-sheet width={W * zoom} height={H * zoom} viewBox={`0 0 ${W} ${H}`} className="block bg-(--kol-construction-ground)">
            {BLOCKS.map(([x, y]) => <UnitBlock key={x + ',' + y} x={x} y={y} w={60} h={60} n={24} />)}
            <UnitBlock x={382} y={74} w={80} h={320} n={32} gap />
            {/* the box, run so each side's line falls inside it */}
            {[[1227, 14, 2, 14], [2, 14, 2, 454], [2, 454, 1227, 454], [1227, 454, 1227, 14]].map(([a, b, c, d]) => <FrameLine key={`${a},${b},${c}`} x1={a} y1={b} x2={c} y2={d} />)}
            {ROWS.map((y) => <FrameLine key={y} x1={2} y1={y} x2={1227} y2={y} />)}
            {COLS.map((x) => <FrameLine key={x} x1={x} y1={14} x2={x} y2={454} />)}
            {GUIDES.map((y) => <Guide key={y} x1={62} y1={y} x2={382} y2={y} />)}
            <Guide x1={222} y1={74} x2={222} y2={394} />
            <Form d={MARK} transform={TRACED} data-form="mark" />
            <Form d={WORDMARK} transform={TRACED} data-form="wordmark" />
            {ANCHORS.map(([x, y]) => <Anchor key={x + ',' + y} x={x} y={y} />)}
            {DIMS.map(([a, b, n]) => <Dimension key={n} x1={1241} y1={a} x2={1241} y2={b} n={n} />)}
          </svg>
        </ConstructionScale>
      </div>
    </div>
  )
}
