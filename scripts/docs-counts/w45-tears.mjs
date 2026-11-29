// counts what projectFromFont takes of a .glyphs file (read only): node _tmp/2026-11-29-plan74/notes/w45-tears.mjs <file>
import { readFileSync } from 'node:fs'
import { register } from 'node:module'
register('data:text/javascript,' + encodeURIComponent('export async function resolve(s, c, next) { try { return await next(s, c) } catch (e) { if (/^\\./.test(s) && !/\\.[mc]?jsx?$/.test(s)) return next(s + ".js", c); throw e } }'))
const { readGlyphsText } = await import('../../../src/typelab/glyphsFile.js')
const { projectFromFont } = await import('../../../src/typelab/project.js')
const font = readGlyphsText(readFileSync(process.argv[2], 'utf8'))
const p = projectFromFont(font)
console.log('glyphs in file', font.glyphs.length, 'taken', Object.keys(p.overrides).length, 'with char', font.glyphs.filter(g=>g.char).length, 'with outline', font.glyphs.filter(g=>g.contours.length).length)
