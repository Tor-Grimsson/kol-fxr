/* plan 77 W1, Type: the nib's numbers roll only with the nib on; a removed named nib leaves its knots their numbers;
   a font read in counts what it left out; the recipe writes a knot's own nib, end and join.
   plan 87: all 26 lowercase letters draw ink, the 13 added there answer weight, width, x-height, contrast and slant; the new file's
   hello sits within 5% of TG Dylgjur's (1733 units at 1000 to the em, measured with _local/retired/014-dylgjur/dylgjur.mjs).
   plan 91 12.15: the pen's path stays open until its first point is pressed, and every reader keeps it open.
   plan 91 12.13, 12.6, 12.7: every glyph Dylgjur has draws (its own outline, the 26 lowercase as strokes); any
   character is taken in as a glyph with its name and Unicode value; an empty glyph keeps the font's side-bearings; a
   stroke letter's points are its centre line's knots and all of them deleted leave it empty; the Option press and the
   drag on a curve keep the ends where they were.
   node src/typelab/typelab.check.mjs */
import { defaults, randomParams } from './params.js'
import { buildGlyph, DRAWABLE, DYLGJUR, canDraw, dylgjurGlyph, emptyGlyph, centreLine, strokesOf, skeletonFor, letterKind, glyphName } from './engine/index.js'
import { detachNamedNib } from './edit.js'
import { projectFromFont, fontGlyphs, addGlyphs, newProject } from './project.js'
import { recipeFor } from './recipe.js'
import { addContour, isOpen, openD, openPath, curveSegment, straightenSegment, bendSegment, pointOn, bounds, deleteNodes, key } from './glyph.js'
import { contourToD } from './engine/stroke.js'
import { readGlyphsText, writeGlyphsText } from './glyphsFile.js'
import { layoutText } from './layout.js'

const fail = (m) => { console.error(`FAIL ${m}`); process.exit(1) }
const p = { ...defaults(), nib: false, nibW: 30, nibH: 15, nibA: 45 }
for (let i = 0; i < 50; i++) {
  const r = randomParams(p)
  if (r.nibW !== 30 || r.nibH !== 15 || r.nibA !== 45) fail('nib numbers rolled with the nib off')
}
let moved = 0
for (let i = 0; i < 50; i++) { const r = randomParams({ ...p, nib: true }); if (r.nibW !== 30 || r.nibA !== 45) moved++ }
if (moved < 45) fail(`nib numbers rolled ${moved} of 50 with the nib on`)
if (randomParams(p, { weight: true }).weight !== p.weight) fail('a locked parameter rolled')

const ov = { a: { kind: 'spline', strokes: [{ knots: [{ x: 0, y: 0, nib: { w: 40, h: 10, a: 30, id: 'n1' } }, { x: 1, y: 1, nib: { w: 5, h: 5, a: 0, id: 'n2' } }] }] } }
const d = detachNamedNib(ov, 'n1')
const [k0, k1] = d.a.strokes[0].knots
if (k0.nib.id !== undefined || k0.nib.w !== 40 || k0.nib.h !== 10 || k0.nib.a !== 30) fail('detach lost the numbers or kept the id')
if (k1.nib.id !== 'n2') fail('detach touched another nib')
if (ov.a.strokes[0].knots[0].nib.id !== 'n1') fail('detach changed its input')

const sq = [[{ x: 0, y: 0 }, { x: 100, y: 0 }, { x: 100, y: 100 }]]
const font = { family: 'T', upm: 1000, master: {}, glyphs: [{ name: 'a', char: 'a', advance: 500, contours: sq }, { name: 'b', char: 'b', advance: 500, contours: [] }, { name: '.notdef', char: null, advance: 500, contours: sq }] }
const proj = projectFromFont(font)
if (proj.source.skipped !== 2 || proj.source.glyphs !== 3) fail(`skipped ${proj.source.skipped} of ${proj.source.glyphs}, want 2 of 3`)

const g = { advance: 500, lsb: 50, rsb: 50, contours: [], strokes: [{ closed: false, knots: [{ x: 0, y: 0, type: 'g4', nib: { w: 40, h: 10, a: 30, id: 'n1' }, end: 'round' }, { x: 10, y: 10, type: 'corner', join: 'bevel' }, { x: 20, y: 0 }] }] }
const text = recipeFor('a', { ...defaults(), nib: true }, g)
for (const want of ['nib: { w: 40, h: 10, a: 30, id: "n1" }', 'end: "round"', 'join: "bevel"', '[20, 0, "g4"]']) if (!text.includes(want)) fail(`recipe lacks ${want}`)
const ABC = 'abcdefghijklmnopqrstuvwxyz'
const d0 = defaults()
const missing = [...ABC].filter((ch) => !buildGlyph(ch, d0)?.contours.length)
if (missing.length || DRAWABLE().length !== 26) fail(`letters without ink: ${missing.join(' ')} (${DRAWABLE().length} drawable)`)
const NUDGE = { weight: 20, width: 0.15, xHeight: 40, contrast: -0.3, slant: 8 }
for (const ch of 'afgjkrstvwxyz') {
  const base = buildGlyph(ch, d0).d
  for (const [key, by] of Object.entries(NUDGE)) if (buildGlyph(ch, { ...d0, [key]: d0[key] + by }).d === base) fail(`${ch} ignores ${key}`)
}
const hello = [...'hello'].reduce((a, ch) => a + buildGlyph(ch, d0).advance, 0)
if (Math.abs(hello / 1733 - 1) > 0.05) fail(`hello is ${hello}, Dylgjur's 1733`)
console.log(`typelab ok: 26 of 26 letters with ink, the 13 new ones each move with ${Object.keys(NUDGE).join(', ')}; hello ${hello} against Dylgjur's 1733 (${((hello / 1733 - 1) * 100).toFixed(1)}%)`)
console.log('typelab ok: nib roll 0 of 50 off, detach keeps 3 numbers, 2 of 3 glyphs counted, recipe writes nib, end and join')

/* plan 91 12.15: three pen presses, the last one dragged (the case whose line came back to the first point). What the
   Editor commits on Escape or a tool change is addContour(contours, openPath(pen)); on a press on the first point,
   addContour(contours, pen) */
const penNodes = [{ x: 0, y: 0 }, { x: 100, y: 0 }, { x: 100, y: 100, hin: { x: 100, y: 60 }, hout: { x: 100, y: 140 }, smooth: true }]
const ended = addContour([], openPath(penNodes))
if (ended.length !== 1 || ended[0].length !== 3 || !isOpen(ended[0])) fail(`pen ended: ${ended.length} paths, ${ended[0]?.length} points, open ${isOpen(ended[0] || [])}`)
const segs = (dd) => (dd.match(/[LC]/g) || []).length
const lineD = openD(penNodes)
if (segs(lineD) !== 2 || /Z/.test(lineD) || !lineD.endsWith('100 100')) fail(`the pen's line is ${lineD}, want 2 segments ending at the third point`)
if (segs(contourToD(penNodes).replace(/Z$/, '')) !== 3) fail('the old pen line no longer shows the closing segment the fix removed')
const shut = addContour([], penNodes)
if (shut[0].length !== 3 || isOpen(shut[0])) fail(`pen closed on the first point: ${shut[0].length} points, open ${isOpen(shut[0])}`)
/* the ink fills closed paths only; an open one survives a Glyphs file both ways, still open, its points where they were */
const outline = (cs) => buildGlyph('Þ', d0, { kind: 'outline', contours: cs, advance: 600 })
if (outline(ended).d !== '' || !/Z$/.test(outline(shut).d)) fail('an open path was filled, or a closed one was not')
const file = writeGlyphsText({ family: 'T', upm: 1000, metrics: { ascender: 800, capHeight: 700, xHeight: 500, descender: -200 }, glyphs: [{ name: 'A', char: 'A', advance: 600, contours: [...ended, ...shut] }] })
const back = readGlyphsText(file).glyphs[0].contours
if (!file.includes('closed = 0;') || back.length !== 2 || !isOpen(back[0]) || isOpen(back[1]) || JSON.stringify(back[0].map((n) => [n.x, n.y])) !== JSON.stringify(ended[0].map((n) => [n.x, n.y]))) fail(`Glyphs round trip: ${JSON.stringify(back)}`)
if (!isOpen(projectFromFont({ upm: 1000, master: {}, glyphs: [{ name: 'A', char: 'A', advance: 600, contours: back }] }).overrides.A.contours[0])) fail('a font read in lost the open path')
console.log(`typelab ok: pen path open with 3 points, its line ${segs(lineD)} segments and no Z; closed on the first point keeps 3; open paths fill nothing and come back open from a Glyphs file`)

/* plan 91 12.13: every glyph Dylgjur has a character for draws ink (space and no-break space have none to draw), the 26
   lowercase as strokes and the rest as Dylgjur's outline; the unencoded ones are its alternates and case marks */
const encoded = DYLGJUR.glyphs.filter((g) => g.unicode != null)
const inkless = encoded.filter((g) => { const ch = String.fromCodePoint(g.unicode); return !buildGlyph(ch, d0)?.d })
if (inkless.map((g) => g.name).join(' ') !== 'space nbspace') fail(`glyphs with no ink: ${inkless.map((g) => g.name).join(' ')}`)
const kinds = encoded.map((g) => String.fromCodePoint(g.unicode)).filter((ch) => canDraw(ch))
if (kinds.filter((ch) => letterKind(ch) === 'stroke').join('') !== ABC) fail('the stroke letters are not a to z')
const row = layoutText('Þþ Ðð Ææ Öö ÁÉÍÓÚÝ áéíóúý 0123456789', d0)
if (row.lines[0].items.some((it) => it.kind === 'box')) fail('an empty box in the Icelandic row')
const thorn = buildGlyph('Þ', d0), dt = dylgjurGlyph('Þ')
const bw = (cs) => { const b = bounds(cs); return [b.x1 - b.x0, b.y1 - b.y0] }
const [tw, th] = bw(thorn.contours), [dw, dh] = bw(dt.contours)
if (!(thorn.contours.flat().length > 0) || Math.abs(tw / dw - 1) > 0.05 || Math.abs(th / dh - 1) > 0.05) fail('Þ is not Dylgjur\'s')
/* any character: 200 from ten scripts, each a glyph with its name and value, kept through the file's JSON */
const SCRIPTS = ['ΑΒΓΔΕΖΗΘΙΚΛΜΝΞΟΠΡΣΤΥ', 'БВГДЖЗИЙКЛМНПРСТУФХЦ', 'אבגדהוזחטיכלמנסעפצקר', 'ابتثجحخدذرزسشصضطظعغف', 'अआइईउऊएऐओऔकखगघङचछजझञ', 'กขคฆงจฉชซฌญฎฏฐฑฒณดตถ', 'ԱԲԳԴԵԶԷԸԹԺԻԼԽԾԿՀՁՂՃՄ', 'ႠႡႢႣႤႥႦႧႨႩႪႫႬႭႮႯႰႱႲႳ', '가각간갇갈갉갊감갑값갓갔강갖갗같갚갛개객', '水火木金土日月山川田人口目耳手足心力刀工']
const pasted = SCRIPTS.join('')
if ([...pasted].length !== 200 || new Set(pasted).size !== 200) fail('the ten scripts are not 200 characters')
let proj91 = addGlyphs(newProject('T', { id: 't', text: pasted }), pasted)
proj91 = JSON.parse(JSON.stringify(proj91))
const took = fontGlyphs(proj91).filter((g) => pasted.includes(g.char))
if (took.length !== 200 || took.some((g) => !g.name || g.unicode !== g.char.codePointAt(0) || g.name !== glyphName(g.char))) fail(`pasted: ${took.length} glyphs of 200`)
const words = layoutText(pasted, d0).lines[0].items
if (words.length !== 200 || words.some((it) => it.kind !== 'box')) fail('a pasted character dropped from the word')
const out91 = readGlyphsText(writeGlyphsText({ family: 'T', upm: 1000, metrics: d0, glyphs: took.map((g) => ({ name: g.name, char: g.char, advance: emptyGlyph(d0).advance, contours: [] })) }))
if (out91.glyphs.length !== 200 || out91.glyphs.some((g, i) => g.char !== took[i].char || g.name !== took[i].name)) fail('the export lost a pasted glyph')
/* an empty glyph: the font's side-bearings round its box */
const e0 = emptyGlyph(d0)
if (e0.lsb !== d0.sidebearing || e0.rsb !== d0.sidebearing || e0.d) fail(`empty glyph: L ${e0.lsb} R ${e0.rsb}`)

/* plan 91 12.6: a stroke letter's points are its centre line's knots, on the line; all of them deleted leave it empty */
const h0 = buildGlyph('h', d0), hLine = centreLine(h0, d0)
const knots = skeletonFor('h', d0).reduce((a, s) => a + s.knots.length, 0)
if (hLine.flat().length !== knots) fail(`h: ${hLine.flat().length} points, ${knots} knots`)
const hBack = buildGlyph('h', d0, { kind: 'spline', strokes: strokesOf(hLine, h0, d0) })
if (Math.abs(hBack.advance - h0.advance) > 1) fail('h: its centre line written back moves it')
const all = hLine.flatMap((c, ci) => c.map((_, ni) => key(ci, ni)))
const gone = buildGlyph('h', d0, { kind: 'spline', strokes: strokesOf(deleteNodes(hLine, all), h0, d0) })
if (!gone.empty || gone.d) fail('h: every point deleted still draws')
/* plan 105 2.5: a picked knot goes, its line stays; a line of two knots never goes to one */
const long = hLine.findIndex((c) => c.length > 2), short = hLine.findIndex((c) => c.length === 2)
if (deleteNodes(hLine, [key(long, 1)], true)[long].length !== hLine[long].length - 1) fail('h: a picked knot stays')
if (deleteNodes(hLine, [key(short, 0)], true)[short]?.length !== 2) fail('h: a line went under two knots')

/* plan 91 12.7: on the h's stem, an Option press adds two handles a third along and moves nothing; a drag of 100 from the
   middle moves the curve's middle by 100 and keeps its ends */
const stem = hLine.findIndex((c) => c.length === 2)
const curved = curveSegment(hLine, stem, 0)
const [s0, s1] = curved[stem]
if (!s0.hout || !s1.hin || JSON.stringify(bounds([curved[stem]])) !== JSON.stringify(bounds([hLine[stem]]))) fail('Option press on the stem')
const bent = bendSegment(curved, stem, 0, 0.5, 100, 0)
const mid0 = pointOn(curved[stem], 0, 0.5), mid1 = pointOn(bent[stem], 0, 0.5)
if (Math.abs(mid1.x - mid0.x - 100) > 2 || bent[stem][0].x !== s0.x || bent[stem][1].y !== s1.y) fail('the drag on the curve')
if (straightenSegment(curved, stem, 0)[stem][0].hout || !straightenSegment(bent, stem, 0)[stem][0].hout) fail('Option press on a curve')
const inked = buildGlyph('h', d0, { kind: 'spline', strokes: strokesOf(bent, h0, d0) })
if (inked.d === h0.d) fail('the bent stem draws no new ink')
console.log(`typelab ok: ${encoded.length - 2} of Dylgjur's ${encoded.length} glyphs with a character draw ink (26 strokes, the rest its outline); the Icelandic row draws no box; Þ within 5% of Dylgjur's; 200 pasted from ten scripts kept and exported with their names; h's ${knots} points are its centre line; Option press and bend keep the ends`)

/* plan 91 12.4, 12.16, 12.8: what acts on a letter (letterTools.js, unite.js's combine) */
{
  const T = await import('./letterTools.js')
  const sqr = (x, y, s = 100) => [{ x, y }, { x: x + s, y }, { x: x + s, y: y + s }, { x, y: y + s }]
  const two = [sqr(0, 0), sqr(50, 50)]
  const box = (cs) => { const b = bounds(cs); return [b.x1 - b.x0, b.y1 - b.y0, (b.x0 + b.x1) / 2, (b.y0 + b.y1) / 2] }
  const far = (a, b) => Math.max(...a.flat().map((n, i) => Math.hypot(n.x - b.flat()[i].x, n.y - b.flat()[i].y)))
  /* scale 110% round the centre, then the smaller button; rotate 5 one way and back; the lock open, width alone */
  const o = T.originOf(T.moving(two), { pick: [0.5, 0.5] })
  const up = T.transformAbout(two, [], T.M.scale(1.1), o)
  const [w0, h0b, cx0, cy0] = box(two), [w1, h1, cx1, cy1] = box(up)
  if (Math.abs(w1 / w0 - 1.1) > 0.005 || Math.abs(h1 / h0b - 1.1) > 0.005 || Math.abs(cx1 - cx0) > 0.5 || Math.abs(cy1 - cy0) > 0.5) fail('scale 110% round the centre')
  if (far(T.transformAbout(up, [], T.M.scale(1 / 1.1), o), two) > 1) fail('scale back')
  if (far(T.transformAbout(T.transformAbout(two, [], T.M.rotate(-5), o), [], T.M.rotate(5), o), two) > 1) fail('rotate 5 and back')
  const wide = box(T.transformAbout(two, [], T.M.scale(1.1, 1), o))
  if (Math.abs(wide[0] / w0 - 1.1) > 0.005 || wide[1] !== h0b) fail('width alone')
  /* the origin at the box's bottom left stays put */
  const bl = T.originOf(T.moving(two), { pick: [0, 1] })
  if (bl.x !== 0 || bl.y !== 0 || bounds(T.transformAbout(two, [], T.M.scale(2), bl)).x0 !== 0) fail('origin bottom left')
  /* align: the two paths' boxes meet the edge named */
  const lefts = (cs) => cs.map((c) => bounds([c]).x0)
  if (lefts(T.alignPaths(two, [], 'left')).join() !== '0,0') fail('align left')
  if (T.alignPaths(two, [], 'top').map((c) => bounds([c]).y1).join() !== '150,150') fail('align top')
  if (T.alignPaths(two, [], 'centre').map((c) => (bounds([c]).x0 + bounds([c]).x1) / 2).join() !== '75,75') fail('align centre')
  /* combine, paper's geometry: union one L shaped path of 8 points, subtract 6, intersect a 50 square of 4 */
  const { register } = await import('node:module')
  register('data:text/javascript,' + encodeURIComponent('export async function resolve(s, c, next) { try { return await next(s, c) } catch (e) { if (/^(\\.|paper\\/)/.test(s) && !/\\.[mc]?jsx?$/.test(s)) return next(s + ".js", c); throw e } }'))
  const { combineContours } = await import('./unite.js')
  const cnt = (cs) => cs.map((c) => c.length).join()
  const un = combineContours(two, [], 'union'), sb = combineContours(two, [], 'subtract'), it = combineContours(two, [], 'intersect')
  if (cnt(un) !== '8' || cnt(sb) !== '6' || cnt(it) !== '4' || box(it)[0] !== 50) fail(`combine: union ${cnt(un)}, subtract ${cnt(sb)}, intersect ${cnt(it)}`)
  /* the knife: a closed path cut across is two closed paths whose points sum to the original's plus 4, on a square and
     on a curved one (Dylgjur's O, its outer path) */
  const cut = T.knifeCut([sqr(0, 0)], { x: 40, y: -20 }, { x: 60, y: 120 })
  if (cut.length !== 2 || cut.some(isOpen) || cut[0].length + cut[1].length !== 8) fail(`knife on a square: ${cnt(cut)}`)
  const O = dylgjurGlyph('O').contours[0], ob = bounds([O])
  const cutO = T.knifeCut([O], { x: (ob.x0 + ob.x1) / 2, y: ob.y0 - 10 }, { x: (ob.x0 + ob.x1) / 2, y: ob.y1 + 10 })
  if (cutO.length !== 2 || cutO.some(isOpen) || cutO[0].length + cutO[1].length !== O.length + 4) fail(`knife on O: ${O.length} to ${cnt(cutO)}`)
  /* an open line (the h's stem) is cut in two at the crossing */
  const stemCut = T.knifeCut([hLine[stem]], { x: -1000, y: 200 }, { x: 2000, y: 200 })
  if (stemCut.length !== 2 || !stemCut.every(isOpen)) fail('knife on an open line')
  /* the lasso: exactly the points inside the loop */
  const lassoed = T.inLoop(two, [{ x: -10, y: -10 }, { x: 110, y: -10 }, { x: 110, y: 40 }, { x: -10, y: 40 }])
  if (lassoed.join() !== '0:0,0:1') fail(`lasso: ${lassoed}`)
  /* the measurement: a 100 square reads 100; the h's stem reads its width */
  if (Math.abs(T.measureInk(T.segmentsOf([sqr(0, 0)]), { x: -50, y: 50 }, { x: 150, y: 50 }).width - 100) > 1) fail('measure a square')
  const hInk = T.segmentsOfD(h0.d)
  const hStem = bounds([hLine[stem]]).x0
  const mw = T.measureInk(hInk, { x: hStem - 100, y: 150 }, { x: hStem + 100, y: 150 }).width
  /* the stem's knots carry their widths, bottom to top: at y 150 the pen is that far between them */
  const [sb0, sb1] = hLine[stem], want = sb0.w + ((sb1.w - sb0.w) * (150 - sb0.y)) / (sb1.y - sb0.y)
  if (Math.abs(mw - want) > 1) fail(`measure the h's stem: ${mw} against its pen's ${want}`)
  /* the pencil: a trail fitted to an open path of fewer points, its ends where the trail's are */
  const trail = Array.from({ length: 60 }, (_, i) => ({ x: i * 5, y: Math.round(Math.sin(i / 10) * 80) }))
  const pen1 = T.fitPencil(trail)
  if (!isOpen(pen1) || pen1.length >= trail.length || pen1.length < 3 || pen1.at(-1).x !== 295) fail(`pencil: ${pen1.length} points`)
  /* 12.8, the stroke: Width 150 then 300 doubles the h's stem; the side moves the ink off the line; each end and corner
     choice changes the outline */
  const hInk2 = (cs) => buildGlyph('h', d0, { kind: 'spline', strokes: strokesOf(cs, h0, d0), shift: h0.skeletonShift })
  const stemWidth = (cs) => { const g = hInk2(cs); const x = bounds([cs[stem]]).x0; return T.measureInk(T.segmentsOfD(g.d), { x: x - 400, y: 600 }, { x: x + 400, y: 600 }).width }
  const at150 = T.setStrokeSize(hLine, [], 'W', 150), at300 = T.setStrokeSize(hLine, [], 'W', 300)
  const sw150 = stemWidth(at150), sw300 = stemWidth(at300)
  if (Math.abs(sw300 - 2 * sw150) > 2) fail(`width 150 to 300: the stem ${sw150} to ${sw300}`)
  const edges = (pos) => { const cs = T.setPathProp(at150, [], 'pos', pos); const g = hInk2(cs); const x = bounds([cs[stem]]).x0; const m = T.measureInk(T.segmentsOfD(g.d), { x: x - 400, y: 600 }, { x: x + 400, y: 600 }); return [m.hits[0].x - x, m.hits[1].x - x] }
  const [L1, R1] = edges(1), [L0, R0] = edges(0), [Lm, Rm] = edges(-1)
  /* the stem runs up, so its left is -x: side left puts the line on the ink's right edge */
  if (Math.abs(R1) > 1 || Math.abs(L0 + R0) > 1 || Math.abs(Lm) > 1) fail(`side: left ${L1},${R1} centre ${L0},${R0} right ${Lm},${Rm}`)
  const pts = (cs) => hInk2(cs).contours.reduce((a, c) => a + c.length, 0)
  const endCounts = ['flat', 'round', 'square'].map((e) => pts(T.setPathProp(hLine, [], 'end', e)))
  if (endCounts[0] === endCounts[1] || endCounts[1] === endCounts[2]) fail(`ends draw alike: ${endCounts}`)
  /* corners: the z's inner corner knots (the h has none) */
  const z0 = buildGlyph('z', d0), zLine = centreLine(z0, d0)
  const zPts = (j) => buildGlyph('z', d0, { kind: 'spline', strokes: strokesOf(T.setPathProp(zLine, [], 'join', j), z0, d0), shift: z0.skeletonShift }).contours.reduce((a, c) => a + c.length, 0)
  const cornerCounts = ['miter', 'round', 'bevel'].map(zPts)
  if (cornerCounts[0] === cornerCounts[1] || cornerCounts[1] === cornerCounts[2]) fail(`corners draw alike: ${cornerCounts}`)
  console.log(`typelab ok: scale 110% and back, rotate 5 and back within 1; align and combine (union 8, subtract 6, intersect 4 points); knife square 4 to ${cnt(cut)}, O ${O.length} to ${cnt(cutO)}; lasso 2 of 8; measure the h's stem ${mw.toFixed(1)} (its pen ${want.toFixed(1)}); pencil 60 to ${pen1.length}; stroke width 150 to 300 stem ${sw150.toFixed(1)} to ${sw300.toFixed(1)}; side left, centre, right edges ${[L1, R1, L0, R0, Lm, Rm].map((v) => v.toFixed(0)).join(' ')}; ends' points ${endCounts}, the z's corners' ${cornerCounts}`)
}

/* plan 105 2.1, 2.2: the font file. `hello` from the .otf, read back, is drawn where the string's SVG draws it (within 1 unit
   of 1000), kerned by its GPOS; the Glyphs file carries the pairs and reads them back.
   OTF=<path> writes the font there (scripts of a task open it with the system's own reader) */
{
  const { fontToOTF } = await import('./exportFont.js')
  const { uniteContours } = await import('./unite.js')
  const { setKern } = await import('./kern.js')
  const kern = setKern(setKern({}, 'h', 'e', -40), 'l', 'o', 25).kern
  const chars = [...'helo'], gl = chars.map((c) => { const g = buildGlyph(c, d0); return { name: c, char: c, advance: g.advance, contours: g.contours } })
  const bytes = fontToOTF({ family: 'Check Sans', metrics: d0, glyphs: gl.map((g) => ({ ...g, contours: uniteContours(g.contours) })), space: 250, kern })
  if (process.env.OTF) (await import('node:fs')).writeFileSync(process.env.OTF, Buffer.from(bytes))
  const opentype = (await import('opentype.js')).default
  const font = opentype.parse(bytes)
  const line = layoutText('hello', d0, {}, {}, {}, kern).lines[0]
  let x = 0, worst = 0
  line.items.forEach((it, i) => {
    const g = font.charToGlyph(it.ch), prev = line.items[i - 1]
    if (prev) x += font.getKerningValue(font.charToGlyph(prev.ch), g)
    /* the SVG's own path data read as a path: the drawn curves' box, not their points' */
    const a = g.path.getBoundingBox(), b = opentype.Path.fromSVG(it.glyph.d, { flipY: false }).getBoundingBox()
    worst = Math.max(worst, Math.abs(x - it.x), ...['x1', 'x2', 'y1', 'y2'].map((k) => Math.abs(a[k] - b[k])))
    x += g.advanceWidth
  })
  if (worst > 1) fail(`otf: hello is ${worst.toFixed(2)} off the SVG`)
  const back = readGlyphsText(writeGlyphsText({ family: 'T', upm: 1000, metrics: d0, glyphs: gl, kern })).kern
  if (back.he !== -40 || back.lo !== 25) fail(`glyphs kerning came back ${JSON.stringify(back)}`)
  const set = layoutText('he', d0).lines[0], ker = layoutText('he', d0, {}, {}, {}, kern).lines[0]
  if (ker.width - set.width !== -40) fail('the string does not kern')
  console.log(`typelab ok: hello from the .otf within ${worst.toFixed(2)} of the SVG, kerned; the pairs back from the Glyphs file`)
}
